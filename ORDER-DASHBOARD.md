# Order Dashboard — Easy Silk Route BD

Open **`/#admin`** on the live site (for example `https://your-site.com/#admin`) or click
**“Order dashboard”** in the shop footer.

**Private staff PIN: `336635`** — change it in `src/data/orders.ts` → `ADMIN_PIN` (it is no longer shown on the website).

---

## What you get

| Page | What it does |
| --- | --- |
| **Dashboard** | Order value, order count, orders needing action, 7-day sales chart, pipeline, recent orders, best sellers, low stock |
| **Orders** | Full table: search by ID/name/phone, filter by status and date, sort by date/value, change status, export CSV |
| **Order detail** | Items and totals, customer contact (WhatsApp / call), address, payment, customer note, internal note, timeline, printable invoice, delete |
| **Customers** | Every buyer, orders placed, lifetime spend, last order, direct WhatsApp link |
| **Products** | Live catalogue, price, stock, units sold, revenue per product, low-stock list |
| **Settings** | Contact details, PIN info, data export/backup, sample data controls, shared-database setup |

Statuses: **New → Confirmed → Packed → Shipped → Delivered** (plus **Cancelled**).

---

## ⚠️ Read this first: where orders are stored

Out of the box the shop is a **static site**. There is no server, so:

- An order placed by a customer is saved in **the customer's own browser** (localStorage).
- The dashboard reads orders from **the browser it is opened in**.
- Therefore, on a customer's phone the order will **not** automatically appear in your dashboard.
- The order still reaches you because the confirmation screen opens **WhatsApp** addressed to
  **01976733635**, with the complete order.

This is fine to start: you receive orders on WhatsApp and can add them to the dashboard manually.
For a true WordPress-style list that collects every order automatically, connect the included
Supabase option below (free, ~10 minutes).

---

## Connect the shared order database (Supabase)

> **Easiest way:** open **Admin → Settings → Shared orders database**. Copy the SQL with the
> **Copy SQL** button, run it in Supabase, then paste your Project URL and anon public key into the
> **Connect your database** fields and press **Save connection**. No code edit or rebuild is needed.
> The dashboard then pulls every customer order every 30 seconds.

### 1. Create the project
1. Sign up at **https://supabase.com** (free).
2. **New project** → name `easy-silk-route`, choose a region close to Bangladesh (Singapore).
3. Wait for the database to be ready.

### 2. Create the orders table
Open **SQL Editor → New query**, paste and run the whole block below.
The full copy is also in **`SUPABASE-SQL.sql`**, and inside the dashboard behind
**Settings → Copy SQL** (the easiest way — it copies this exact script).

```sql
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new',
  customer_name text,
  customer_phone text,
  total numeric default 0,
  payload jsonb not null
);

alter table public.orders enable row level security;

grant usage on schema public to anon;
grant select, insert, update, delete on public.orders to anon;

drop policy if exists "shop can insert orders" on public.orders;
create policy "shop can insert orders"
  on public.orders for insert to anon with check (true);

drop policy if exists "dashboard can read orders" on public.orders;
create policy "dashboard can read orders"
  on public.orders for select to anon using (true);

drop policy if exists "dashboard can update orders" on public.orders;
create policy "dashboard can update orders"
  on public.orders for update to anon using (true) with check (true);

drop policy if exists "dashboard can delete orders" on public.orders;
create policy "dashboard can delete orders"
  on public.orders for delete to anon using (true);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
```

It is safe to run twice — it never deletes your existing orders.

### 3. Paste your keys
In Supabase open **Project Settings → API** and copy the **Project URL** and the **anon public** key.
Then either paste the URL and key into the dashboard (Settings → Connect your database → Save
connection), **or** hard-code them in `src/data/backend.ts`:

```ts
export const BACKEND = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "eyJhbGciOi...your-anon-key",
  table: "orders",
};
```

Rebuild, upload the new release, and open the dashboard. Every new order is saved to Supabase and
picked up by **Settings → Sync now** (the dashboard also shows “Connected”).

### 4. Security note
The SQL above allows anyone with your public anon key to read orders. That is acceptable for a small
first launch, but before scaling you should:

- Use **Supabase Auth** for the owner and restrict `select`/`update` to the authenticated user.
- Or move order creation behind an Edge Function so the customer never receives read access.
- Never put the **service_role** key in this website.

---

## Changing the PIN

`src/data/orders.ts`:

```ts
export const ADMIN_PIN = "336635";
```

This PIN is a simple screen lock inside the page, **not** real server authentication. The admin
route is marked `noindex` so search engines do not list it, but anyone who knows the code could
open the dashboard. Use Supabase Auth for real protection.

---

## Daily workflow

1. Customer orders → WhatsApp message arrives on **01976733635**.
2. Confirm stock and delivery in chat; agree bKash or cash on delivery.
3. In the dashboard mark the order **Confirmed**.
4. Pack it, mark **Packed**, book the courier, mark **Shipped**.
5. Mark **Delivered** when the customer receives it.
6. Add internal notes (courier name, tracking number, substitutions).
7. Export a CSV backup every week: **Orders → Export CSV**.

---

## Exporting and backups

- **Orders → Export CSV** — opens in Excel / Google Sheets (UTF-8 with BOM, Bangla-safe).
- **Settings → JSON backup** — complete copy of all orders.
- **Settings → Remove samples** — deletes only the 12 demo orders.
- **Settings → Clear all orders** — deletes everything; export first.

---

## Files involved

```
src/App.tsx                    #admin route, saves each new order
src/components/admin/          dashboard, orders, detail, customers, products, settings
src/data/orders.ts             statuses, demo data, PIN, order types
src/data/backend.ts            optional Supabase connection
src/utils/orderStore.ts        save/update/delete, CSV, invoice printing, sync
```

## Test it in 60 seconds

1. Open the shop and place a test order (any details).
2. Press **Send my order on WhatsApp** to check the message.
3. Open `/#admin`, enter **336635**.
4. Your test order appears under **Orders** as **New**.
5. Change the status, add a note, open **Invoice**.
