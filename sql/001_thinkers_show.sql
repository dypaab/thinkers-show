-- THE THINKERS SHOW — backend schema (Supabase / Postgres)
-- State of the show (one row), audience votes, and RPC functions.
-- Admin functions are protected by an admin code (bcrypt hash in schema "private").

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.admin_config(
  id int primary key default 1 check (id = 1),
  pin_hash text not null
);
insert into private.admin_config(id, pin_hash) values (1, extensions.crypt('CHANGE-ME-ADMIN-CODE', extensions.gen_salt('bf')));

create table public.show_state(
  id int primary key default 1 check (id = 1),
  seq bigint not null default 0,
  scene text not null default 'welcome',
  round int not null default 0,
  total_rounds int not null default 6,
  teller text,
  poll_id uuid,
  poll_question text,
  poll_options jsonb not null default '["TRUTH","LIE"]'::jsonb,
  poll_open boolean not null default false,
  timer_end timestamptz,
  timer_seconds int,
  results jsonb,
  results_visible boolean not null default false,
  answer text,
  object_name text,
  scores jsonb not null default '{"plato":0,"einstein":0}'::jsonb,
  caption text,
  vote_url text,
  extra jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.show_state(id) values (1);
alter table public.show_state enable row level security;
create policy "anyone can read the show state" on public.show_state for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.show_state from anon, authenticated;

create table public.votes(
  poll_id uuid not null,
  voter uuid not null,
  choice text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (poll_id, voter)
);
alter table public.votes enable row level security;
revoke all on public.votes from anon, authenticated;

alter publication supabase_realtime add table public.show_state;

create function private.check_pin(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select c.pin_hash = extensions.crypt(coalesce(p, ''), c.pin_hash) from private.admin_config c where c.id = 1), false);
$$;

create function private.require_pin(p text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.check_pin(p) then
    perform pg_sleep(0.4);
    raise exception 'bad_pin' using errcode = '28000';
  end if;
end $$;

create function private.tally(p_poll uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'counts', coalesce((select jsonb_object_agg(x.choice, x.n) from (select v.choice, count(*) n from public.votes v where v.poll_id = p_poll group by v.choice) x), '{}'::jsonb),
    'total', (select count(*) from public.votes v where v.poll_id = p_poll)
  );
$$;

create function public.server_now() returns timestamptz
language sql stable as $$ select now() $$;

create function public.cast_vote(p_poll uuid, p_voter uuid, p_choice text) returns text
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  select * into s from public.show_state where id = 1;
  if s.poll_id is null or s.poll_id <> p_poll or not s.poll_open then return 'closed'; end if;
  if s.timer_end is not null and now() > s.timer_end + interval '1500 milliseconds' then return 'closed'; end if;
  if p_choice is null or not (s.poll_options ? p_choice) then return 'invalid'; end if;
  insert into public.votes(poll_id, voter, choice) values (p_poll, p_voter, p_choice)
  on conflict (poll_id, voter) do update set choice = excluded.choice, updated_at = now();
  return 'ok';
end $$;

create function public.vote_count(p_poll uuid) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.votes v where v.poll_id = p_poll;
$$;

create function public.admin_check(p_pin text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if private.check_pin(p_pin) then return true; end if;
  perform pg_sleep(0.4);
  return false;
end $$;

create function public.admin_update(p_pin text, p_patch jsonb) returns public.show_state
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  perform private.require_pin(p_pin);
  select * into s from public.show_state where id = 1 for update;
  s := jsonb_populate_record(s, coalesce(p_patch, '{}'::jsonb) - 'id' - 'seq' - 'poll_id' - 'updated_at');
  update public.show_state t set
    seq = t.seq + 1, updated_at = now(),
    scene = s.scene, round = s.round, total_rounds = s.total_rounds, teller = s.teller,
    poll_question = s.poll_question, poll_options = s.poll_options, poll_open = s.poll_open,
    timer_end = s.timer_end, timer_seconds = s.timer_seconds, results = s.results,
    results_visible = s.results_visible, answer = s.answer, object_name = s.object_name,
    scores = s.scores, caption = s.caption, vote_url = s.vote_url, extra = coalesce(s.extra, '{}'::jsonb)
  where t.id = 1 returning * into s;
  return s;
end $$;

create function public.admin_open_vote(p_pin text, p_question text, p_options jsonb, p_seconds int) returns public.show_state
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  perform private.require_pin(p_pin);
  update public.show_state t set
    seq = t.seq + 1, updated_at = now(), scene = 'vote',
    poll_id = gen_random_uuid(),
    poll_question = coalesce(nullif(p_question, ''), 'TRUTH or LIE?'),
    poll_options = coalesce(p_options, '["TRUTH","LIE"]'::jsonb),
    poll_open = true,
    timer_seconds = case when coalesce(p_seconds, 0) > 0 then p_seconds end,
    timer_end = case when coalesce(p_seconds, 0) > 0 then now() + make_interval(secs => p_seconds) end,
    results = null, results_visible = false, answer = null, object_name = null
  where t.id = 1 returning * into s;
  return s;
end $$;

create function public.admin_close_vote(p_pin text) returns public.show_state
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  perform private.require_pin(p_pin);
  update public.show_state t set seq = t.seq + 1, updated_at = now(), poll_open = false,
    timer_end = case when t.timer_end is not null and t.timer_end > now() then now() else t.timer_end end
  where t.id = 1 returning * into s;
  return s;
end $$;

create function public.admin_tally(p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  perform private.require_pin(p_pin);
  select * into s from public.show_state where id = 1;
  if s.poll_id is null then return jsonb_build_object('counts', '{}'::jsonb, 'total', 0); end if;
  return private.tally(s.poll_id);
end $$;

create function public.admin_show_results(p_pin text) returns public.show_state
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  perform private.require_pin(p_pin);
  update public.show_state t set seq = t.seq + 1, updated_at = now(), poll_open = false,
    timer_end = case when t.timer_end is not null and t.timer_end > now() then now() else t.timer_end end,
    results = case when t.poll_id is null then null else private.tally(t.poll_id) end,
    results_visible = true, scene = 'results'
  where t.id = 1 returning * into s;
  return s;
end $$;

create function public.admin_reset(p_pin text) returns public.show_state
language plpgsql security definer set search_path = '' as $$
declare s public.show_state;
begin
  perform private.require_pin(p_pin);
  delete from public.votes where true;
  update public.show_state t set seq = t.seq + 1, updated_at = now(), scene = 'welcome', round = 0,
    teller = null, poll_id = null, poll_question = null, poll_options = '["TRUTH","LIE"]'::jsonb,
    poll_open = false, timer_end = null, timer_seconds = null, results = null, results_visible = false,
    answer = null, object_name = null, scores = '{"plato":0,"einstein":0}'::jsonb, caption = null, extra = '{}'::jsonb
  where t.id = 1 returning * into s;
  return s;
end $$;

create function public.admin_set_pin(p_pin text, p_new text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_pin(p_pin);
  if length(coalesce(p_new, '')) < 6 then raise exception 'pin_too_short'; end if;
  update private.admin_config set pin_hash = extensions.crypt(p_new, extensions.gen_salt('bf')) where id = 1;
  return true;
end $$;

revoke execute on all functions in schema public from public;
revoke execute on all functions in schema private from public;
grant execute on function public.server_now(), public.cast_vote(uuid, uuid, text), public.vote_count(uuid),
  public.admin_check(text), public.admin_update(text, jsonb), public.admin_open_vote(text, text, jsonb, int),
  public.admin_close_vote(text), public.admin_tally(text), public.admin_show_results(text),
  public.admin_reset(text), public.admin_set_pin(text, text) to anon, authenticated;

-- v1.8: live results during the vote (counts per option, public, read-only)
create or replace function public.poll_live(p_poll uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('total', coalesce(sum(x.n), 0)::int,
    'counts', coalesce(jsonb_object_agg(x.choice, x.n) filter (where x.choice is not null), '{}'::jsonb))
  from (select v.choice, count(*)::int n from public.votes v where v.poll_id = p_poll group by v.choice) x;
$$;
grant execute on function public.poll_live(uuid) to anon, authenticated;
