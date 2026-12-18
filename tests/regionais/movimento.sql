-- Chamado pelo servidor após autenticar e bloquear a sala e o jogador da vez.
-- Um movimento proibido não produz linha. A RPC deve rejeitá-lo antes do UPDATE.
create or replace function game_private.regional_step(
 p_map text, p_from integer, p_to integer, p_direction integer, p_left integer
) returns table(direction integer,remaining integer,category text,shrine_role text)
language sql stable security invoker set search_path = '' as $$
with permitted as (
 select 1 as dir from game_private.regional_paths
 where map_id=p_map and a=p_from and b=p_to and p_direction in (0,1)
 union all
 select -1 from game_private.regional_paths
 where map_id=p_map and a=p_to and b=p_from and p_direction in (0,-1)
),
arrival as (
 select dir,h.category,h.shrine_role,
 case when h.kind in ('T','S') or not exists (
   select 1 from game_private.regional_paths e where e.map_id=p_map
   and case when dir=1 then e.a else e.b end=p_to
 ) then 0 else p_left-1 end as left_after
 from permitted join game_private.regional_houses h on h.map_id=p_map and h.node_id=p_to
 where p_left>0
)
select dir,left_after,case when left_after=0 then category end,shrine_role from arrival
$$;
revoke all on function game_private.regional_step(text,integer,integer,integer,integer) from public,anon,authenticated;

-- Verificar cada sentido, a escolha livre e os fins de galho.
do $test$
declare
 m record;
 direction_test integer;
 result record;
begin
 for m in
   select map_id,a src,b dst,1 dir from game_private.regional_paths
   union all select map_id,b,a,-1 from game_private.regional_paths
 loop
  foreach direction_test in array array[-1,0,1] loop
   select * into result from game_private.regional_step(m.map_id,m.src,m.dst,direction_test,6);
   if direction_test=-m.dir then
    if found then raise exception 'Sentido proibido aceito %',m; end if;
   elsif not found or result.direction is distinct from m.dir then
    raise exception 'Sentido permitido recusado %',m;
   elsif result.remaining is distinct from (case when exists(
    select from game_private.regional_paths p where p.map_id=m.map_id
    and (case when m.dir=1 then p.a else p.b end)=m.dst
   ) then 5 else 0 end) then
    raise exception 'Saldo incorreto %',m;
   end if;
  end loop;
 end loop;
 if exists (
  select from game_private.regional_houses h cross join lateral game_private.regional_step(h.map_id,0,h.node_id,1,6)
  where h.node_id<>1
 ) then raise exception 'Salto indevido a partir da raiz'; end if;
end $test$;
