-- Banco descartável. Apenas estrutura e dados artificiais; funções de referência
-- capturadas da versão ativa em leitura em 23/12/2026, para comparar o candidato.
\ir fixture-contrato-sala.sql
create table if not exists public.game_cards (
  id text primary key check(length(id) between 3 and 50),
  category text not null check(category in ('identificacao','cotidiano','desafio','acontecimento')),
  title text not null check(length(title) between 3 and 100),
  prompt text not null check(length(prompt) between 8 and 500),
  mode text not null check(mode in ('choice','text')),
  options jsonb not null default '[]'::jsonb check(jsonb_typeof(options)='array'),
  symbol text,
  instructions text not null default '',
  check ((mode='text' and jsonb_array_length(options)=0)
      or (mode='choice' and jsonb_array_length(options)=4))
);

alter table public.game_rooms
  add column if not exists turn_index integer not null default 0 check(turn_index>=0);

create table if not exists public.game_room_challenges (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.game_rooms(id) on delete cascade,
  turn_index integer not null,
  card_id text not null references public.game_cards(id),
  player_id uuid not null references auth.users(id),
  node_id integer not null check(node_id between 0 and 47),
  verdict text check(verdict in ('correct','incorrect')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  unique(room_id,turn_index),
  unique(id,room_id)
);
create index if not exists game_room_challenges_room_idx
  on public.game_room_challenges(room_id,turn_index desc);


alter table public.game_players drop constraint game_players_node_id_check, add check(node_id between 0 and 74);
alter table public.game_room_challenges drop constraint game_room_challenges_node_id_check, add check(node_id between 0 and 74);
create table game_private.map_houses (id integer primary key,category text);
create table game_private.map_paths (a integer references game_private.map_houses,b integer references game_private.map_houses,primary key(a,b));
insert into game_private.map_houses values (0,null),(1,'identificacao'),(2,null),(3,'cotidiano'),(4,null),(5,'desafio'),(6,null),(7,'acontecimento'),(8,null),(9,null),(10,'cotidiano'),(11,null),(12,null),(13,null),(14,null),(15,'desafio'),(16,null),(17,null),(18,null),(19,'identificacao'),(20,null),(21,null),(22,null),(23,null),(24,null),(25,'acontecimento'),(26,null),(27,null),(28,'desafio'),(29,null),(30,null),(31,null),(32,'cotidiano'),(33,null),(34,'acontecimento'),(35,null),(36,null),(37,null),(38,'desafio'),(39,null),(40,null),(41,null),(42,null),(43,'cotidiano'),(44,null),(45,null),(46,'desafio'),(47,null),(48,null),(49,null),(50,'desafio'),(51,null),(52,null),(53,null),(54,null),(55,'cotidiano'),(56,null),(57,null),(58,'acontecimento'),(59,null),(60,'desafio'),(61,null),(62,null),(63,null),(64,null),(65,'cotidiano'),(66,null),(67,null),(68,null),(69,'desafio'),(70,null),(71,null),(72,'identificacao'),(73,null),(74,null);
insert into game_private.map_paths values (0, 1),(1, 2),(2, 3),(3, 4),(4, 5),(5, 6),(6, 7),(7, 8),(8, 9),(9, 10),(10, 11),(11, 12),(12, 13),(7, 14),(14, 15),(15, 16),(16, 17),(17, 18),(18, 19),(19, 20),(20, 21),(21, 22),(7, 23),(23, 24),(24, 25),(25, 26),(26, 27),(27, 28),(28, 29),(29, 30),(0, 31),(31, 32),(32, 33),(33, 34),(34, 35),(35, 36),(36, 37),(37, 38),(38, 39),(39, 40),(40, 41),(41, 1),(0, 42),(42, 43),(43, 44),(44, 45),(45, 46),(46, 47),(47, 48),(48, 49),(49, 50),(50, 51),(51, 1),(5, 52),(52, 53),(53, 54),(54, 55),(55, 56),(56, 57),(57, 58),(58, 59),(59, 60),(60, 61),(61, 62),(62, 6),(5, 63),(63, 64),(64, 65),(65, 66),(66, 67),(67, 68),(68, 69),(69, 70),(70, 71),(71, 72),(72, 73),(73, 74),(74, 6),(53, 6),(64, 6);
-- Etapa: rotas de madeira e saída segura das salas.
-- A fonte de verdade da adjacência é a tabela privada; só o servidor valida movimento.
create table if not exists game_private.board_edges (
  a integer not null check(a between 0 and 47),
  b integer not null check(b between 0 and 47 and b<>a),
  primary key(a,b)
);
revoke all on game_private.board_edges from public, anon, authenticated;
insert into game_private.board_edges(a,b) values
  (0,1),
  (1,2),
  (2,3),
  (3,4),
  (4,5),
  (5,6),
  (6,7),
  (7,8),
  (8,9),
  (9,10),
  (10,11),
  (12,13),
  (13,14),
  (14,15),
  (15,16),
  (16,17),
  (18,19),
  (19,20),
  (20,21),
  (21,22),
  (22,23),
  (24,25),
  (25,26),
  (26,27),
  (27,28),
  (28,29),
  (30,31),
  (31,32),
  (32,33),
  (33,34),
  (34,35),
  (36,37),
  (37,38),
  (38,39),
  (39,40),
  (40,41),
  (42,43),
  (43,44),
  (44,45),
  (45,46),
  (46,47),
  (1,12),
  (1,18),
  (5,24),
  (5,30),
  (9,36),
  (9,42),
  (0,13),
  (0,19),
  (12,18),
  (24,30),
  (36,42),
  (15,17),
  (21,23),
  (27,29),
  (33,35),
  (39,41),
  (45,47),
  (11,38),
  (11,44),
  (29,39),
  (35,45)
on conflict do nothing;

alter table public.game_players add column if not exists active boolean not null default true;
alter table public.game_players drop constraint if exists game_players_room_id_seat_key;
create unique index if not exists game_players_active_seat_uq
  on public.game_players(room_id,seat) where active;


alter table public.game_rooms add column travel_dir smallint check(travel_dir between -1 and 1), add column shrine_choosing boolean not null default false, add column sanctuary integer, add column shrine_options integer[], add column shrine_attempts integer not null default 0;
create table game_private.element_positions(symbol text primary key,z integer unique,g integer,p integer);
insert into game_private.element_positions values ('H',1,1,1),('He',2,18,1),('Li',3,1,2),('Be',4,2,2),('B',5,13,2),('C',6,14,2),('N',7,15,2),('O',8,16,2),('F',9,17,2),('Ne',10,18,2),('Na',11,1,3),('Mg',12,2,3),('Al',13,13,3),('Si',14,14,3),('P',15,15,3),('S',16,16,3),('Cl',17,17,3),('Ar',18,18,3),('K',19,1,4),('Ca',20,2,4),('Ga',31,13,4),('Ge',32,14,4),('As',33,15,4),('Se',34,16,4),('Br',35,17,4),('Kr',36,18,4),('Rb',37,1,5),('Sr',38,2,5),('In',49,13,5),('Sn',50,14,5),('Sb',51,15,5),('Te',52,16,5),('I',53,17,5),('Xe',54,18,5),('Cs',55,1,6),('Ba',56,2,6),('Tl',81,13,6),('Pb',82,14,6),('Bi',83,15,6),('Po',84,16,6),('At',85,17,6),('Rn',86,18,6),('Fr',87,1,7),('Ra',88,2,7),('Nh',113,13,7),('Fl',114,14,7),('Mc',115,15,7),('Lv',116,16,7),('Ts',117,17,7),('Og',118,18,7);
alter table public.game_rooms add column shrine_stage text, add column shrine_group integer, add column duel_symbol text, add column duel_defender uuid, add column duel_attack integer, add column duel_defense integer, add column game_round integer not null default 1;
alter table public.game_claims add column protected_until integer not null default 0;
alter table public.game_room_challenges add column effect_choices jsonb not null default '[]', add column effect_result text;
alter table public.game_rooms add column reserve_owner uuid;
insert into public.game_cards(id,category,title,prompt,mode,symbol)
select 'el_'||symbol,'identificacao','Elemento','Pergunta sintética','text',symbol from game_private.element_positions;
insert into public.game_cards(id,category,title,prompt,mode)
select k||lpad(n::text,2,'0'),category,'Carta sintética','Pergunta sintética','text'
from (values ('A','acontecimento'),('C','cotidiano'),('D','desafio')) t(k,category) cross join generate_series(1,12) n;
CREATE OR REPLACE FUNCTION game_private.encounter_kind(n integer)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case when n*17%48<20 then 'identificacao' when n*17%48<32 then 'cotidiano' when n*17%48<42 then 'desafio' else 'acontecimento' end
$function$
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
CREATE OR REPLACE FUNCTION game_private.game_shrine_choice_legacy(p_room uuid, p_turn integer, p_option integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
    insert into public.game_players(room_id,user_id,seat,nickname)
      values(v_room.id,auth.uid(),v_seat,v_nickname);
  end if;
  insert into public.game_events(room_id,actor_id,kind,payload)
    values(v_room.id,auth.uid(),'player_joined',jsonb_build_object('seat',v_seat));
  return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_seat);
end $function$
;
CREATE OR REPLACE FUNCTION game_private.map_targets(r uuid, origin integer, steps integer, kind text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare front integer[]:=array[origin];seen integer[]:=front; next_nodes integer[]; hits integer[]; terminals integer[]:=array[]::integer[];
begin
 if (select board_version from public.game_rooms where id=r)=1 then return game_private.targets(origin,steps,kind);end if;
 for depth in 1..75 loop
 select array_agg(distinct dest order by dest) into next_nodes from (select case when steps>0 then b else a end dest from game_private.map_paths where case when steps>0 then a else b end=any(front)) q where not(dest=any(seen));
 exit when next_nodes is null;
 if kind is null and steps>0 then
   terminals:=terminals||array(select n from unnest(next_nodes) n where n in (13,22,30));
 end if;
 front:=next_nodes;seen:=seen||front;
 select array_agg(id order by id) into hits from game_private.map_houses where id=any(front) and ((kind is null and depth=abs(steps)) or category=kind);
 exit when hits is not null;
 end loop;
 return (select jsonb_agg(jsonb_build_object('node',n,'label','Casa '||(n+1),'deck',case when hits is not null then kind end) order by n) from (select distinct unnest(coalesce(hits,front)||terminals) n) destinations);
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
CREATE OR REPLACE FUNCTION game_private.open_effect_sanctuary(p_room uuid, p_node integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
 if saved=new.player_id and (case when (select board_version from public.game_rooms where id=new.room_id)=2 then (select category from game_private.map_houses where id=new.node_id) else game_private.encounter_kind(new.node_id) end)<>'acontecimento' and new.effect_result is null then
  k:=(case when (select board_version from public.game_rooms where id=new.room_id)=2 then (select category from game_private.map_houses where id=new.node_id) else game_private.encounter_kind(new.node_id) end);new.card_id:='A04';new.effect_result:='Reserva disponível';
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
CREATE OR REPLACE FUNCTION game_private.roll_die(p_room uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_room public.game_rooms%rowtype; v_actor uuid; v_roll integer;
begin
  if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
  select * into v_room from public.game_rooms where id=p_room for update;
  if not found or v_room.phase<>'ready' then raise exception 'Não é hora de lançar o dado'; end if;
  select user_id into v_actor from public.game_players
    where room_id=p_room and seat=v_room.current_seat and active;
  if v_actor is distinct from auth.uid() then raise exception 'Não é o seu turno'; end if;
  v_roll := floor(random()*6)::integer+1;
  update public.game_rooms set phase='moving',die_roll=v_roll,remaining_steps=v_roll,
    award_used=false,revision=revision+1,updated_at=now() where id=p_room;
  insert into public.game_events(room_id,actor_id,kind,payload)
    values(p_room,auth.uid(),'die_rolled',jsonb_build_object('value',v_roll));
  return v_roll;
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
 new.travel_dir:=case when pos=0 then 1 when not exists(select from game_private.map_paths where a=pos) then -1 else (array[1,1,1,-1,-1,0])[1+floor(random()*6)::int] end;
 end if;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION game_private.start_room(p_room uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_room public.game_rooms%rowtype; v_seat smallint;
begin
  if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
  select * into v_room from public.game_rooms where id=p_room for update;
  if not found or v_room.host_id<>auth.uid() then raise exception 'Somente o mestre pode iniciar'; end if;
  if v_room.phase<>'lobby' then raise exception 'Partida já iniciada'; end if;
  select min(seat) into v_seat from public.game_players where room_id=p_room and active;
  if v_seat is null then raise exception 'A sala precisa de um jogador'; end if;
  update public.game_rooms set phase='ready',current_seat=v_seat,revision=revision+1,updated_at=now()
  where id=p_room;
  insert into public.game_events(room_id,actor_id,kind) values(p_room,auth.uid(),'started');
  return true;
end $function$
;
CREATE OR REPLACE FUNCTION game_private.targets(origin integer, steps integer, kind text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION game_private.validate_card(p_room uuid, p_challenge uuid, p_correct boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_room public.game_rooms%rowtype; v_ch public.game_room_challenges%rowtype;
 v_card public.game_cards%rowtype; v_awarded boolean:=false;
begin
 if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
 if p_correct is null then raise exception 'Escolha correto ou incorreto'; end if;
 select * into v_room from public.game_rooms where id=p_room for update;
 if not found or v_room.host_id<>auth.uid() then raise exception 'Só o mestre valida'; end if;
 if v_room.phase<>'challenge' then raise exception 'Nenhum desafio em andamento'; end if;
 select * into v_ch from public.game_room_challenges
   where id=p_challenge and room_id=p_room for update;
 if not found or v_ch.turn_index<>v_room.turn_index or v_ch.verdict is not null then
   raise exception 'Esta carta já foi validada ou não corresponde ao turno'; end if;
 select * into v_card from public.game_cards where id=v_ch.card_id;
 update public.game_room_challenges set
   verdict=case when p_correct then 'correct' else 'incorrect' end,
   resolved_at=now() where id=p_challenge;
 if p_correct and v_card.category='identificacao' and v_card.symbol is not null
    and not exists(select 1 from public.game_claims cl
      where cl.room_id=p_room and cl.symbol=v_card.symbol)
 then
   insert into public.game_claims(room_id,symbol,owner_id)
     values(p_room,v_card.symbol,v_ch.player_id)
   on conflict (room_id,symbol) do nothing;
   v_awarded:=found;
 end if;
 update public.game_rooms set award_used=v_awarded,revision=revision+1,
   updated_at=now() where id=p_room;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'card_validated',jsonb_build_object(
     'challenge',p_challenge,'correct',p_correct,'awarded',v_awarded));
 return true;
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
 if not found or auth.uid() is null or r.phase<>'challenge' or auth.uid()<>c.player_id or p_choice is null or p_choice<0 or p_choice>=jsonb_array_length(c.effect_choices) then raise exception 'Escolha indisponível';end if;
 o:=c.effect_choices->p_choice;k:=o->>'deck';dest:=coalesce((o->>'node')::integer,c.node_id);
 update public.game_players set node_id=dest where room_id=p_room and user_id=c.player_id and active;
 update public.game_room_challenges set effect_choices='[]',effect_result=o->>'label',verdict=coalesce(verdict,'correct'),resolved_at=now() where id=c.id;
 update public.game_rooms set revision=revision+1,reserve_owner=case when o->>'save'='true' then c.player_id when o->>'consume'='true' then null else reserve_owner end,turn_index=turn_index+case when k is null then 0 else 1 end where id=p_room;
 if r.board_version=2 and o ? 'node' and dest in (13,22,30) and dest<>c.node_id then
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
CREATE OR REPLACE FUNCTION public.game_end_turn(p_room uuid)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select game_private.end_turn(p_room); $function$
;
CREATE OR REPLACE FUNCTION public.game_move_pawn(p_room uuid, p_node integer)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select game_private.move_pawn(p_room,p_node); $function$
;
CREATE OR REPLACE FUNCTION public.game_roll_die(p_room uuid)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select game_private.roll_die(p_room); $function$
;
CREATE OR REPLACE FUNCTION public.game_shrine_choice(p_room uuid, p_turn integer, p_option integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION public.game_validate_card(p_room uuid, p_challenge uuid, p_correct boolean)
 RETURNS boolean
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select game_private.validate_card(p_room,p_challenge,p_correct); $function$
;
create trigger roll_direction before update of phase on public.game_rooms for each row execute function game_private.roll_direction();
create trigger prepare_effect before insert or update of verdict on public.game_room_challenges for each row execute function game_private.prepare_effect();
\ir online-regional.room-contract.rascunho.sql
create temp table expected_pilot as select n,steps,kind,game_private.map_targets('10000000-0000-0000-0000-000000000002',n,steps,kind) as expected
from generate_series(0,74) n cross join (values (1,null::text),(-1,null),(2,null),(1,'identificacao'),(1,'cotidiano'),(1,'desafio')) p(steps,kind);
\ir online-regional.motor.rascunho.sql
