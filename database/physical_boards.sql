alter table public.game_rooms add column board_version smallint not null default 1;
alter table public.game_rooms alter column board_version set default 2;
alter table public.game_players drop constraint game_players_node_id_check, add check(node_id between 0 and 74);
alter table public.game_room_challenges drop constraint game_room_challenges_node_id_check, add check(node_id between 0 and 74);
alter table public.game_claims drop constraint game_claims_pkey, add primary key(room_id,symbol,owner_id);
create table game_private.map_houses (id integer primary key,category text);
create table game_private.map_paths (a integer references game_private.map_houses,b integer references game_private.map_houses,primary key(a,b));
insert into game_private.map_houses values (0,null),(1,'identificacao'),(2,null),(3,'cotidiano'),(4,null),(5,'desafio'),(6,null),(7,'acontecimento'),(8,null),(9,null),(10,'cotidiano'),(11,null),(12,null),(13,null),(14,null),(15,'desafio'),(16,null),(17,null),(18,null),(19,'identificacao'),(20,null),(21,null),(22,null),(23,null),(24,null),(25,'acontecimento'),(26,null),(27,null),(28,'desafio'),(29,null),(30,null),(31,null),(32,'cotidiano'),(33,null),(34,'acontecimento'),(35,null),(36,null),(37,null),(38,'desafio'),(39,null),(40,null),(41,null),(42,null),(43,'cotidiano'),(44,null),(45,null),(46,'desafio'),(47,null),(48,null),(49,null),(50,'desafio'),(51,null),(52,null),(53,null),(54,null),(55,'cotidiano'),(56,null),(57,null),(58,'acontecimento'),(59,null),(60,'desafio'),(61,null),(62,null),(63,null),(64,null),(65,'cotidiano'),(66,null),(67,null),(68,null),(69,'desafio'),(70,null),(71,null),(72,'identificacao'),(73,null),(74,null);
insert into game_private.map_paths values (0, 1),(1, 2),(2, 3),(3, 4),(4, 5),(5, 6),(6, 7),(7, 8),(8, 9),(9, 10),(10, 11),(11, 12),(12, 13),(7, 14),(14, 15),(15, 16),(16, 17),(17, 18),(18, 19),(19, 20),(20, 21),(21, 22),(7, 23),(23, 24),(24, 25),(25, 26),(26, 27),(27, 28),(28, 29),(29, 30),(0, 31),(31, 32),(32, 33),(33, 34),(34, 35),(35, 36),(36, 37),(37, 38),(38, 39),(39, 40),(40, 41),(41, 1),(0, 42),(42, 43),(43, 44),(44, 45),(45, 46),(46, 47),(47, 48),(48, 49),(49, 50),(50, 51),(51, 1),(5, 52),(52, 53),(53, 54),(54, 55),(55, 56),(56, 57),(57, 58),(58, 59),(59, 60),(60, 61),(61, 62),(62, 6),(5, 63),(63, 64),(64, 65),(65, 66),(66, 67),(67, 68),(68, 69),(69, 70),(70, 71),(71, 72),(72, 73),(73, 74),(74, 6),(53, 6),(64, 6);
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
   if v_category is null then perform game_private.end_turn(p_room); return 0; end if;
   select id into v_card
     from public.game_cards c
     where c.category=v_category and (v_category='identificacao' or c.id ~ '^[CDA](0[1-9]|1[0-2])$')
       and (v_category<>'identificacao' or not exists(
         select 1 from public.game_claims cl where cl.room_id=p_room and cl.symbol=c.symbol and cl.owner_id=v_player.user_id
       ))
     order by md5(c.id||':'||p_room::text||':'||v_room.revision::text)
     limit 1;
   if v_card is null then
     select id into v_card from public.game_cards c where c.category=v_category and (v_category='identificacao' or c.id ~ '^[CDA](0[1-9]|1[0-2])$')
       order by md5(c.id||':'||p_room::text||':'||v_room.revision::text) limit 1;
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

create function game_private.map_targets(r uuid,origin integer,steps integer,kind text default null) returns jsonb language plpgsql stable set search_path='' as $$
declare front integer[]:=array[origin];seen integer[]:=front; next_nodes integer[]; hits integer[];
begin
 if (select board_version from public.game_rooms where id=r)=1 then return game_private.targets(origin,steps,kind);end if;
 for depth in 1..75 loop
 select array_agg(distinct dest order by dest) into next_nodes from (select case when steps>0 then b else a end dest from game_private.map_paths where case when steps>0 then a else b end=any(front)) q where not(dest=any(seen));
 exit when next_nodes is null;
 front:=next_nodes;seen:=seen||front;
 select array_agg(id order by id) into hits from game_private.map_houses where id=any(front) and ((kind is null and depth=abs(steps)) or category=kind);
 exit when hits is not null;
 end loop;
 return (select jsonb_agg(jsonb_build_object('node',n,'label','Casa '||(n+1),'deck',case when hits is not null then kind end) order by n) from unnest(coalesce(hits,front)) n);
end $$;
create or replace function game_private.prepare_effect() returns trigger language plpgsql set search_path='' as $$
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
end $$;
create or replace function public.game_choose_effect(p_room uuid,p_challenge uuid,p_choice integer) returns void language plpgsql security definer set search_path='' as $$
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
 select id into drawn from public.game_cards x where category=k and (k='identificacao' or id ~ '^[CD](0[1-9]|1[0-2])$') and (k<>'identificacao' or not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=x.symbol and cl.owner_id=c.player_id)) order by random() limit 1;
 if drawn is not null then insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id,effect_result) values(p_room,r.turn_index+1,drawn,c.player_id,dest,'Encontro da carta anterior');
 else update public.game_rooms set turn_index=r.turn_index where id=p_room;end if;
 end if;
end $$;
create or replace function game_private.validate_card(
 p_room uuid,p_challenge uuid,p_correct boolean
) returns boolean language plpgsql security definer set search_path=''
as $$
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
      where cl.room_id=p_room and cl.symbol=v_card.symbol and cl.owner_id=v_ch.player_id)
 then
   insert into public.game_claims(room_id,symbol,owner_id)
     values(p_room,v_card.symbol,v_ch.player_id)
   on conflict (room_id,symbol,owner_id) do nothing;
   v_awarded:=found;
 end if;
 update public.game_rooms set award_used=v_awarded,revision=revision+1,
   updated_at=now() where id=p_room;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'card_validated',jsonb_build_object(
     'challenge',p_challenge,'correct',p_correct,'awarded',v_awarded));
 return true;
end $$;
