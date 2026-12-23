-- Executar somente sobre fixture descartável após aplicar o contrato candidato.
begin;
create function pg_temp.check_that(ok boolean,description text) returns void language plpgsql as $$
begin
 if ok is distinct from true then raise exception 'FALHA: %',description; end if;
 raise notice 'OK: %',description;
end $$;
select pg_temp.check_that((select count(*)=7 from game_private.expedition_maps),'sete identidades catalogadas: 2 pilotos + 5 regionais');
select pg_temp.check_that((select count(*)=1 from game_private.expedition_maps where online_ready),'somente piloto V2 habilitado');
select pg_temp.check_that((select count(*)=310 from game_private.expedition_houses where map_id<>'yggdrasil'),'310 casas regionais');
select pg_temp.check_that((select count(*)=317 from game_private.expedition_paths where map_id<>'yggdrasil'),'317 arestas regionais');
select pg_temp.check_that((select count(*)=19 from game_private.expedition_houses where map_id<>'yggdrasil' and category='identificacao'),'19 lupas');
select pg_temp.check_that((select count(*)=15 from game_private.expedition_houses where map_id<>'yggdrasil' and shrine_role is not null),'15 santuários');
select pg_temp.check_that((select count(*)=5 from (select map_id from game_private.expedition_houses where map_id<>'yggdrasil' group by map_id having count(*)=62 and count(*) filter(where kind='S')=1 and count(*) filter(where shrine_role is not null)=3) m),'casas e santuários por mapa');
select pg_temp.check_that(not exists(
 (select id,category from game_private.map_houses except select node_id,category from game_private.expedition_houses where map_id='yggdrasil' and map_revision=2)
 union all
 (select node_id,category from game_private.expedition_houses where map_id='yggdrasil' and map_revision=2 except select id,category from game_private.map_houses)
),'grafo piloto: categorias idênticas');
select pg_temp.check_that(not exists(
 (select a,b from game_private.map_paths except select a,b from game_private.expedition_paths where map_id='yggdrasil' and map_revision=2)
 union all
 (select a,b from game_private.expedition_paths where map_id='yggdrasil' and map_revision=2 except select a,b from game_private.map_paths)
),'grafo piloto: arestas idênticas');
select pg_temp.check_that((select count(*)=3 from game_private.expedition_houses where map_id='yggdrasil' and ((node_id=13 and shrine_role='knowledge') or (node_id=22 and shrine_role='origin') or (node_id=30 and shrine_role='transformation'))),'papéis do piloto preservados');
select pg_temp.check_that((select kind='I' and category='identificacao' from game_private.expedition_houses where map_id='samauma' and map_revision=1 and node_id=56),'SMA-57 lupa roxa é identificação');
with recursive reachable(map_id,map_revision,node_id) as (
 select map_id,map_revision,start_node from game_private.expedition_maps where board_version=2
 union
 select e.map_id,e.map_revision,e.b from reachable r join game_private.expedition_paths e
 on (e.map_id,e.map_revision,e.a)=(r.map_id,r.map_revision,r.node_id)
)
select pg_temp.check_that(not exists(select 1 from game_private.expedition_houses h where not exists(select 1 from reachable r where (r.map_id,r.map_revision,r.node_id)=(h.map_id,h.map_revision,h.node_id))),'todas as casas alcançáveis por mapa');
select pg_temp.check_that((select count(*)=2 from public.game_rooms where map_id='yggdrasil' and map_revision=board_version and ((revision=17 and phase='ready' and board_version=1) or (revision=3 and phase='lobby' and board_version=2))),'backfill preserva salas, fase e revisão de turno');
select pg_temp.check_that(not has_table_privilege('authenticated','game_private.expedition_maps','SELECT') and not has_table_privilege('anon','game_private.expedition_houses','SELECT') and not has_table_privilege('authenticated','game_private.expedition_paths','INSERT'),'sem acesso direto ao grafo');
select pg_temp.check_that(not has_table_privilege('authenticated','public.game_rooms','UPDATE') and not has_function_privilege('anon','public.game_create_room_for_map(text,text,integer)','EXECUTE'),'sem escrita direta em sala ou criação anon');
do $$ begin
 begin
  update public.game_rooms set map_revision=1 where id='10000000-0000-0000-0000-000000000002';
  raise exception 'Mudança de identidade aceita';
 exception when sqlstate '22023' then raise notice 'OK: revisão da sala imutável'; end;
 begin
  insert into public.game_rooms(code,name,host_id,map_id,map_revision,board_version)
   values('TESTEREG01','Mapa bloqueado','00000000-0000-0000-0000-000000000001','samauma',1,2);
  raise exception 'Criação regional direta aceita';
 exception when sqlstate '22023' then raise notice 'OK: inserção regional direta bloqueada'; end;
end $$;

set local role authenticated;
do $$ begin
 begin
  perform public.game_create_room_for_map('Sem autenticação','yggdrasil',2);
  raise exception 'Criação sem usuário aceita';
 exception when sqlstate '28000' then raise notice 'OK: exige auth.uid()'; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
declare
 result jsonb;
 room uuid;
 m text;
begin
 result:=public.game_create_room('Cliente antigo');
 room:=(result->>'id')::uuid;
 if not exists(select 1 from public.game_rooms where id=room and map_id='yggdrasil' and map_revision=2 and board_version=2)
 then raise exception 'Criação antiga incompatível'; end if;
 if result ? 'map_id' then raise exception 'Retorno legado foi alterado'; end if;
 raise notice 'OK: cliente antigo cria sala no piloto';
 result:=public.game_create_room_for_map('Cliente novo','yggdrasil',2);
 room:=(result->>'id')::uuid;
 if result->>'map_id'<>'yggdrasil' or (result->>'map_revision')::int<>2
 or not exists(select 1 from public.game_rooms where id=room and map_id='yggdrasil' and map_revision=2)
 then raise exception 'RPC de mapa inválida'; end if;
 raise notice 'OK: RPC explícita persiste a identidade e devolve a revisão';
 perform set_config('test.room_code',result->>'code',true);
 foreach m in array array['samauma','umbuzeiro','pequizeiro','jequitiba','erva-mate','nao-existe','yggdrasil'] loop
  begin
   perform public.game_create_room_for_map('Mapa indisponível',m,1);
   raise exception 'Mapa indisponível aceito: %',m;
  exception when sqlstate '22023' then raise notice 'OK: bloqueado % revisão 1',m; end;
 end loop;
 begin
  perform public.game_create_room_for_map('Revisão ausente','yggdrasil',99);
  raise exception 'Revisão desconhecida aceita';
 exception when sqlstate '22023' then raise notice 'OK: revisão desconhecida bloqueada'; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$
declare result jsonb; room uuid;
begin
 if exists(select 1 from public.game_rooms where code=current_setting('test.room_code')) then
  raise exception 'Sala visível antes do ingresso'; end if;
 result:=public.game_join_room(current_setting('test.room_code'),'Jogador');
 room:=(result->>'id')::uuid;
 if not exists(select 1 from public.game_rooms where id=room and map_id='yggdrasil' and map_revision=2)
 then raise exception 'Membro não acessou a identidade da sala'; end if;
 raise notice 'OK: convite legado e leitura da identidade pelo membro';
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true);
do $$ begin
 if exists(select 1 from public.game_rooms where code=current_setting('test.room_code')) then
  raise exception 'Terceiro não membro leu a sala'; end if;
 raise notice 'OK: RLS impede leitura de sala por terceiro';
end $$;
reset role;
rollback;
