-- PR65 etapa 4: candidato após contrato, motor e database/player_guardians.sql.
-- Não habilita catálogo nem altera dados existentes. Executar somente na homologação.
begin;

create function game_private.room_guardian_preview(p_code text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  v_room public.game_rooms%rowtype;
  v_self public.game_players%rowtype;
  v_actor uuid:=auth.uid();
  v_exists boolean;
  v_occupied integer[];
  v_host boolean;
begin
  if v_actor is null then raise exception 'Autenticação necessária' using errcode='28000'; end if;
  if upper(trim(coalesce(p_code,''))) !~ '^[0-9A-F]{8,12}$' then raise exception 'Código inválido' using errcode='22023'; end if;
  select * into v_room from public.game_rooms where code=upper(trim(p_code));
  if not found then raise exception 'Sala não encontrada' using errcode='22023'; end if;
  v_host:=v_room.host_id=v_actor;
  select * into v_self from public.game_players where room_id=v_room.id and user_id=v_actor;
  v_exists:=found;
  select coalesce(array_agg(guardian::integer order by guardian),array[]::integer[]) into v_occupied
    from public.game_players where room_id=v_room.id and active and user_id<>v_actor;
  return jsonb_build_object('code',v_room.code,'map_id',v_room.map_id,'map_revision',v_room.map_revision,
   'board_version',v_room.board_version,'phase',v_room.phase,'is_host',v_host,
   'occupied_guardians',v_occupied,'own_guardian',v_self.guardian,'own_active',coalesce(v_self.active,false),
   'can_join',v_host or (v_room.phase<>'finished' and
      (coalesce(v_self.active,false) or ((v_exists or v_room.phase='lobby') and cardinality(v_occupied)<4))));
end $$;

-- O caminho legado continua funcionando exclusivamente para Yggdrasil (inclusive V1).
CREATE OR REPLACE FUNCTION game_private.join_room(p_code text, p_nickname text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_room public.game_rooms%rowtype;
  v_existing public.game_players%rowtype;
  v_has_existing boolean:=false;
  v_seat smallint;
  v_nickname text := left(trim(coalesce(p_nickname,'')),32);
begin
  if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
  if char_length(v_nickname) < 2 then raise exception 'Apelido deve ter ao menos dois caracteres'; end if;
  select * into v_room from public.game_rooms where code=upper(trim(coalesce(p_code,''))) for update;
  if not found then raise exception 'Sala não encontrada'; end if;
  if v_room.map_id<>'yggdrasil' then raise exception 'Atualize o jogo para entrar nesta expedição'; end if;
  if v_room.host_id=auth.uid() then raise exception 'Mestre não entra como jogador'; end if;
  if v_room.phase='finished' then raise exception 'Esta sala foi encerrada'; end if;
  select * into v_existing from public.game_players where room_id=v_room.id and user_id=auth.uid();
  v_has_existing:=found;
  if v_has_existing and v_existing.active then
    return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_existing.seat);
  end if;
  if not v_has_existing and v_room.phase<>'lobby' then raise exception 'Partida já iniciada'; end if;
  -- Preferir o assento anterior durante reconexão; nunca ocupar assento ativo.
  if v_has_existing and not exists(select 1 from public.game_players p
    where p.room_id=v_room.id and p.seat=v_existing.seat and p.active) then
    v_seat:=v_existing.seat;
  else
    select s::smallint into v_seat from generate_series(1,4) s
      where not exists(select 1 from public.game_players p where p.room_id=v_room.id and p.seat=s and p.active)
      order by s limit 1;
  end if;
  if v_seat is null then raise exception 'Sala completa'; end if;
  if v_has_existing then
    update public.game_players set active=true,seat=v_seat,nickname=v_nickname
      where id=v_existing.id;
  else
    insert into public.game_players(room_id,user_id,seat,nickname,node_id)
      values(v_room.id,auth.uid(),v_seat,v_nickname,game_private.room_start_node(v_room.id));
  end if;
  insert into public.game_events(room_id,actor_id,kind,payload)
    values(v_room.id,auth.uid(),'player_joined',jsonb_build_object('seat',v_seat));
  return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_seat);
end $function$
;

CREATE FUNCTION game_private.join_room_with_map_guardian(p_code text,p_nickname text,p_map_id text,p_map_revision integer,p_guardian integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_room public.game_rooms%rowtype;
  v_existing public.game_players%rowtype;
  v_has_existing boolean:=false;
  v_seat smallint;
  v_guardian smallint;
  v_nickname text := left(trim(coalesce(p_nickname,'')),32);
begin
  if auth.uid() is null then raise exception 'Autenticação necessária'; end if;
  if char_length(v_nickname) < 2 then raise exception 'Apelido deve ter ao menos dois caracteres'; end if;
  select * into v_room from public.game_rooms where code=upper(trim(coalesce(p_code,''))) for update;
  if not found then raise exception 'Sala não encontrada'; end if;
  if (v_room.map_id,v_room.map_revision) is distinct from (p_map_id,p_map_revision) then
    raise exception 'O mapa ou revisão do convite não confere' using errcode='22023';
  end if;
  if v_room.host_id=auth.uid() then
    return jsonb_build_object('id',v_room.id,'code',v_room.code,'kind','host','map_id',v_room.map_id,'map_revision',v_room.map_revision,'board_version',v_room.board_version);
  end if;
  if p_guardian is not null and p_guardian not between 1 and 4 then raise exception 'Personagem inválido' using errcode='22023'; end if;
  if v_room.phase='finished' then raise exception 'Esta sala foi encerrada'; end if;
  select * into v_existing from public.game_players where room_id=v_room.id and user_id=auth.uid();
  v_has_existing:=found;
  if v_has_existing and v_existing.active then
    return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_existing.seat,'guardian',v_existing.guardian,'map_id',v_room.map_id,'map_revision',v_room.map_revision,'board_version',v_room.board_version);
  end if;
  if not v_has_existing and v_room.phase<>'lobby' then raise exception 'Partida já iniciada'; end if;
  -- A escolha é confirmada dentro do mesmo lock da sala de todas as entradas.
  -- Reconexão conserva guardião anterior quando livre; se tomado, exige escolha explícita.
  if v_has_existing and not exists(select from public.game_players p where p.room_id=v_room.id and p.active and p.guardian=v_existing.guardian) then
    v_guardian:=v_existing.guardian;
    if p_guardian is not null and p_guardian<>v_guardian then raise exception 'Seu guardião anterior está disponível; reconecte com ele' using errcode='22023'; end if;
  else
    if p_guardian is null then raise exception 'Escolha um guardião disponível' using errcode='22023'; end if;
    v_guardian:=p_guardian;
    if exists(select from public.game_players p where p.room_id=v_room.id and p.active and p.guardian=v_guardian) then
      raise exception 'Esse guardião já foi escolhido. Escolha outro.' using errcode='23505';
    end if;
  end if;
  -- Preferir o assento anterior durante reconexão; nunca ocupar assento ativo.
  if v_has_existing and not exists(select 1 from public.game_players p
    where p.room_id=v_room.id and p.seat=v_existing.seat and p.active) then
    v_seat:=v_existing.seat;
  else
    select s::smallint into v_seat from generate_series(1,4) s
      where not exists(select 1 from public.game_players p where p.room_id=v_room.id and p.seat=s and p.active)
      order by s limit 1;
  end if;
  if v_seat is null then raise exception 'Sala completa'; end if;
  if v_has_existing then
    update public.game_players set active=true,seat=v_seat,nickname=v_nickname,guardian=v_guardian
      where id=v_existing.id;
  else
    insert into public.game_players(room_id,user_id,seat,nickname,node_id,guardian)
      values(v_room.id,auth.uid(),v_seat,v_nickname,game_private.room_start_node(v_room.id),v_guardian);
  end if;
  insert into public.game_events(room_id,actor_id,kind,payload)
    values(v_room.id,auth.uid(),'player_joined',jsonb_build_object('seat',v_seat,'guardian',v_guardian));
  return jsonb_build_object('id',v_room.id,'code',v_room.code,'seat',v_seat,'guardian',v_guardian,'map_id',v_room.map_id,'map_revision',v_room.map_revision,'board_version',v_room.board_version);
end $function$
;

revoke all on function game_private.room_guardian_preview(text),game_private.join_room_with_map_guardian(text,text,text,integer,integer) from public,anon,authenticated;
grant execute on function game_private.room_guardian_preview(text),game_private.join_room_with_map_guardian(text,text,text,integer,integer) to authenticated;
create function public.game_room_guardian_preview(p_code text)
returns jsonb language sql stable security invoker set search_path='' as $$
 select game_private.room_guardian_preview(p_code);
$$;
create function public.game_join_with_map_guardian(p_code text,p_nickname text,p_map_id text,p_map_revision integer,p_guardian integer)
returns jsonb language sql security invoker set search_path='' as $$
 select game_private.join_room_with_map_guardian(p_code,p_nickname,p_map_id,p_map_revision,p_guardian);
$$;
revoke all on function public.game_room_guardian_preview(text),public.game_join_with_map_guardian(text,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.game_room_guardian_preview(text),public.game_join_with_map_guardian(text,text,text,integer,integer) to authenticated;
commit;
