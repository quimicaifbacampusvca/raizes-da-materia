create or replace function game_private.end_turn(p_room uuid)
returns integer language plpgsql security definer set search_path=''
as $$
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
 update public.game_rooms set phase='ready',current_seat=v_next,die_roll=null,
    remaining_steps=0,award_used=false,turn_index=turn_index+1,
    revision=revision+1,updated_at=now() where id=p_room;
 insert into public.game_events(room_id,actor_id,kind,payload)
   values(p_room,auth.uid(),'turn_ended',jsonb_build_object('next_seat',v_next));
 return v_next;
end $$;

