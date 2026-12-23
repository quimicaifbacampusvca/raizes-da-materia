-- Executar após fixture-motor-regional.sql, no mesmo psql.
\set ON_ERROR_STOP on
create temp table regional_rooms as select map_id,gen_random_uuid() as id from game_private.expedition_maps where map_id<>'yggdrasil';
update game_private.expedition_maps set online_ready=true where map_id<>'yggdrasil'; -- somente fixture
insert into public.game_rooms(id,code,name,host_id,map_id,map_revision,board_version,phase,current_seat)
select id,'R'||left(replace(id::text,'-',''),9),map_id,'00000000-0000-0000-0000-000000000001',map_id,1,2,'ready',1 from regional_rooms;
update game_private.expedition_maps set online_ready=false where map_id<>'yggdrasil';
insert into public.game_players(room_id,user_id,seat,nickname) select id,'00000000-0000-0000-0000-000000000002',1,'Jogador' from regional_rooms;
insert into public.game_players(room_id,user_id,seat,nickname) select id,'00000000-0000-0000-0000-000000000003',2,'Defensor' from regional_rooms;
insert into public.game_claims(room_id,symbol,owner_id) select id,'H','00000000-0000-0000-0000-000000000002' from regional_rooms;
insert into public.game_claims(room_id,symbol,owner_id) select id,'Li','00000000-0000-0000-0000-000000000003' from regional_rooms;
create temp table expected_regional(map_id text,node int,steps int,kind text,expected int[]);
\ir expected-regional.generated.sql
do $$ declare mismatch record; begin
 select * into mismatch from expected_pilot e where game_private.map_targets('10000000-0000-0000-0000-000000000002',n,steps,kind) is distinct from expected limit 1;
 if found then raise exception 'Regressão Yggdrasil: %',row_to_json(mismatch);end if;
 select e.*,a.actual into mismatch from expected_regional e join regional_rooms r using(map_id)
 cross join lateral (select coalesce(array_agg((x->>'node')::int order by (x->>'node')::int),array[]::int[]) as actual
 from jsonb_array_elements(game_private.map_targets(r.id,e.node,e.steps,e.kind)) x) a
 where a.actual is distinct from e.expected limit 1;
 if found then raise exception 'Divergência motor local: %',row_to_json(mismatch);end if;
 raise notice 'PASS: 450 efeitos Yggdrasil + 1860 efeitos regionais';
end $$;
-- Exercita as RPCs reais com dois jogadores, em todas as 15 casas de santuário,
-- por dado e por efeito A02, incluindo escolha da etapa e retorno à raiz.
do $$
declare h record; r public.game_rooms%rowtype; prev int; ch uuid; opt int; i int; actor constant uuid:='00000000-0000-0000-0000-000000000002'; defender constant uuid:='00000000-0000-0000-0000-000000000003'; host constant uuid:='00000000-0000-0000-0000-000000000001';
begin
 for h in select rr.id,house.map_id,house.map_revision,house.node_id,house.shrine_role from regional_rooms rr join game_private.expedition_houses house using(map_id) where house.shrine_role is not null order by house.map_id,house.shrine_role loop
   select a into strict prev from game_private.expedition_paths where map_id=h.map_id and map_revision=h.map_revision and b=h.node_id;
   for i in 1..2 loop
     delete from public.game_room_challenges where room_id=h.id;
     delete from public.game_claims where room_id=h.id;
     insert into public.game_claims(room_id,symbol,owner_id) values(h.id,'H',actor),(h.id,'Li',defender);
     update public.game_players set node_id=prev where room_id=h.id and user_id=actor;
     update public.game_rooms set phase='moving',current_seat=1,travel_dir=1,remaining_steps=4,turn_index=100,
       shrine_stage=null,sanctuary=null,shrine_options=null,shrine_choosing=false,shrine_attempts=0,game_round=1,reserve_owner=null where id=h.id;
     -- A transição ready -> moving roda o dado direcional; fixar a direção depois do gatilho na fixture.
     update public.game_rooms set travel_dir=1 where id=h.id;
     perform set_config('request.jwt.claim.sub',actor::text,true);
     if i=1 then
       if public.game_move_pawn(h.id,h.node_id)<>0 then raise exception 'Santuário não interrompe dado'; end if;
     else
       update public.game_rooms set phase='challenge',remaining_steps=0 where id=h.id;
       insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id) values(h.id,100,'A02',actor,prev) returning id into ch;
       select (n-1)::int into strict opt from public.game_room_challenges c cross join lateral jsonb_array_elements(c.effect_choices) with ordinality q(v,n) where c.id=ch and (v->>'node')::int=h.node_id;
       perform public.game_choose_effect(h.id,ch,opt);
     end if;
     select * into strict r from public.game_rooms where id=h.id;
     if r.sanctuary is distinct from h.node_id or not r.shrine_choosing or r.phase<>'challenge'
       or (select p.node_id from public.game_players p where p.room_id=h.id and p.user_id=actor)<>h.node_id
       or r.shrine_stage is distinct from (case h.shrine_role when 'knowledge' then 'family' when 'transformation' then 'target' end)
       then raise exception 'Santuário incorreto: %, modo %',row_to_json(h),i;end if;
     if h.shrine_role='origin' then
       if not 2=any(r.shrine_options) then raise exception 'Origem não oferece família livre';end if;
       perform public.game_shrine_choice(h.id,r.turn_index,2);
       select * into strict r from public.game_rooms where id=h.id;
       if r.shrine_attempts<>1 or cardinality(r.shrine_options)<>1 then raise exception 'Origem não prepara segunda tentativa'; end if;
       select id into strict ch from public.game_room_challenges where room_id=h.id and turn_index=r.turn_index;
       perform set_config('request.jwt.claim.sub',host::text,true);
       perform public.game_validate_card(h.id,ch,false);
       perform public.game_end_turn(h.id);
       perform set_config('request.jwt.claim.sub',actor::text,true);
       select * into strict r from public.game_rooms where id=h.id;
       perform public.game_shrine_choice(h.id,r.turn_index,r.shrine_options[1]);
       select * into strict r from public.game_rooms where id=h.id;
       select id into strict ch from public.game_room_challenges where room_id=h.id and turn_index=r.turn_index;
       perform set_config('request.jwt.claim.sub',host::text,true);
       perform public.game_validate_card(h.id,ch,false);
       perform public.game_end_turn(h.id);
     elsif h.shrine_role='knowledge' then
       if r.shrine_options<>array[1] then raise exception 'Conhecimento não restringe à família dominada'; end if;
       perform public.game_shrine_choice(h.id,r.turn_index,1);
       select * into strict r from public.game_rooms where id=h.id;
       if r.shrine_stage<>'hidden' or r.shrine_options<>array[1,2,3] then raise exception 'Conhecimento não oferece três cartas ocultas';end if;
       perform public.game_shrine_choice(h.id,r.turn_index,2);
       select * into strict r from public.game_rooms where id=h.id;
       select id into strict ch from public.game_room_challenges where room_id=h.id and turn_index=r.turn_index;
       perform set_config('request.jwt.claim.sub',host::text,true);
       perform public.game_validate_card(h.id,ch,false);
       perform public.game_end_turn(h.id);
     else
       if r.shrine_options<>array[3] then raise exception 'Transformação não restringe a domínio adversário da família'; end if;
       perform public.game_shrine_choice(h.id,r.turn_index,3);
       select * into strict r from public.game_rooms where id=h.id;
       perform public.game_shrine_choice(h.id,r.turn_index,1);
       select * into strict r from public.game_rooms where id=h.id;
       perform set_config('request.jwt.claim.sub',defender::text,true);
       perform public.game_shrine_choice(h.id,r.turn_index,1);
       select * into strict r from public.game_rooms where id=h.id;
       if r.shrine_stage<>'result' or r.duel_defense is null then raise exception 'Duelo não foi resolvido';end if;
       perform set_config('request.jwt.claim.sub',actor::text,true);
       perform public.game_shrine_choice(h.id,r.turn_index,1);
     end if;
     if (select p.node_id from public.game_players p where p.room_id=h.id and p.user_id=actor)<>0
       or (select phase from public.game_rooms where id=h.id)<>'ready'
       then raise exception 'Retorno/turno após santuário incorreto: %, modo %',row_to_json(h),i;end if;
   end loop;
 end loop;
 raise notice 'PASS: 30 chegadas reais e sequências de santuário (15 dado + 15 carta)';
end $$;
-- IDs da Yggdrasil que existem numericamente, mas não têm a mesma função.
do $$ declare rid uuid; prev int; dst int; role_name text; begin
 select id into strict rid from regional_rooms where map_id='samauma';
 if game_private.room_shrine_role(rid,13) is not null or game_private.room_shrine_role(rid,22) is not null or game_private.room_shrine_role(rid,30) is not null then raise exception 'ID piloto vazou';end if;
 begin
 update public.game_players set node_id=74 where room_id=rid;
 raise exception 'Casa inexistente aceita';
 exception when others then if sqlerrm<>'Casa indisponível no mapa da sala' then raise;end if;end;
 begin
 insert into public.game_room_challenges(room_id,turn_index,card_id,player_id,node_id) values(rid,900,'A02','00000000-0000-0000-0000-000000000002',74);
 raise exception 'Desafio em casa inexistente aceito';
 exception when others then if sqlerrm<>'Casa indisponível no mapa da sala' then raise;end if;end;
 -- Todas as pontas secundárias da Samaúma: chegada com movimentos sobrando,
 -- e dado posterior (fase ready -> moving) obrigatoriamente volta.
 for dst in select h.node_id from game_private.expedition_houses h where h.map_id='samauma' and h.kind not in ('T','S') and not game_private.room_has_exit(rid,h.node_id,1) loop
 select a into strict prev from game_private.expedition_paths where map_id='samauma' and b=dst;
 delete from public.game_room_challenges where room_id=rid;
 update public.game_players set node_id=prev where room_id=rid and seat=1;
 update public.game_rooms set current_seat=1,phase='moving',travel_dir=1,remaining_steps=4,turn_index=200 where id=rid;
 update public.game_rooms set travel_dir=1 where id=rid;
 perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
 if public.game_move_pawn(rid,dst)<>0 then raise exception 'Galho terminal não interrompeu';end if;
 update public.game_rooms set phase='ready',current_seat=1 where id=rid;
 perform public.game_roll_die(rid);
 if (select travel_dir from public.game_rooms where id=rid)<>-1 then raise exception 'Galho terminal não forçou retorno';end if;
 end loop;
 -- Caminho válido no piloto, inexistente na Samaúma; e direção contrária.
 delete from public.game_room_challenges where room_id=rid;
 update public.game_players set node_id=0 where room_id=rid and seat=1;
 update public.game_rooms set phase='ready',current_seat=1 where id=rid;
 perform public.game_roll_die(rid);
 if (select travel_dir from public.game_rooms where id=rid)<>1 then raise exception 'Raiz não forçou avanço';end if;
 begin perform public.game_move_pawn(rid,31);raise exception 'Caminho de outro mapa aceito';
 exception when others then if sqlerrm<>'Esse galho não está conectado à casa atual' then raise;end if;end;
 update public.game_players set node_id=1 where room_id=rid and seat=1;
 begin perform public.game_move_pawn(rid,0);raise exception 'Sentido contrário aceito';
 exception when others then if sqlerrm<>'Siga o sentido do dado' then raise;end if;end;
 perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
 begin perform public.game_move_pawn(rid,2);raise exception 'Movimento de outro jogador aceito';
 exception when others then if sqlerrm<>'Não é o seu turno' then raise;end if;end;
 raise notice 'PASS: isolamento dos mapas, casas inválidas, pontas, direção e autorização';
end $$;
