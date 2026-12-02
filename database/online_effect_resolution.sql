-- Each option is produced by the server and bound to the current encounter.
alter table public.game_room_challenges add column effect_choices jsonb not null default '[]', add column effect_result text;
alter table public.game_rooms add column reserve_owner uuid;
create function game_private.encounter_kind(n integer) returns text language sql immutable set search_path='' as $$
 select case when n*17%48<20 then 'identificacao' when n*17%48<32 then 'cotidiano' when n*17%48<42 then 'desafio' else 'acontecimento' end
$$;
create function game_private.targets(origin integer, steps integer, kind text default null)
returns jsonb language plpgsql stable set search_path='' as $$
declare front integer[]:=array[origin]; visited integer[]:=front; nxt integer[]; hits integer[]; distances integer[]:=array_fill(-1,array[48],array[0]); layer integer[]:=array[0]; depth integer:=0;depth_idx integer;
begin
 distances[0]:=0;
 while cardinality(layer)>0 loop
  select array_agg(distinct n) into layer from game_private.board_edges e cross join lateral (values(e.a,e.b),(e.b,e.a)) v(src,n) where src=any(layer) and distances[n]=-1;
  depth:=depth+1;
  if layer is not null then foreach depth_idx in array layer loop distances[depth_idx]:=depth; end loop; end if;
 end loop;
 for i in 1..48 loop
  select array_agg(distinct n order by n) into nxt from game_private.board_edges e cross join lateral (values(e.a,e.b),(e.b,e.a)) v(src,n)
  where src=any(front) and not n=any(visited) and (kind is not null or (distances[n]-distances[src])*steps>0);
  if nxt is null then exit; end if;
  front:=nxt;visited:=visited||front;
  select array_agg(n) into hits from unnest(front) n where (kind is null and i=abs(steps)) or game_private.encounter_kind(n)=kind;
  exit when hits is not null;
 end loop;
 return (select jsonb_agg(jsonb_build_object('node',n,'label','Casa '||(n+1),'deck',kind) order by n) from unnest(coalesce(hits,front)) n);
end $$;
create function game_private.prepare_effect() returns trigger language plpgsql set search_path='' as $$
declare k text; saved uuid;
begin
 if tg_op='INSERT' then
 select reserve_owner into saved from public.game_rooms where id=new.room_id;
 if new.card_id='A04' and saved is not null then select id into new.card_id from public.game_cards where id ~ '^A(0[1-35-9]|1[0-2])$' order by random() limit 1; end if;
 if saved=new.player_id and game_private.encounter_kind(new.node_id)<>'acontecimento' and new.effect_result is null then
  k:=game_private.encounter_kind(new.node_id);new.card_id:='A04';new.effect_result:='Reserva disponível';
  select jsonb_agg(jsonb_build_object('deck',v,'label',case when v=k then 'Guardar reserva · ' else 'Usar reserva · ' end||v,'consume',v<>k)) into new.effect_choices from unnest(array['identificacao','cotidiano','desafio']) v;return new;
 end if;
 if new.card_id ~ '^A[0-9]{2}$' then
 new.effect_choices:=case new.card_id
 when 'A01' then game_private.targets(new.node_id,1,'identificacao')
 when 'A02' then game_private.targets(new.node_id,1)
 when 'A03' then game_private.targets(new.node_id,1)||game_private.targets(new.node_id,-1)
 when 'A04' then '[{"label":"Guardar para outro turno","save":true}]'::jsonb
 when 'A05' then '[{"label":"Comprar Cotidiano","deck":"cotidiano"}]'::jsonb
 when 'A06' then game_private.targets(new.node_id,-1)
 when 'A07' then game_private.targets(new.node_id,2)
 when 'A08' then '[{"label":"Cotidiano","deck":"cotidiano"},{"label":"Desafio","deck":"desafio"}]'::jsonb
 when 'A09' then '[{"label":"Comprar Desafio","deck":"desafio"}]'::jsonb
 when 'A10' then game_private.targets(new.node_id,1,'cotidiano')
 when 'A11' then '[{"label":"Identificar elemento","deck":"identificacao"}]'::jsonb
 when 'A12' then game_private.targets(new.node_id,1,'desafio') end;
 end if;
 elsif old.verdict is null and new.verdict='correct' and new.card_id ~ '^[CD][0-9]{2}$' then
 new.effect_choices:=game_private.targets(new.node_id,case left(new.card_id,1) when 'C' then 1 else 2 end);
 elsif old.verdict is null and new.verdict is not null and jsonb_array_length(old.effect_choices)>0 and jsonb_array_length(new.effect_choices)>0 then raise exception 'Resolva o acontecimento.';
 end if;return new;
end $$;
create trigger prepare_effect before insert or update of verdict on public.game_room_challenges for each row execute function game_private.prepare_effect();
create function public.game_choose_effect(p_room uuid,p_challenge uuid,p_choice integer) returns void language plpgsql security definer set search_path='' as $$
declare r public.game_rooms%rowtype;c public.game_room_challenges%rowtype;o jsonb;k text;dest integer;drawn text;
begin
 select * into r from public.game_rooms where id=p_room for update;
 select * into c from public.game_room_challenges where id=p_challenge and room_id=p_room and turn_index=r.turn_index for update;
 if not found or auth.uid() is null or r.phase<>'challenge' or auth.uid()<>c.player_id or p_choice is null or p_choice<0 or p_choice>=jsonb_array_length(c.effect_choices) then raise exception 'Escolha indisponível';end if;
 o:=c.effect_choices->p_choice;k:=o->>'deck';dest:=coalesce((o->>'node')::integer,c.node_id);
 update public.game_players set node_id=dest where room_id=p_room and user_id=c.player_id and active;
 update public.game_room_challenges set effect_choices='[]',effect_result=o->>'label',verdict=coalesce(verdict,'correct'),resolved_at=now() where id=c.id;
 update public.game_rooms set revision=revision+1,reserve_owner=case when o->>'save'='true' then c.player_id when o->>'consume'='true' then null else reserve_owner end,turn_index=turn_index+case when k is null then 0 else 1 end where id=p_room;
 if k is not null then
 select id into drawn from public.game_cards x where category=k and (k='identificacao' or id ~ '^[CD](0[1-9]|1[0-2])$') and (k<>'identificacao' or not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=x.symbol)) order by random() limit 1;
 if drawn is not null then insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id,effect_result) values(p_room,r.turn_index+1,drawn,c.player_id,dest,'Encontro da carta anterior');
 else update public.game_rooms set turn_index=r.turn_index where id=p_room;end if;
 end if;
end $$;
revoke all on function public.game_choose_effect(uuid,uuid,integer) from public,anon;
grant execute on function public.game_choose_effect(uuid,uuid,integer) to authenticated;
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

