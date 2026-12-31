-- Website prices, trade price lists and discounts. Run once, after 001_setup.sql.

-- Splits "12.5mm" into "12.5 mm" and "2400x1200" into "2400 x 1200" so sizes match however they are typed.
create function public.price_words(t text) returns text language sql immutable parallel safe set search_path = '' as $$
  select regexp_replace(regexp_replace(lower(t), '([0-9])([a-z])', '\1 \2', 'g'), '([a-z])([0-9])', '\1 \2', 'g')
$$;

create table public.products (
  merchant text not null check (char_length(merchant) between 1 and 60),
  sku text not null,
  name text not null,
  category text not null default '',
  ean text,
  price_ex_vat numeric(12,4) not null check (price_ex_vat > 0),
  url text not null check (url like 'https://%'),
  seen_at timestamptz not null,
  words tsvector generated always as (to_tsvector('pg_catalog.english', public.price_words(name))) stored,
  primary key (merchant, sku)
);
create index products_words on public.products using gin (words);

create table public.price_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  merchant text not null check (char_length(merchant) between 1 and 60),
  valid_until date,
  created_at timestamptz not null default now()
);
create index price_lists_by_user on public.price_lists (user_id);

create table public.price_items (
  id bigint generated always as identity primary key,
  list_id uuid not null references public.price_lists(id) on delete cascade,
  code text not null default '',
  name text not null,
  unit text not null default 'each',
  price_ex_vat numeric(12,4) not null check (price_ex_vat > 0),
  words tsvector generated always as (to_tsvector('pg_catalog.english', public.price_words(name || ' ' || code))) stored
);
create index price_items_by_list on public.price_items (list_id);
create index price_items_words on public.price_items using gin (words);

create table public.discounts (
  user_id uuid not null references auth.users(id) on delete cascade,
  merchant text not null check (char_length(merchant) between 1 and 60),
  category text not null default '', -- empty means everything from that merchant
  percent numeric(5,2) not null check (percent > 0 and percent < 100),
  primary key (user_id, merchant, category)
);

alter table public.products enable row level security;
alter table public.price_lists enable row level security;
alter table public.price_items enable row level security;
alter table public.discounts enable row level security;
revoke all on public.products, public.price_lists, public.price_items, public.discounts from anon, authenticated;
grant select on public.price_lists, public.price_items, public.discounts to authenticated;
grant all on public.products, public.price_lists, public.price_items, public.discounts to service_role;

-- Trade prices are confidential: only the person who uploaded them can read them.
create policy "own lists" on public.price_lists for select to authenticated using ((select auth.uid()) = user_id);
create policy "own discounts" on public.discounts for select to authenticated using ((select auth.uid()) = user_id);
create policy "own items" on public.price_items for select to authenticated
  using (exists (select 1 from public.price_lists l where l.id = list_id and l.user_id = (select auth.uid())));

-- Saves a list and all its items together, or nothing at all.
create function public.save_price_list(p_user uuid, p_merchant text, p_valid date, p_items jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare v uuid;
begin
  insert into public.price_lists (user_id, merchant, valid_until) values (p_user, p_merchant, p_valid) returning id into v;
  insert into public.price_items (list_id, code, name, unit, price_ex_vat)
  select v, i.code, i.name, i.unit, i.price from jsonb_to_recordset(p_items) as i(code text, name text, unit text, price numeric);
  return v;
end $$;

-- Turns words into a search that matches any of them. Best matches come first.
create function public.any_word(t text) returns tsquery language sql stable set search_path = '' as $$
  select replace(plainto_tsquery('pg_catalog.english', public.price_words(t))::text, '&', '|')::tsquery
$$;

-- For each search, the closest few items in one merchant's website prices or one trade list.
-- Website prices not seen for a week are left out.
create function public.find_prices(p_queries text[], p_merchant text, p_list uuid, p_limit integer)
returns table (query_no integer, ref text, name text, unit text, category text, price numeric, url text, ean text)
language sql stable set search_path = '' as $$
  select q.n::integer, x.* from unnest(p_queries) with ordinality as q(t, n)
  cross join lateral (select public.any_word(q.t) as tsq) s
  cross join lateral (
    (select p.sku, p.name, 'each'::text, p.category, p.price_ex_vat, p.url, p.ean from public.products p
      where p_list is null and p.merchant = p_merchant and p.words @@ s.tsq and p.seen_at > now() - interval '7 days'
      order by ts_rank(p.words, s.tsq, 1) desc, p.sku limit p_limit)
    union all
    (select i.id::text, i.name, i.unit, ''::text, i.price_ex_vat, ''::text, null::text from public.price_items i
      where i.list_id = p_list and i.words @@ s.tsq
      order by ts_rank(i.words, s.tsq, 1) desc, i.id limit p_limit)
  ) x
$$;

create function public.website_merchants() returns table (merchant text, items bigint, seen_at timestamptz)
language sql stable set search_path = '' as $$
  select p.merchant, count(*), max(p.seen_at) from public.products p where p.seen_at > now() - interval '7 days' group by 1 order by 1
$$;
create function public.merchant_categories() returns table (merchant text, category text)
language sql stable set search_path = '' as $$
  select distinct p.merchant, p.category from public.products p where p.category <> '' order by 1, 2 limit 900
$$;

do $$ declare f text; begin
  foreach f in array array['save_price_list(uuid,text,date,jsonb)','find_prices(text[],text,uuid,integer)','website_merchants()','merchant_categories()','any_word(text)','price_words(text)'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop; end $$;
