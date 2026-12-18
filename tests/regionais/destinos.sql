-- Executar somente no ambiente de homologação após a carga regional.
-- A RPC deve obter o mapa da sala bloqueada e validar jogador/turno antes da chamada.
create or replace function game_private.regional_targets(
 p_map text, p_origin integer, p_steps integer, p_kind text default null
) returns jsonb language sql stable security invoker set search_path = '' as $$
with recursive
edges as (
 select a src,b dst from game_private.regional_paths where map_id=p_map and (p_kind is not null or p_steps>0)
 union all
 select b,a from game_private.regional_paths where map_id=p_map and (p_kind is not null or p_steps<0)
),
walk(node,depth,visited) as (
 select node_id,0,array[node_id] from game_private.regional_houses
 where map_id=p_map and node_id=p_origin and p_steps in (-1,1,2)
 and (p_kind is null or p_kind in ('identificacao','cotidiano','desafio'))
 union all
 select e.dst,w.depth+1,w.visited||e.dst
 from walk w join edges e on e.src=w.node
 where not e.dst=any(w.visited)
 and (p_kind is not null or w.depth<abs(p_steps))
),
eligible as (
 select w.node,w.depth from walk w
 join game_private.regional_houses h on h.map_id=p_map and h.node_id=w.node
 where case when p_kind is not null then w.depth>0 and h.category=p_kind
 else w.depth=abs(p_steps) or not exists(
  select 1 from edges e where e.src=w.node and not e.dst=any(w.visited)
 ) end
),
destinations as (
 select distinct node from eligible where p_kind is null or depth=(select min(depth) from eligible)
)
select coalesce(jsonb_agg(jsonb_build_object('node',node,'label','Casa '||(node+1),'deck',p_kind) order by node),'[]'::jsonb)
from destinations
$$;
revoke all on function game_private.regional_targets(text,integer,integer,text) from public,anon,authenticated;
