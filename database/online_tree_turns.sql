alter table public.game_rooms add column travel_dir smallint check(travel_dir between -1 and 1), add column shrine_choosing boolean not null default false, add column sanctuary integer, add column shrine_options integer[], add column shrine_attempts integer not null default 0;
create table game_private.element_positions(symbol text primary key,z integer unique,g integer,p integer);
insert into game_private.element_positions values ('H',1,1,1),('He',2,18,1),('Li',3,1,2),('Be',4,2,2),('B',5,13,2),('C',6,14,2),('N',7,15,2),('O',8,16,2),('F',9,17,2),('Ne',10,18,2),('Na',11,1,3),('Mg',12,2,3),('Al',13,13,3),('Si',14,14,3),('P',15,15,3),('S',16,16,3),('Cl',17,17,3),('Ar',18,18,3),('K',19,1,4),('Ca',20,2,4),('Ga',31,13,4),('Ge',32,14,4),('As',33,15,4),('Se',34,16,4),('Br',35,17,4),('Kr',36,18,4),('Rb',37,1,5),('Sr',38,2,5),('In',49,13,5),('Sn',50,14,5),('Sb',51,15,5),('Te',52,16,5),('I',53,17,5),('Xe',54,18,5),('Cs',55,1,6),('Ba',56,2,6),('Tl',81,13,6),('Pb',82,14,6),('Bi',83,15,6),('Po',84,16,6),('At',85,17,6),('Rn',86,18,6),('Fr',87,1,7),('Ra',88,2,7),('Nh',113,13,7),('Fl',114,14,7),('Mc',115,15,7),('Lv',116,16,7),('Ts',117,17,7),('Og',118,18,7);
create function game_private.roll_direction() returns trigger language plpgsql set search_path='' as $$
declare pos integer;
begin
 if new.board_version=2 and old.phase='ready' and new.phase='moving' then
 select node_id into pos from public.game_players where room_id=new.id and seat=new.current_seat and active;
 new.travel_dir:=case when pos=0 then 1 when not exists(select from game_private.map_paths where a=pos) then -1 else (array[1,1,1,-1,-1,0])[1+floor(random()*6)::int] end;
 end if;
 return new;
end $$;
create trigger roll_direction before update of phase on public.game_rooms for each row execute function game_private.roll_direction();
create or replace function game_private.move_pawn(p_room uuid,p_node integer)
returns integer language plpgsql security definer set search_path=''
as $$
declare
 v_room public.game_rooms%rowtype; v_player public.game_players%rowtype;
 v_old integer; v_remaining integer; v_category text; v_card text;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
 select * into v_room from public.game_rooms where id=p_room for update;
 if not found or v_room.phase<>'moving' or v_room.remaining_steps<1 then
   raise exception 'Movimentação não permitida';
 end if;
 select * into v_player from public.game_players
   where room_id=p_room and seat=v_room.current_seat and active for update;
 if not found or v_player.user_id<>auth.uid() then raise exception 'Não é o seu turno'; end if;
 v_old:=v_player.node_id;
 if p_node is null or (v_room.board_version=2 and not exists(select from game_private.map_paths e where (e.a=v_old and e.b=p_node) or (e.b=v_old and e.a=p_node))) or (v_room.board_version=1 and not exists(select 1 from game_private.board_edges e
   where (e.a=v_old and e.b=p_node) or (e.a=p_node and e.b=v_old)))
 then raise exception 'Esse galho não está conectado à casa atual'; end if;
 v_remaining:=v_room.remaining_steps-1;
 if v_room.board_version=2 then
   if v_room.travel_dir=-1 and not exists(select from game_private.map_paths where a=p_node and b=v_old) or v_room.travel_dir=1 and not exists(select from game_private.map_paths where a=v_old and b=p_node) then raise exception 'Siga o sentido do dado';end if;
   if v_room.travel_dir=0 then update public.game_rooms set travel_dir=case when exists(select from game_private.map_paths where a=v_old and b=p_node) then 1 else -1 end where id=p_room;end if;
   if p_node in (0,13,22,30) then v_remaining:=0;end if;
 end if;
 update public.game_players set node_id=p_node where id=v_player.id;
 update public.game_rooms set remaining_steps=v_remaining,
  phase=case when v_remaining=0 then 'challenge' else 'moving' end,
  revision=revision+1,updated_at=now() where id=p_room;
 if v_remaining=0 then
   v_category:=case when v_room.board_version=2 then (select category from game_private.map_houses where id=p_node)
     when (p_node*17)%48<20 then 'identificacao'
     when (p_node*17)%48<32 then 'cotidiano'
     when (p_node*17)%48<42 then 'desafio'
     else 'acontecimento' end;
   if v_room.board_version=2 and p_node in (13,22,30) then
     update public.game_rooms set shrine_choosing=true,sanctuary=p_node,shrine_attempts=0,shrine_options=array(
       select distinct opt from (select case p_node when 13 then z when 22 then g else p end opt from game_private.element_positions e where not exists(select from public.game_claims c where c.room_id=p_room and c.symbol=e.symbol) order by random() limit case when p_node=13 then 3 else 50 end) pool order by opt
     ) where id=p_room;
     if exists(select from public.game_rooms where id=p_room and cardinality(shrine_options)>0) then return 0;end if;
   end if;
   if v_category is null then perform game_private.end_turn(p_room); return 0; end if;
   select id into v_card
     from public.game_cards c
     where c.category=v_category and (v_category='identificacao' or c.id ~ '^[CDA](0[1-9]|1[0-2])$')
       and (v_category<>'identificacao' or not exists(
         select 1 from public.game_claims cl where cl.room_id=p_room and cl.symbol=c.symbol
       ))
     order by md5(c.id||':'||p_room::text||':'||v_room.revision::text)
     limit 1;
   if v_card is null and v_category='identificacao' then
     perform game_private.end_turn(p_room);
     return 0;
   end if;
   if v_card is null then raise exception 'Baralho desta categoria está vazio'; end if;
   insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id)
     values(p_room,v_room.turn_index,v_card,v_player.user_id,p_node);
   insert into public.game_events(room_id,actor_id,kind,payload)
     values(p_room,auth.uid(),'card_opened',
       jsonb_build_object('card',v_card,'category',v_category,'turn',v_room.turn_index));
 end if;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'pawn_moved',jsonb_build_object('from',v_old,'to',p_node));
 return v_remaining;
end $$;

create function public.game_shrine_choice(p_room uuid,p_turn integer,p_option integer) returns boolean language plpgsql security definer set search_path='' as $$
declare r public.game_rooms%rowtype; picked record; next_opts integer[];
begin
 select * into r from public.game_rooms where id=p_room for update;
 if not found or r.phase<>'challenge' or r.turn_index<>p_turn or not r.shrine_choosing or r.sanctuary is null or p_option is null or not coalesce(p_option=any(r.shrine_options),false) or not exists(select from public.game_players where room_id=p_room and active and seat=r.current_seat and user_id=auth.uid()) then raise exception 'Escolha indisponível';end if;
 select e.*,c.id into strict picked from game_private.element_positions e join public.game_cards c on c.symbol=e.symbol and c.category='identificacao'
 where (r.shrine_attempts>0 or r.sanctuary=13) and e.z=p_option or ((r.shrine_attempts=0 and r.sanctuary<>13) and (case r.sanctuary when 22 then e.g else e.p end)=p_option and not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=e.symbol))
 order by random() limit 1;
 if r.shrine_attempts=0 then
 if r.sanctuary=13 then next_opts:=array_remove(r.shrine_options,p_option);
 else next_opts:=array(select z from game_private.element_positions e where (case r.sanctuary when 22 then g else p end)=p_option and z<>picked.z and not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=e.symbol) order by random() limit 1);
 end if;end if;
 update public.game_rooms set shrine_choosing=false,shrine_attempts=shrine_attempts+1,shrine_options=next_opts,turn_index=turn_index+1,revision=revision+1 where id=p_room;
 insert into public.game_room_challenges(room_id,turn_index,player_id,node_id,card_id,effect_result) values(p_room,r.turn_index+1,auth.uid(),r.sanctuary,picked.id,'Identificação no santuário');
 return true;
end $$;
revoke all on function public.game_shrine_choice(uuid,integer,integer) from public,anon;
grant execute on function public.game_shrine_choice(uuid,integer,integer) to authenticated;
create or replace function game_private.end_turn(p_room uuid)
returns integer language plpgsql security definer set search_path=''
as $$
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
 if v_room.sanctuary is not null then
   if cardinality(v_room.shrine_options)>0 then
     if v_ch.id is null then raise exception 'Escolha o benefício do santuário';end if;
     update public.game_rooms set shrine_choosing=true,turn_index=turn_index+1,revision=revision+1 where id=p_room;
     return v_room.current_seat;
   end if;
   update public.game_players set node_id=0 where room_id=p_room and user_id=v_actor;
   update public.game_rooms set shrine_choosing=false,sanctuary=null,shrine_options=null,shrine_attempts=0 where id=p_room;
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
 update public.game_rooms set phase='ready',current_seat=v_next,die_roll=null,
    remaining_steps=0,award_used=false,turn_index=turn_index+1,
    revision=revision+1,updated_at=now() where id=p_room;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'turn_ended',jsonb_build_object('next_seat',v_next));
 return v_next;
end $$;

