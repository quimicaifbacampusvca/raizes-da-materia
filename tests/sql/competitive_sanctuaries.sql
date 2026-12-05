begin;
do $$ declare h uuid:=gen_random_uuid(); a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); j jsonb; rid uuid; c uuid; rec public.game_rooms%rowtype; dest int; choice int;
begin insert into auth.users(id) values(h),(a),(b);
perform set_config('request.jwt.claim.sub',h::text,true);j:=public.game_create_room('Teste de chegada');rid:=(j->>'id')::uuid;
perform set_config('request.jwt.claim.sub',a::text,true);perform public.game_join_room(j->>'code','Ana');
perform set_config('request.jwt.claim.sub',b::text,true);perform public.game_join_room(j->>'code','Bia');
perform set_config('request.jwt.claim.sub',h::text,true);perform public.game_start_room(rid);

insert into public.game_claims(room_id,symbol,owner_id) values(rid,'H',a),(rid,'Li',b);
foreach dest in array array[13,30,30] loop
update public.game_rooms set phase='challenge',current_seat=1 where id=rid returning * into rec;
perform set_config('request.jwt.claim.sub',a::text,true);
if not game_private.open_effect_sanctuary(rid,dest) then raise exception 'sem opções';end if;
if dest=13 then
if (select shrine_options from public.game_rooms where id=rid)<>array[1] then raise exception 'família incorreta';end if;
perform public.game_shrine_choice(rid,rec.turn_index,1);
perform public.game_shrine_choice(rid,rec.turn_index+1,1);
select id into strict c from public.game_room_challenges where room_id=rid and turn_index=rec.turn_index+2;
perform set_config('request.jwt.claim.sub',h::text,true);perform public.game_validate_card(rid,c,false);perform public.game_end_turn(rid);
else
perform public.game_shrine_choice(rid,rec.turn_index,3);
perform public.game_shrine_choice(rid,rec.turn_index+1,1);
perform set_config('request.jwt.claim.sub',b::text,true);
-- Deterministic defense for a tie followed by a winning attack.
perform setseed(.25);choice:=1+floor(random()*6)::int;
update public.game_rooms set duel_attack=case when rec.duel_defense is null then choice else 6 end where id=rid;
perform setseed(.25);perform public.game_shrine_choice(rid,rec.turn_index+2,1);
if (select owner_id from public.game_claims where room_id=rid and symbol='Li') is distinct from (case when rec.duel_defense is null then b else a end) then raise exception 'resultado incorreto';end if;
perform set_config('request.jwt.claim.sub',a::text,true);
perform public.game_shrine_choice(rid,rec.turn_index+3,1);
end if;
if (select current_seat from public.game_rooms where id=rid)<>2 or (select node_id from public.game_players where room_id=rid and user_id=a)<>0 then raise exception 'turno não concluído';end if;
end loop;
if not exists(select from public.game_claims where room_id=rid and symbol='Li' and protected_until=2) then raise exception 'sem proteção';end if;
end $$;rollback;