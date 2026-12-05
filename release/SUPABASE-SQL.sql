-- Easy Silk Route BD — shared order database
-- Paste ALL of this into Supabase → SQL Editor → Run (once).
-- Safe to run more than once; it will not delete your existing orders.

create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new',
  customer_name text,
  customer_phone text,
  total numeric default 0,
  payload jsonb not null
);

-- Row Level Security: the shop and the dashboard use the public "anon" key.
alter table public.orders enable row level security;

grant usage on schema public to anon;
grant select, insert, update, delete on public.orders to anon;

-- The shop can create an order
drop policy if exists "shop can insert orders" on public.orders;
create policy "shop can insert orders"
  on public.orders for insert to anon with check (true);

-- The dashboard can list orders
drop policy if exists "dashboard can read orders" on public.orders;
create policy "dashboard can read orders"
  on public.orders for select to anon using (true);

-- The dashboard can change status / notes
drop policy if exists "dashboard can update orders" on public.orders;
create policy "dashboard can update orders"
  on public.orders for update to anon using (true) with check (true);

-- The dashboard can delete an order
drop policy if exists "dashboard can delete orders" on public.orders;
create policy "dashboard can delete orders"
  on public.orders for delete to anon using (true);

create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- Quick check (optional): should return an empty list, not an error
select id, status, total, created_at from public.orders order by created_at desc limit 5;
