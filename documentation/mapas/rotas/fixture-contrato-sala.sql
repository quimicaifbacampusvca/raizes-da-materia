-- Banco descartável (PostgreSQL 17). Não executar no Supabase.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
$$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;
\ir ../../../database/initial_multiplayer.sql
alter table public.game_rooms add column board_version smallint not null default 1;
alter table public.game_rooms alter column board_version set default 2;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
insert into public.game_rooms(id,code,name,host_id,phase,board_version,revision) values
 ('10000000-0000-0000-0000-000000000001','LEGADO0001','Piloto legado','00000000-0000-0000-0000-000000000001','ready',1,17),
 ('10000000-0000-0000-0000-000000000002','PILOTO0002','Piloto V2','00000000-0000-0000-0000-000000000001','lobby',2,3);
