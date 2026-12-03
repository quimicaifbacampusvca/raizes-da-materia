alter table public.game_claims add constraint game_claims_one_owner unique(room_id,symbol);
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
 select id into drawn from public.game_cards x where category=k and (k='identificacao' or id ~ '^[CD](0[1-9]|1[0-2])$') and (k<>'identificacao' or not exists(select from public.game_claims cl where cl.room_id=p_room and cl.symbol=x.symbol)) order by random() limit 1;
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
end $$;
