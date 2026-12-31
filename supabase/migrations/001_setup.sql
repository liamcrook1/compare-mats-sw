-- Compare Mats SW database. Paste all of this into Supabase > SQL Editor and press Run, once.

create table public.accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  subscription_status text,
  paid_until timestamptz,
  cancels boolean not null default false
);

create table public.comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index comparisons_by_user on public.comparisons (user_id, created_at desc);

create table public.usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  kind text not null check (kind in ('read', 'comparison')),
  used integer not null default 0 check (used >= 0),
  primary key (user_id, month, kind)
);

-- People can see their own rows and nobody else's. Only the website's server can write.
alter table public.accounts enable row level security;
alter table public.comparisons enable row level security;
alter table public.usage enable row level security;

revoke all on public.accounts, public.comparisons, public.usage from anon, authenticated;
grant select on public.accounts, public.comparisons, public.usage to authenticated;
grant all on public.accounts, public.comparisons, public.usage to service_role;

create policy "own account" on public.accounts for select to authenticated using ((select auth.uid()) = user_id);
create policy "own comparisons" on public.comparisons for select to authenticated using ((select auth.uid()) = user_id);
create policy "own usage" on public.usage for select to authenticated using ((select auth.uid()) = user_id);

-- Counts one use, or returns false when the monthly limit is reached.
-- A single statement, so two requests at once cannot both take the last one.
create function public.take_usage(p_user uuid, p_kind text, p_limit integer) returns boolean
language plpgsql set search_path = '' as $$
declare n integer;
begin
  if p_limit < 1 then return false; end if;
  insert into public.usage as u (user_id, month, kind, used)
  values (p_user, date_trunc('month', now() at time zone 'utc')::date, p_kind, 1)
  on conflict (user_id, month, kind) do update set used = u.used + 1 where u.used < p_limit
  returning used into n;
  return n is not null;
end $$;

-- Gives a use back when something failed on our side.
create function public.return_usage(p_user uuid, p_kind text) returns void
language sql set search_path = '' as $$
  update public.usage set used = greatest(used - 1, 0)
  where user_id = p_user and kind = p_kind and month = date_trunc('month', now() at time zone 'utc')::date;
$$;

revoke execute on function public.take_usage(uuid, text, integer) from public, anon, authenticated;
revoke execute on function public.return_usage(uuid, text) from public, anon, authenticated;
grant execute on function public.take_usage(uuid, text, integer) to service_role;
grant execute on function public.return_usage(uuid, text) to service_role;
