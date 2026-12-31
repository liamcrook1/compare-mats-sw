-- Stock in search results, and saved merchant contacts. Run once, after 002_prices.sql.

-- true = in stock online, false = out of stock online, empty = the merchant's feed does not say.
alter table public.products add column in_stock boolean;

drop function public.find_prices(text[], text, uuid, integer);
create function public.find_prices(p_queries text[], p_merchant text, p_list uuid, p_limit integer)
returns table (query_no integer, ref text, name text, unit text, category text, price numeric, url text, ean text, in_stock boolean)
language sql stable set search_path = '' as $$
  select q.n::integer, x.* from unnest(p_queries) with ordinality as q(t, n)
  cross join lateral (select public.any_word(q.t) as tsq) s
  cross join lateral (
    (select p.sku, p.name, 'each'::text, p.category, p.price_ex_vat, p.url, p.ean, p.in_stock from public.products p
      where p_list is null and p.merchant = p_merchant and p.words @@ s.tsq and p.seen_at > now() - interval '7 days'
      order by ts_rank(p.words, s.tsq, 1) desc, p.sku limit p_limit)
    union all
    (select i.id::text, i.name, i.unit, ''::text, i.price_ex_vat, ''::text, null::text, null::boolean from public.price_items i
      where i.list_id = p_list and i.words @@ s.tsq
      order by ts_rank(i.words, s.tsq, 1) desc, i.id limit p_limit)
  ) x
$$;
revoke execute on function public.find_prices(text[], text, uuid, integer) from public, anon, authenticated;
grant execute on function public.find_prices(text[], text, uuid, integer) to service_role;

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  email text check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 30),
  check (email is not null or phone is not null)
);
create index contacts_by_user on public.contacts (user_id);
alter table public.contacts enable row level security;
revoke all on public.contacts from anon, authenticated;
grant select on public.contacts to authenticated;
grant all on public.contacts to service_role;
create policy "own contacts" on public.contacts for select to authenticated using ((select auth.uid()) = user_id);
