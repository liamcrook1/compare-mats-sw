-- Which paid plan someone is on. Empty means free. Written only by the server, from Stripe.
alter table public.accounts add column plan text check (plan in ('pro', 'premium'));
