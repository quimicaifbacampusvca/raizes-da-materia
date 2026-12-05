alter table public.game_rooms add column shrine_stage text, add column shrine_group integer, add column duel_symbol text, add column duel_defender uuid, add column duel_attack integer, add column duel_defense integer, add column game_round integer not null default 1;
alter table public.game_claims add column protected_until integer not null default 0;

create or replace function game_private.open_effect_sanctuary(p_room uuid,p_node integer) returns boolean language plpgsql set search_path='' as $$
declare actor uuid; opts integer[];
begin
 select p.user_id into strict actor from public.game_players p join public.game_rooms r on r.id=p.room_id where r.id=p_room and p.seat=r.current_seat and p.active;
 with mine as (select distinct e.g from public.game_claims c join game_private.element_positions e using(symbol) where c.room_id=p_room and c.owner_id=actor)
 select array(select distinct case when p_node=30 then e.z else e.g end as opt
 from game_private.element_positions e left join public.game_claims c on c.room_id=p_room and c.symbol=e.symbol
 where case when p_node=30 then c.owner_id<>actor and e.g in(select g from mine) and c.protected_until<=(select game_round from public.game_rooms where id=p_room)
 else c.symbol is null and (p_node=22 or not exists(select from mine) or e.g in(select g from mine)) end order by opt) into opts;
 update public.game_rooms set sanctuary=p_node,shrine_options=opts,shrine_attempts=0,shrine_choosing=true,shrine_stage=case p_node when 13 then 'family' when 30 then 'target' end,duel_attack=null,duel_defense=null,duel_symbol=null,duel_defender=null where id=p_room;
 return cardinality(opts)>0;
end $$;

alter function public.game_shrine_choice(uuid,integer,integer) rename to game_shrine_choice_legacy;
alter function public.game_shrine_choice_legacy(uuid,integer,integer) set schema game_private;
revoke all on function game_private.game_shrine_choice_legacy(uuid,integer,integer) from authenticated,anon,public;
create function public.game_shrine_choice(p_room uuid,p_turn integer,p_option integer) returns boolean language plpgsql security definer set search_path='' as $$
declare r public.game_rooms%rowtype;actor uuid;owner uuid;s text;card text;num integer;roll integer;
begin
 select * into strict r from public.game_rooms where id=p_room for update;
 if r.shrine_stage is null then return game_private.game_shrine_choice_legacy(p_room,p_turn,p_option);end if;
 select user_id into strict actor from public.game_players where room_id=p_room and active and seat=r.current_seat;
 if auth.uid() is null or r.phase<>'challenge' or not r.shrine_choosing or p_turn is distinct from r.turn_index or not coalesce(p_option=any(r.shrine_options),false) then raise exception 'Escolha indisponível';end if;
 if r.shrine_stage='defense' then
 if auth.uid()<>r.duel_defender and auth.uid()<>r.host_id then raise exception 'Aguarde o defensor';end if;
 elsif auth.uid()<>actor then raise exception 'Aguarde o jogador da vez';end if;
 case r.shrine_stage
 when 'family' then
 select least(3,count(*)) into num from game_private.element_positions e where g=p_option and not exists(select from public.game_claims c where c.room_id=p_room and c.symbol=e.symbol);
 update public.game_rooms set shrine_group=p_option,shrine_options=array(select generate_series(1,num)),shrine_stage='hidden' where id=p_room;
 when 'hidden' then
 select c.id into strict card from game_private.element_positions e join public.game_cards c on c.symbol=e.symbol and c.category='identificacao' where e.g=r.shrine_group and not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=e.symbol) order by random() limit 1;
 update public.game_rooms set shrine_choosing=false,shrine_stage=null,shrine_options=null,shrine_attempts=1 where id=p_room;
 insert into public.game_room_challenges(room_id,turn_index,player_id,node_id,card_id,effect_result) values(p_room,p_turn+1,actor,r.sanctuary,card,'Identificação no santuário');
 when 'target' then
 select c.symbol,c.owner_id into strict s,owner from public.game_claims c join game_private.element_positions e using(symbol) where c.room_id=p_room and e.z=p_option and c.owner_id<>actor and c.protected_until<=r.game_round for update of c;
 update public.game_rooms set duel_symbol=s,duel_defender=owner,shrine_stage='attack',shrine_options=array[1] where id=p_room;
 when 'attack' then
 update public.game_rooms set duel_attack=1+floor(random()*6)::int,shrine_stage='defense' where id=p_room;
 when 'defense' then
 roll:=1+floor(random()*6)::int;
 if r.duel_attack>roll then
 update public.game_claims set owner_id=actor,protected_until=r.game_round+1 where room_id=p_room and symbol=r.duel_symbol and owner_id=r.duel_defender;
 if not found then raise exception 'Domínio indisponível';end if;
 end if;
 update public.game_rooms set duel_defense=roll,shrine_stage='result',shrine_options=array[1] where id=p_room;
 when 'result' then
 update public.game_rooms set shrine_stage=null,shrine_options=null where id=p_room;
 perform game_private.end_turn(p_room);return true;
 else raise exception 'Etapa desconhecida';
 end case;
 update public.game_rooms set revision=revision+1,turn_index=turn_index+1 where id=p_room;
 return true;
end $$;
revoke all on function public.game_shrine_choice(uuid,integer,integer) from public,anon;
grant execute on function public.game_shrine_choice(uuid,integer,integer) to authenticated;
CREATE OR REPLACE FUNCTION game_private.end_turn(p_room uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_room public.game_rooms%rowtype; v_actor uuid; v_next smallint;
 v_ch public.game_room_challenges%rowtype;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
 select * into v_room from public.game_rooms where id=p_room for update;
 if not found or v_room.phase<>'challenge' then raise exception 'O movimento ainda não terminou'; end if;
 select user_id into v_actor from public.game_players where room_id=p_room
   and seat=v_room.current_seat and active;
 if auth.uid()<>v_room.host_id and auth.uid() is distinct from v_actor then
   raise exception 'Só o mestre ou jogador da vez pode encerrar o turno'; end if;
 select * into v_ch from public.game_room_challenges
   where room_id=p_room and turn_index=v_room.turn_index;
 if found and (v_ch.verdict is null or jsonb_array_length(v_ch.effect_choices)>0) then raise exception 'Aguarde a validação do mestre'; end if;
 if v_room.shrine_stage is not null and cardinality(v_room.shrine_options)>0 then raise exception 'Conclua o santuário';end if;
 if v_room.sanctuary is not null then
   if cardinality(v_room.shrine_options)>0 then
     if v_ch.id is null then raise exception 'Escolha o benefício do santuário';end if;
     update public.game_rooms set shrine_choosing=true,turn_index=turn_index+1,revision=revision+1 where id=p_room;
     return v_room.current_seat;
   end if;
   update public.game_players set node_id=0 where room_id=p_room and user_id=v_actor;
   update public.game_rooms set shrine_stage=null,shrine_choosing=false,sanctuary=null,shrine_options=null,shrine_attempts=0 where id=p_room;
 end if;
 if exists(select from (values
 (array['H','Li','Na','K','Rb','Cs','Fr']), (array['Be','Mg','Ca','Sr','Ba','Ra']),
 (array['B','Al','Ga','In','Tl','Nh']), (array['C','Si','Ge','Sn','Pb','Fl']),
 (array['N','P','As','Sb','Bi','Mc']), (array['O','S','Se','Te','Po','Lv']),
 (array['F','Cl','Br','I','At','Ts']), (array['He','Ne','Ar','Kr','Xe','Rn','Og'])
 ) f(symbols) where f.symbols <@ array(select symbol from public.game_claims where room_id=p_room and owner_id=v_actor)) then
 update public.game_rooms set phase='finished',revision=revision+1,updated_at=now() where id=p_room;
 insert into public.game_events(room_id,actor_id,kind,payload) values(p_room,v_actor,'family_completed',jsonb_build_object('seat',v_room.current_seat));
 return v_room.current_seat;
 end if;
 select min(seat) into v_next from public.game_players
   where room_id=p_room and active and seat>v_room.current_seat;
 if v_next is null then
    select min(seat) into v_next from public.game_players where room_id=p_room and active;
 end if;
 if v_next is null then raise exception 'Nenhum jogador ativo'; end if;
 update public.game_rooms set phase='ready',game_round=game_round+case when v_next<=v_room.current_seat then 1 else 0 end,current_seat=v_next,die_roll=null,
    remaining_steps=0,award_used=false,turn_index=turn_index+1,
    revision=revision+1,updated_at=now() where id=p_room;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'turn_ended',jsonb_build_object('next_seat',v_next));
 return v_next;
end $function$
;