\set ON_ERROR_STOP on
\ir ../../../database/player_guardians.sql
\ir online-regional.guardians.rascunho.sql
insert into auth.users values ('00000000-0000-0000-0000-000000000004'),('00000000-0000-0000-0000-000000000005'),('00000000-0000-0000-0000-000000000006');
update game_private.expedition_maps set online_ready=true where map_id<>'yggdrasil';
insert into public.game_rooms(code,name,host_id,map_id,map_revision,board_version)
select upper(lpad(to_hex((100+row_number() over(order by map_id,map_revision))::integer),10,'A')),map_id,
 '00000000-0000-0000-0000-000000000001',map_id,map_revision,board_version from game_private.expedition_maps;
update game_private.expedition_maps set online_ready=false where map_id<>'yggdrasil';
-- Snapshot of test room identifiers available only to this test runner.
create temp table guardian_cases as select id,code,map_id,map_revision,board_version from public.game_rooms where code ~ '^A+[0-9A-F]+$';
grant select on guardian_cases to authenticated;
set role authenticated;
do $$
declare
 c record; p jsonb; j jsonb; rejected boolean;
 a constant uuid:='00000000-0000-0000-0000-000000000002';
 b constant uuid:='00000000-0000-0000-0000-000000000003';
 host constant uuid:='00000000-0000-0000-0000-000000000001';
begin
 for c in select * from guardian_cases loop
  perform set_config('request.jwt.claim.sub',a::text,false);
  p:=public.game_room_guardian_preview(c.code);
  if p->>'map_id'<>c.map_id or (p->>'map_revision')::int<>c.map_revision or (p->>'board_version')::int<>c.board_version or p->'occupied_guardians'<>'[]'::jsonb or not (p->>'can_join')::bool or p->>'own_guardian' is not null then raise exception 'Preview incorreto %: %',c,p;end if;
  rejected:=false;
  begin perform public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision+1,2);exception when sqlstate '22023' then rejected:=true;end;
  if not rejected then raise exception 'Revisão incorreta aceita';end if;
  rejected:=false;
  begin perform public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision,null);exception when sqlstate '22023' then rejected:=true;end;
  if not rejected then raise exception 'Entrada sem escolha aceita';end if;
  if c.map_id<>'yggdrasil' then
    rejected:=false;
    begin perform public.game_join_room(c.code,'Jogador A');exception when others then if sqlerrm not like 'Atualize o jogo%' then raise;end if;rejected:=true;end;
    if not rejected then raise exception 'RPC antigo aceitou região';end if;
    rejected:=false;
    begin perform public.game_join_with_guardian(c.code,'Jogador A',2);exception when others then if sqlerrm not like 'Atualize o jogo%' then raise;end if;rejected:=true;end;
    if not rejected then raise exception 'RPC antigo de guardiões aceitou região';end if;
  end if;
  j:=public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision,2);
  if (j->>'guardian')::int<>2 or j->>'map_id'<>c.map_id then raise exception 'Entrada incorreta';end if;
  perform set_config('request.jwt.claim.sub',b::text,false);
  p:=public.game_room_guardian_preview(c.code);
  if p->'occupied_guardians'<>'[2]'::jsonb then raise exception 'Vaga incorreta: %',p;end if;
  rejected:=false;
  begin perform public.game_join_with_map_guardian(c.code,'Jogador B',c.map_id,c.map_revision,2);exception when unique_violation then rejected:=true;end;
  if not rejected then raise exception 'Guardião duplicado aceito';end if;
  j:=public.game_join_with_map_guardian(c.code,'Jogador B',c.map_id,c.map_revision,4);
  if (j->>'guardian')::int<>4 then raise exception 'Guardião não escolhido';end if;
  perform set_config('request.jwt.claim.sub',a::text,false);
  p:=public.game_room_guardian_preview(c.code);
  if p->'occupied_guardians'<>'[4]'::jsonb or (p->>'own_guardian')::int<>2 or not (p->>'own_active')::bool then raise exception 'Preview de retorno incorreto';end if;
  j:=public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision,3);
  if (j->>'guardian')::int<>2 then raise exception 'Reconexão alterou o personagem';end if;
  perform set_config('request.jwt.claim.sub',host::text,false);
  p:=public.game_room_guardian_preview(c.code);
  j:=public.game_join_with_map_guardian(c.code,'Mestre',c.map_id,c.map_revision,null);
  if not (p->>'is_host')::bool or j->>'kind'<>'host' then raise exception 'Mestre não recuperou sala';end if;
 end loop;
 raise notice 'PASS: identidade, vagas, colisão, reserva, host, RPC legado nos sete contratos de mapa';
end $$;
reset role;
-- Todos os mapas: desativação preserva slot; se ocupado, exige outro.
update public.game_players set active=false where user_id='00000000-0000-0000-0000-000000000002' and room_id in(select id from guardian_cases);
set role authenticated;
do $$ declare c record;j jsonb; p jsonb; begin
 perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
 for c in select * from guardian_cases loop
  p:=public.game_room_guardian_preview(c.code);
  if (p->>'own_guardian')::int<>2 or (p->>'own_active')::bool then raise exception 'Prévia inativa incorreta';end if;
  j:=public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision,null);
  if (j->>'guardian')::int<>2 then raise exception 'Retorno livre não preservou guardião';end if;
 end loop;
end $$;
reset role;
update public.game_players set active=false where user_id='00000000-0000-0000-0000-000000000002' and room_id in(select id from guardian_cases);
set role authenticated;
do $$ declare c record;j jsonb;p jsonb;rejected boolean; begin
 for c in select * from guardian_cases loop
  perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
  j:=public.game_join_with_map_guardian(c.code,'Jogador C',c.map_id,c.map_revision,2);
  if (j->>'guardian')::int<>2 then raise exception 'Escolha livre recusada';end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
  p:=public.game_room_guardian_preview(c.code);
  if p->'occupied_guardians'<>'[2,4]'::jsonb then raise exception 'Vagas incorretas';end if;
  rejected:=false;
  begin perform public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision,null);exception when sqlstate '22023' then rejected:=true;end;
  if not rejected then raise exception 'Troca automática indevida';end if;
  j:=public.game_join_with_map_guardian(c.code,'Jogador A',c.map_id,c.map_revision,3);
  if (j->>'guardian')::int<>3 then raise exception 'Alternativa explícita não respeitada';end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000005',false);
  perform public.game_join_with_map_guardian(c.code,'Jogador D',c.map_id,c.map_revision,1);
  perform set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000006',false);
  p:=public.game_room_guardian_preview(c.code);
  if (p->>'can_join')::bool or p->'occupied_guardians'<>'[1,2,3,4]'::jsonb then raise exception 'Sala cheia incorreta';end if;
 end loop;
 raise notice 'PASS: retorno inativo livre/tomado, escolha explícita, sala cheia';
end $$;
reset role;
do $$ begin
 if has_function_privilege('anon','public.game_room_guardian_preview(text)','EXECUTE') or has_function_privilege('anon','public.game_join_with_map_guardian(text,text,text,integer,integer)','EXECUTE') then raise exception 'Acesso anônimo indevido';end if;
 if exists(select from public.game_players p join guardian_cases c on c.id=p.room_id where p.active and p.node_id<>game_private.room_start_node(c.id)) then raise exception 'Casa inicial incorreta';end if;
 if exists(select from public.game_players p join guardian_cases c on c.id=p.room_id where p.active group by p.room_id,p.guardian having count(*)>1) then raise exception 'Guardião duplicado';end if;
 if exists(select from guardian_cases c where (select count(*) from public.game_players p where p.room_id=c.id and p.active)<>4) then raise exception 'Quantidade incorreta';end if;
 raise notice 'PASS: autorização, início físico, integridade e rollback de colisão';
end $$;
-- Sala exclusiva para duas transações realmente concorrentes no workflow.
update game_private.expedition_maps set online_ready=true where map_id='samauma';
insert into public.game_rooms(code,name,host_id,map_id,map_revision,board_version)
values('ABCDEF9876','Concorrência','00000000-0000-0000-0000-000000000001','samauma',1,2);
update game_private.expedition_maps set online_ready=false where map_id='samauma';
