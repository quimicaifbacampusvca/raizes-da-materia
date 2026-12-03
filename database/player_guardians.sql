alter table public.game_players add column guardian smallint check (guardian between 1 and 4);
update public.game_players set guardian=seat;
alter table public.game_players alter column guardian set not null;
create unique index game_players_active_guardian on public.game_players(room_id,guardian) where active;
create function game_private.assign_guardian() returns trigger language plpgsql set search_path='' as $$
begin
 if new.active and (new.guardian is null or exists(select from public.game_players p where p.room_id=new.room_id and p.active and p.user_id<>new.user_id and p.guardian=new.guardian)) then
   select n into new.guardian from generate_series(1,4) n where not exists(select from public.game_players p where p.room_id=new.room_id and p.active and p.guardian=n and p.user_id<>new.user_id) order by (n=new.seat) desc,n limit 1;
 end if;
 return new;
end $$;
create trigger assign_guardian before insert or update of active on public.game_players for each row execute function game_private.assign_guardian();
create function public.game_join_with_guardian(p_code text,p_nickname text,p_guardian integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare joined jsonb; rid uuid; returning_player boolean;
begin
 if auth.uid() is null or p_guardian not between 1 and 4 then raise exception 'Personagem inválido'; end if;
 select id into rid from public.game_rooms where code=upper(trim(p_code)) for update;
 select exists(select from public.game_players where room_id=rid and user_id=auth.uid()) into returning_player;
 joined:=game_private.join_room(p_code,p_nickname);
 if not returning_player and p_guardian is not null then
  if exists(select from public.game_players where room_id=rid and active and user_id<>auth.uid() and guardian=p_guardian) then raise exception 'Esse personagem já foi escolhido. Escolha outro marcador.';end if;
  update public.game_players set guardian=p_guardian where room_id=rid and user_id=auth.uid();
 end if;
 return joined;
end $$;
revoke all on function public.game_join_with_guardian(text,text,integer) from public,anon;
grant execute on function public.game_join_with_guardian(text,text,integer) to authenticated;
