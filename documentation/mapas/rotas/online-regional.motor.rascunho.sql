-- PR65 — candidato do motor online por mapa/revisão. Após room-contract.
-- Somente PostgreSQL isolado até homologação do cliente; não habilita mapas.
begin;
create or replace function game_private.room_node_category(p_room uuid,p_node integer)
returns text language sql stable set search_path='' as $$
 select case when r.board_version=1 then game_private.encounter_kind(p_node) else h.category end
 from public.game_rooms r left join game_private.expedition_houses h
 on (h.map_id,h.map_revision,h.node_id)=(r.map_id,r.map_revision,p_node) where r.id=p_room;
$$;
create or replace function game_private.room_shrine_role(p_room uuid,p_node integer)
returns text language sql stable set search_path='' as $$
 select case when r.board_version=1 then case p_node when 13 then 'knowledge' when 22 then 'origin' when 30 then 'transformation' end else h.shrine_role end
 from public.game_rooms r left join game_private.expedition_houses h
 on (h.map_id,h.map_revision,h.node_id)=(r.map_id,r.map_revision,p_node) where r.id=p_room;
$$;
create or replace function game_private.room_start_node(p_room uuid)
returns integer language sql stable set search_path='' as $$
 select m.start_node from public.game_rooms r join game_private.expedition_maps m using(map_id,map_revision) where r.id=p_room;
$$;
create or replace function game_private.room_has_node(p_room uuid,p_node integer)
returns boolean language sql stable set search_path='' as $$
 select coalesce((select case when r.board_version=1 then p_node between 0 and 47 else exists(
 select from game_private.expedition_houses h where (h.map_id,h.map_revision,h.node_id)=(r.map_id,r.map_revision,p_node)) end
 from public.game_rooms r where r.id=p_room),false);
$$;
create or replace function game_private.room_has_path(p_room uuid,p_a integer,p_b integer)
returns boolean language sql stable set search_path='' as $$
 select exists(select from public.game_rooms r join game_private.expedition_paths e using(map_id,map_revision)
 where r.id=p_room and e.a=p_a and e.b=p_b);
$$;
create or replace function game_private.room_has_exit(p_room uuid,p_node integer,p_dir integer)
returns boolean language sql stable set search_path='' as $$
 select exists(select from public.game_rooms r join game_private.expedition_paths e using(map_id,map_revision)
 where r.id=p_room and case when p_dir=1 then e.a=p_node when p_dir=-1 then e.b=p_node else false end);
$$;
revoke all on function game_private.room_node_category(uuid,integer),game_private.room_shrine_role(uuid,integer),
 game_private.room_start_node(uuid),game_private.room_has_node(uuid,integer),game_private.room_has_path(uuid,integer,integer),
 game_private.room_has_exit(uuid,integer,integer) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION game_private.pilot_map_targets(r uuid, origin integer, steps integer, kind text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare front integer[]:=array[origin];seen integer[]:=front; next_nodes integer[]; hits integer[]; terminals integer[]:=array[]::integer[];
begin
 if (select board_version from public.game_rooms where id=r)=1 then return game_private.targets(origin,steps,kind);end if;
 for depth in 1..75 loop
 select array_agg(distinct dest order by dest) into next_nodes from (select case when steps>0 then b else a end dest from game_private.expedition_paths e where e.map_id='yggdrasil' and e.map_revision=2 and case when steps>0 then a else b end=any(front)) q where not(dest=any(seen));
 exit when next_nodes is null;
 if kind is null and steps>0 then
   terminals:=terminals||array(select n from unnest(next_nodes) n where game_private.room_shrine_role(r,n) is not null);
 end if;
 front:=next_nodes;seen:=seen||front;
 select array_agg(node_id order by node_id) into hits from game_private.expedition_houses where map_id='yggdrasil' and map_revision=2 and node_id=any(front) and ((kind is null and depth=abs(steps)) or category=kind);
 exit when hits is not null;
 end loop;
 return (select jsonb_agg(jsonb_build_object('node',n,'label','Casa '||(n+1),'deck',case when hits is not null then kind end) order by n) from (select distinct unnest(coalesce(hits,front)||terminals) n) destinations);
end $function$
;

revoke all on function game_private.pilot_map_targets(uuid,integer,integer,text) from public,anon,authenticated;
create or replace function game_private.map_targets(r uuid,origin integer,steps integer,kind text default null)
returns jsonb language plpgsql stable set search_path='' as $$
declare rm public.game_rooms%rowtype; front integer[]:=array[origin]; seen integer[]:=front; next_nodes integer[]; hits integer[];
begin
 select * into strict rm from public.game_rooms where id=r;
 if rm.board_version=1 then return game_private.targets(origin,steps,kind); end if;
 if not game_private.room_has_node(r,origin) or steps is null or steps=0 then return '[]'::jsonb; end if;
 -- Compatibilidade: a busca do piloto mantém o comportamento online já homologado.
 if rm.map_id='yggdrasil' then return game_private.pilot_map_targets(r,origin,steps,kind); end if;
 if kind is not null then
   -- Mapas regionais: busca da casa mais próxima nas duas direções, como no modo local.
   if kind not in ('identificacao','cotidiano','desafio') then return '[]'::jsonb; end if;
   loop
     select array_agg(distinct n order by n) into next_nodes
     from game_private.expedition_paths e cross join lateral
       (values (case when e.a=any(front) then e.b end),(case when e.b=any(front) then e.a end)) q(n)
     where (e.map_id,e.map_revision)=(rm.map_id,rm.map_revision) and n is not null and not(n=any(seen));
     exit when next_nodes is null;
     front:=next_nodes; seen:=seen||front;
     select array_agg(h.node_id order by h.node_id) into hits from game_private.expedition_houses h
       where (h.map_id,h.map_revision)=(rm.map_id,rm.map_revision) and h.node_id=any(front) and h.category=kind;
     exit when hits is not null;
   end loop;
   return coalesce((select jsonb_agg(jsonb_build_object('node',n,'label','Casa '||(n+1),'deck',kind) order by n) from unnest(hits) n),'[]'::jsonb);
 end if;
 -- Efeitos avançam/recuam até a distância indicada, encerrando cada ramo no
 -- início (recuo), santuário (avanço) ou fim físico da rota. Cada ramo tem sua visita.
 if abs(steps)>6 then raise exception 'Deslocamento de efeito inválido'; end if;
 return coalesce((
 with recursive walk(n,depth,visited) as (
   select origin,0,array[origin]
   union all
   select case when steps>0 then e.b else e.a end,w.depth+1,w.visited||case when steps>0 then e.b else e.a end
   from walk w join game_private.expedition_houses h on (h.map_id,h.map_revision,h.node_id)=(rm.map_id,rm.map_revision,w.n)
   join game_private.expedition_paths e on (e.map_id,e.map_revision)=(rm.map_id,rm.map_revision)
     and (case when steps>0 then e.a else e.b end)=w.n
   where w.depth<abs(steps) and not ((steps>0 and h.kind='T') or (steps<0 and h.kind='S'))
     and not ((case when steps>0 then e.b else e.a end)=any(w.visited))
 ), endpoints as (
   select distinct w.n from walk w join game_private.expedition_houses h
     on (h.map_id,h.map_revision,h.node_id)=(rm.map_id,rm.map_revision,w.n)
   where w.depth=abs(steps) or (steps>0 and h.kind='T') or (steps<0 and h.kind='S')
     or not exists(select from game_private.expedition_paths e where (e.map_id,e.map_revision)=(rm.map_id,rm.map_revision)
     and (case when steps>0 then e.a else e.b end)=w.n
     and not ((case when steps>0 then e.b else e.a end)=any(w.visited)))
 )
 select jsonb_agg(jsonb_build_object('node',n,'label',case when n=origin then 'Permanecer na casa' else 'Casa '||(n+1) end,'deck',null) order by n) from endpoints
 ),'[]'::jsonb);
end $$;

CREATE OR REPLACE FUNCTION game_private.open_effect_sanctuary(p_room uuid, p_node integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare actor uuid; opts integer[]; role_name text;
begin
 role_name:=game_private.room_shrine_role(p_room,p_node);
 if role_name is null then return false; end if;
 select p.user_id into strict actor from public.game_players p join public.game_rooms r on r.id=p.room_id where r.id=p_room and p.seat=r.current_seat and p.active;
 with mine as (select distinct e.g from public.game_claims c join game_private.element_positions e using(symbol) where c.room_id=p_room and c.owner_id=actor)
 select array(select distinct case when role_name='transformation' then e.z else e.g end as opt
 from game_private.element_positions e left join public.game_claims c on c.room_id=p_room and c.symbol=e.symbol
 where case when role_name='transformation' then c.owner_id<>actor and e.g in(select g from mine) and c.protected_until<=(select game_round from public.game_rooms where id=p_room)
 else c.symbol is null and (role_name='origin' or not exists(select from mine) or e.g in(select g from mine)) end order by opt) into opts;
 update public.game_rooms set sanctuary=p_node,shrine_options=opts,shrine_attempts=0,shrine_choosing=true,shrine_stage=case role_name when 'knowledge' then 'family' when 'transformation' then 'target' end,duel_attack=null,duel_defense=null,duel_symbol=null,duel_defender=null where id=p_room;
 return cardinality(opts)>0;
end $function$
;

CREATE OR REPLACE FUNCTION game_private.game_shrine_choice_legacy(p_room uuid, p_turn integer, p_option integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.game_rooms%rowtype; picked record; next_opts integer[]; role_name text;
begin
 select * into r from public.game_rooms where id=p_room for update;
 if not found or r.phase<>'challenge' or r.turn_index<>p_turn or not r.shrine_choosing or r.sanctuary is null or p_option is null or not coalesce(p_option=any(r.shrine_options),false) or not exists(select from public.game_players where room_id=p_room and active and seat=r.current_seat and user_id=auth.uid()) then raise exception 'Escolha indisponível';end if;
 role_name:=game_private.room_shrine_role(p_room,r.sanctuary);
 if role_name is null then raise exception 'Santuário indisponível'; end if;
 select e.*,c.id into strict picked from game_private.element_positions e join public.game_cards c on c.symbol=e.symbol and c.category='identificacao'
 where (r.shrine_attempts>0 or role_name='knowledge') and e.z=p_option or ((r.shrine_attempts=0 and role_name<>'knowledge') and (case role_name when 'origin' then e.g else e.p end)=p_option and not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=e.symbol))
 order by random() limit 1;
 if r.shrine_attempts=0 then
 if role_name='knowledge' then next_opts:=array_remove(r.shrine_options,p_option);
 else next_opts:=array(select z from game_private.element_positions e where (case role_name when 'origin' then g else p end)=p_option and z<>picked.z and not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=e.symbol) order by random() limit 1);
 end if;end if;
 update public.game_rooms set shrine_choosing=false,shrine_attempts=shrine_attempts+1,shrine_options=next_opts,turn_index=turn_index+1,revision=revision+1 where id=p_room;
 insert into public.game_room_challenges(room_id,turn_index,player_id,node_id,card_id,effect_result) values(p_room,r.turn_index+1,auth.uid(),r.sanctuary,picked.id,'Identificação no santuário');
 return true;
end $function$
;

CREATE OR REPLACE FUNCTION game_private.move_pawn(p_room uuid, p_node integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_room public.game_rooms%rowtype; v_player public.game_players%rowtype;
 v_old integer; v_remaining integer; v_category text; v_card text; v_dir integer; v_role text;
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
 if p_node is null or (v_room.board_version=2 and not (game_private.room_has_path(p_room,v_old,p_node) or game_private.room_has_path(p_room,p_node,v_old))) or (v_room.board_version=1 and not exists(select 1 from game_private.board_edges e
   where (e.a=v_old and e.b=p_node) or (e.a=p_node and e.b=v_old)))
 then raise exception 'Esse galho não está conectado à casa atual'; end if;
 v_remaining:=v_room.remaining_steps-1;
 if v_room.board_version=2 then
   if v_room.travel_dir is null or v_room.travel_dir=-1 and not game_private.room_has_path(p_room,p_node,v_old) or v_room.travel_dir=1 and not game_private.room_has_path(p_room,v_old,p_node) then raise exception 'Siga o sentido do dado';end if;
   v_dir:=v_room.travel_dir;
   if v_dir=0 then
     v_dir:=case when game_private.room_has_path(p_room,v_old,p_node) then 1 else -1 end;
     update public.game_rooms set travel_dir=v_dir where id=p_room;
   end if;
   v_role:=game_private.room_shrine_role(p_room,p_node);
   if p_node=game_private.room_start_node(p_room) or v_role is not null
      or (v_room.map_id<>'yggdrasil' and not game_private.room_has_exit(p_room,p_node,v_dir)) then v_remaining:=0;end if;
 end if;
 update public.game_players set node_id=p_node where id=v_player.id;
 update public.game_rooms set remaining_steps=v_remaining,
  phase=case when v_remaining=0 then 'challenge' else 'moving' end,
  revision=revision+1,updated_at=now() where id=p_room;
 if v_remaining=0 then
   v_category:=case when v_room.board_version=2 then game_private.room_node_category(p_room,p_node)
     when (p_node*17)%48<20 then 'identificacao'
     when (p_node*17)%48<32 then 'cotidiano'
     when (p_node*17)%48<42 then 'desafio'
     else 'acontecimento' end;
   if v_room.board_version=2 and v_role is not null then
     if game_private.open_effect_sanctuary(p_room,p_node) then return 0; end if;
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
end $function$
;

CREATE OR REPLACE FUNCTION game_private.roll_direction()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare pos integer;
begin
 if new.board_version=2 and old.phase='ready' and new.phase='moving' then
 select node_id into pos from public.game_players where room_id=new.id and seat=new.current_seat and active;
 new.travel_dir:=case when pos=game_private.room_start_node(new.id) then 1 when not game_private.room_has_exit(new.id,pos,1) then -1 else (array[1,1,1,-1,-1,0])[1+floor(random()*6)::int] end;
 end if;
 return new;
end $function$
;

CREATE OR REPLACE FUNCTION game_private.prepare_effect()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare k text; saved uuid;
begin
 if tg_op='INSERT' then
 select reserve_owner into saved from public.game_rooms where id=new.room_id;
 if new.card_id='A04' and saved is not null then select id into new.card_id from public.game_cards where id ~ '^A(0[1-35-9]|1[0-2])$' order by random() limit 1; end if;
 if saved=new.player_id and game_private.room_node_category(new.room_id,new.node_id)<>'acontecimento' and new.effect_result is null then
  k:=game_private.room_node_category(new.room_id,new.node_id);new.card_id:='A04';new.effect_result:='Reserva disponível';
  select jsonb_agg(jsonb_build_object('deck',v,'label',case when v=k then 'Guardar reserva · ' else 'Usar reserva · ' end||v,'consume',v<>k)) into new.effect_choices from unnest(array['identificacao','cotidiano','desafio']) v;return new;
 end if;
 if new.card_id ~ '^A[0-9]{2}$' then
 new.effect_choices:=case new.card_id
 when 'A01' then game_private.map_targets(new.room_id,new.node_id,1,'identificacao')
 when 'A02' then game_private.map_targets(new.room_id,new.node_id,1)
 when 'A03' then game_private.map_targets(new.room_id,new.node_id,1)||game_private.map_targets(new.room_id,new.node_id,-1)
 when 'A04' then '[{"label":"Guardar para outro turno","save":true}]'::jsonb
 when 'A05' then '[{"label":"Comprar Cotidiano","deck":"cotidiano"}]'::jsonb
 when 'A06' then game_private.map_targets(new.room_id,new.node_id,-1)
 when 'A07' then game_private.map_targets(new.room_id,new.node_id,2)
 when 'A08' then '[{"label":"Cotidiano","deck":"cotidiano"},{"label":"Desafio","deck":"desafio"}]'::jsonb
 when 'A09' then '[{"label":"Comprar Desafio","deck":"desafio"}]'::jsonb
 when 'A10' then game_private.map_targets(new.room_id,new.node_id,1,'cotidiano')
 when 'A11' then '[{"label":"Identificar elemento","deck":"identificacao"}]'::jsonb
 when 'A12' then game_private.map_targets(new.room_id,new.node_id,1,'desafio') end;
 end if;
 elsif old.verdict is null and new.verdict='correct' and new.card_id ~ '^[CD][0-9]{2}$' then
 new.effect_choices:=game_private.map_targets(new.room_id,new.node_id,case left(new.card_id,1) when 'C' then 1 else 2 end);
 elsif old.verdict is null and new.verdict is not null and jsonb_array_length(old.effect_choices)>0 and jsonb_array_length(new.effect_choices)>0 then raise exception 'Resolva o acontecimento.';
 end if;return new;
end $function$
;

CREATE OR REPLACE FUNCTION public.game_choose_effect(p_room uuid, p_challenge uuid, p_choice integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.game_rooms%rowtype;c public.game_room_challenges%rowtype;o jsonb;k text;dest integer;drawn text;
begin
 select * into r from public.game_rooms where id=p_room for update;
 select * into c from public.game_room_challenges where id=p_challenge and room_id=p_room and turn_index=r.turn_index for update;
 if not found or auth.uid() is null or r.phase<>'challenge' or auth.uid()<>c.player_id or not exists(select from public.game_players p where p.room_id=p_room and p.user_id=c.player_id and p.active and p.seat=r.current_seat) or p_choice is null or p_choice<0 or p_choice>=jsonb_array_length(c.effect_choices) then raise exception 'Escolha indisponível';end if;
 o:=c.effect_choices->p_choice;k:=o->>'deck';dest:=coalesce((o->>'node')::integer,c.node_id);
 if not game_private.room_has_node(p_room,dest) then raise exception 'Casa indisponível no mapa da sala'; end if;
 update public.game_players set node_id=dest where room_id=p_room and user_id=c.player_id and active;
 update public.game_room_challenges set effect_choices='[]',effect_result=o->>'label',verdict=coalesce(verdict,'correct'),resolved_at=now() where id=c.id;
 update public.game_rooms set revision=revision+1,reserve_owner=case when o->>'save'='true' then c.player_id when o->>'consume'='true' then null else reserve_owner end,turn_index=turn_index+case when k is null then 0 else 1 end where id=p_room;
 if r.board_version=2 and o ? 'node' and game_private.room_shrine_role(p_room,dest) is not null and dest<>c.node_id then
   update public.game_rooms set remaining_steps=0,turn_index=r.turn_index+1 where id=p_room;
   if not game_private.open_effect_sanctuary(p_room,dest) then perform game_private.end_turn(p_room); end if;
   return;
 end if;
 if k is not null then
 select id into drawn from public.game_cards x where category=k and (k='identificacao' or id ~ '^[CD](0[1-9]|1[0-2])$') and (k<>'identificacao' or not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=x.symbol)) order by random() limit 1;
 if drawn is not null then insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id,effect_result) values(p_room,r.turn_index+1,drawn,c.player_id,dest,'Encontro da carta anterior');
 else update public.game_rooms set turn_index=r.turn_index where id=p_room;end if;
 end if;
end $function$
;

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
   update public.game_players set node_id=game_private.room_start_node(p_room) where room_id=p_room and user_id=v_actor;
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

CREATE OR REPLACE FUNCTION game_private.join_room(p_code text, p_nickname text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_room public.game_rooms%rowtype;
  v_existing public.game_players%rowtype;
  v_has_existing boolean:=false;
  v_seat smallint;
  v_nickname text := left(trim(coalesce(p_nickname,'')),32);
begin
  if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
  if char_length(v_nickname) < 2 then raise exception 'Apelido deve ter ao menos dois caracteres'; end if;
  select * into v_room from public.game_rooms where code=upper(trim(coalesce(p_code,''))) for update;
  if not found then raise exception 'Sala não encontrada'; end if;
  if v_room.host_id=auth.uid() then raise exception 'Mestre não entra como jogador'; end if;
  if v_room.phase='finished' then raise exception 'Esta sala foi encerrada'; end if;
  select * into v_existing from public.game_players where room_id=v_room.id and user_id=auth.uid();
  v_has_existing:=found;
  if v_has_existing and v_existing.active then
    return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_existing.seat);
  end if;
  if not v_has_existing and v_room.phase<>'lobby' then raise exception 'Partida já iniciada'; end if;
  -- Preferir o assento anterior durante reconexão; nunca ocupar assento ativo.
  if v_has_existing and not exists(select 1 from public.game_players p
    where p.room_id=v_room.id and p.seat=v_existing.seat and p.active) then
    v_seat:=v_existing.seat;
  else
    select s::smallint into v_seat from generate_series(1,4) s
      where not exists(select 1 from public.game_players p where p.room_id=v_room.id and p.seat=s and p.active)
      order by s limit 1;
  end if;
  if v_seat is null then raise exception 'Sala completa'; end if;
  if v_has_existing then
    update public.game_players set active=true,seat=v_seat,nickname=v_nickname
      where id=v_existing.id;
  else
    insert into public.game_players(room_id,user_id,seat,nickname,node_id)
      values(v_room.id,auth.uid(),v_seat,v_nickname,game_private.room_start_node(v_room.id));
  end if;
  insert into public.game_events(room_id,actor_id,kind,payload)
    values(v_room.id,auth.uid(),'player_joined',jsonb_build_object('seat',v_seat));
  return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_seat);
end $function$
;

-- A validação por mapa não permite que um ID válido em outro tabuleiro vaze para a sala.
-- A auditoria prévia rejeita dados históricos incoerentes em vez de alterá-los.
do $preflight$ begin
 if exists(select from public.game_players p where not game_private.room_has_node(p.room_id,p.node_id))
 or exists(select from public.game_room_challenges c where not game_private.room_has_node(c.room_id,c.node_id))
 then raise exception 'Há posições históricas fora do mapa; revisar antes de migrar'; end if;
end $preflight$;
create or replace function game_private.enforce_room_node() returns trigger
language plpgsql security definer set search_path='' as $guard$
begin
 if not game_private.room_has_node(new.room_id,new.node_id) then
 raise exception 'Casa indisponível no mapa da sala';
 end if;
 return new;
end $guard$;
revoke all on function game_private.enforce_room_node() from public,anon,authenticated;
alter table public.game_players drop constraint game_players_node_id_check;
alter table public.game_room_challenges drop constraint game_room_challenges_node_id_check;
create trigger enforce_room_node before insert or update of room_id,node_id on public.game_players
for each row execute function game_private.enforce_room_node();
create trigger enforce_room_node before insert or update of room_id,node_id on public.game_room_challenges
for each row execute function game_private.enforce_room_node();
commit;
