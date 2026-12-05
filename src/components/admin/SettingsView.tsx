import { useState } from "react";
import {
  backendConfigured,
  getBackendConfig,
  saveBackendConfig,
  testBackendConnection,
} from "../../data/backend";
import type { AdminOrder } from "../../data/orders";
import { SHOP_PHONE_TEL, SHOP_PHONE_WA, SHOP_CONTACT } from "../../data/shop";
import { Icon } from "../Icons";
import { AdminButton, AdminPageHeader } from "./shared";

type SettingsViewProps = {
  orders: AdminOrder[];
  onExportCsv: () => void;
  onBackup: () => void;
  onRestoreDemo: () => void;
  onRemoveDemo: () => void;
  onClearAll: () => void;
  onSync: () => Promise<"ok" | "off" | "error">;
};

export function SettingsView({
  orders,
  onExportCsv,
  onBackup,
  onRestoreDemo,
  onRemoveDemo,
  onClearAll,
  onSync,
}: SettingsViewProps) {
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [testSteps, setTestSteps] = useState<{ label: string; ok: boolean; detail: string }[]>([]);
  const [testing, setTesting] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [url, setUrl] = useState(() => getBackendConfig().supabaseUrl);
  const [anonKey, setAnonKey] = useState(() => getBackendConfig().supabaseAnonKey);
  const [connectMessage, setConnectMessage] = useState("");
  const [connected, setConnected] = useState(() => backendConfigured());
  const [savedElsewhere, setSavedElsewhere] = useState(() => getBackendConfig().supabaseUrl);

  const SETUP_SQL = `create table if not exists public.orders (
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

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);`;

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(SETUP_SQL);
      setSqlCopied(true);
      window.setTimeout(() => setSqlCopied(false), 2500);
    } catch {
      setSqlCopied(false);
    }
  };
  const demoCount = orders.filter((order) => order.isDemo).length;

  const runSync = async () => {
    setSyncing(true);
    setSyncMessage("");
    const result = await onSync();
    setSyncing(false);
    setSyncMessage(
      result === "ok"
        ? "Orders synced from the shared server."
        : result === "off"
          ? "No shared database configured yet."
          : "Could not reach the server. Check your connection and Supabase settings."
    );
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        eyebrow="Settings"
        title="Store & order settings."
        description="Your contact details, dashboard access and order data — all in one place."
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-silk text-clay">
              <Icon name="whatsapp" className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-[11px] font-semibold text-ink">Orders & contact</h2>
          </div>
          <dl className="mt-3 space-y-2 text-[9.5px]">
            {[
              ["WhatsApp orders", SHOP_CONTACT.phoneDisplay],
              ["Phone link", SHOP_CONTACT.phoneHref],
              ["Email", SHOP_CONTACT.email],
              ["Address", SHOP_CONTACT.address],
              ["Hours", SHOP_CONTACT.hours],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-line/70 pb-1.5 last:border-0">
                <dt className="shrink-0 text-muted">{label}</dt>
                <dd className="text-right font-medium text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-3 rounded-lg border border-line bg-silk/60 p-2.5">
            <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-ink">
              Order routing check
            </p>
            <p className="mt-1.5 text-[8.5px] text-muted">
              Every “Send my order on WhatsApp” button opens this exact link:
            </p>
            <p className="mt-1 break-all rounded bg-paper px-2 py-1 font-mono text-[7.5px] text-ink">
              https://wa.me/{SHOP_PHONE_WA}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <a
                href={`https://wa.me/${SHOP_PHONE_WA}?text=${encodeURIComponent("Test from the order dashboard — please ignore.")}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-[8px] font-semibold text-white hover:bg-ink"
              >
                <Icon name="whatsapp" className="h-2.5 w-2.5" />
                Test WhatsApp
              </a>
              <a
                href={`tel:${SHOP_PHONE_TEL}`}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1 text-[8px] font-semibold text-ink hover:border-ink/40"
              >
                <Icon name="phone" className="h-2.5 w-2.5" />
                Test call
              </a>
              <span className="font-mono text-[7.5px] text-muted">{SHOP_PHONE_WA}</span>
            </div>
            <p className="mt-1.5 text-[8px] leading-relaxed text-muted">
              If this chat opens with a different name, the number is wrong. Change{" "}
              <span className="font-mono">SHOP_PHONE_LOCAL</span> in{" "}
              <span className="font-mono">src/data/shop.ts</span> — all links update from that one value.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-white/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-silk text-clay">
              <Icon name="lock" className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-[11px] font-semibold text-ink">Dashboard access</h2>
          </div>
          <p className="mt-2.5 text-[9.5px] leading-relaxed text-muted">
            The dashboard opens at <span className="font-mono text-ink">/#admin</span> and asks for your
            private staff PIN. The PIN is stored in your code and is no longer displayed anywhere on
            the website.
          </p>
          <div className="mt-3 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-2 text-[8.5px] leading-relaxed text-[#5f4719]">
            <strong className="font-semibold">Important:</strong> this PIN is a simple screen lock inside
            the website, not real server security. Anyone with the code can see the dashboard. For a real
            shop, use a backend login (Supabase Auth) and change the PIN in{" "}
            <span className="font-mono">src/data/orders.ts</span>.
          </div>
        </section>

        <section className="rounded-xl border border-line bg-white/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-silk text-clay">
              <Icon name="globe" className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-[11px] font-semibold text-ink">Shared orders database</h2>
            <span
              className={`ml-auto rounded-full px-2 py-0.5 text-[7.5px] font-bold uppercase tracking-wide ${
                backendConfigured() ? "bg-forest/10 text-forest" : "bg-gold/20 text-[#7a5a1f]"
              }`}
            >
              {backendConfigured() ? "Connected" : "Not connected"}
            </span>
          </div>
          <p className="mt-2.5 text-[9.5px] leading-relaxed text-muted">
            {savedElsewhere && !connected
              ? `A connection is saved in this browser (${savedElsewhere}). Press “Sync now” to pull orders and finish connecting.`
              : connected
              ? "Connected. New customer orders from any phone or computer are pulled into this dashboard automatically (every 30 seconds, and whenever you return to this tab)."
              : "Not connected yet. Orders are currently saved only in the browser where they were placed. Connect the free Supabase database once, and every customer order — from any phone — will appear in this dashboard automatically."}
          </p>

          {!backendConfigured() && (
            <ol className="mt-2.5 space-y-1.5 text-[8.5px] leading-relaxed text-muted">
              <li>
                <strong className="text-ink">1.</strong> Create a free project at supabase.com
              </li>
              <li>
                <strong className="text-ink">2.</strong> SQL Editor → paste the SQL below → Run
              </li>
              <li>
                <strong className="text-ink">3.</strong> Project Settings → API → copy the Project URL
                and the <span className="font-mono">anon public</span> key
              </li>
              <li>
                <strong className="text-ink">4.</strong> Paste both into{" "}
                <span className="font-mono">src/data/backend.ts</span> and rebuild (the shop owner can
                ask the developer to do this once)
              </li>
            </ol>
          )}

          <div className="mt-3 rounded-lg border border-line bg-paper/80 p-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-ink">
              Connect your database
            </p>
            <div className="mt-2 space-y-1.5">
              <label htmlFor="backend-url" className="sr-only">Supabase project URL</label>
              <input
                id="backend-url"
                type="url"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://YOUR-PROJECT.supabase.co"
                className="w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-[8.5px] text-ink placeholder:text-muted/50 focus:border-forest focus:outline-none"
              />
              <label htmlFor="backend-key" className="sr-only">Supabase anon public key</label>
              <input
                id="backend-key"
                type="password"
                value={anonKey}
                onChange={(event) => setAnonKey(event.target.value)}
                placeholder="anon public key (eyJ...)"
                className="w-full rounded-md border border-line bg-white px-2 py-1.5 font-mono text-[8.5px] text-ink placeholder:text-muted/50 focus:border-forest focus:outline-none"
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const cleanUrl = url.trim().replace(/\/$/, "");
                  if (!/^https:\/\/[^\s]+$/.test(cleanUrl) || anonKey.trim().length < 20) {
                    setConnectMessage("Enter the full https:// project URL and the anon public key.");
                    return;
                  }
                  saveBackendConfig({ supabaseUrl: cleanUrl, supabaseAnonKey: anonKey.trim(), table: "orders" });
                  setSavedElsewhere(cleanUrl);
                  setConnected(true);
                  setConnectMessage("Saved on this device. Press “Sync now” to pull the first orders.");
                }}
                className="rounded-full bg-ink px-3 py-1.5 text-[8.5px] font-semibold text-white hover:bg-forest"
              >
                Save connection
              </button>
              {connected && (
                <button
                  type="button"
                  onClick={() => {
                    saveBackendConfig(null);
                    setConnected(false);
                    setSavedElsewhere("");
                    setUrl("");
                    setAnonKey("");
                    setConnectMessage("Disconnected. Orders will stay in this browser only.");
                  }}
                  className="rounded-full border border-line px-3 py-1.5 text-[8.5px] font-semibold text-muted hover:border-clay/40 hover:text-clay"
                >
                  Disconnect
                </button>
              )}
              <span className="text-[8px] text-muted">Saved only in this browser.</span>
            </div>
            {connectMessage && <p className="mt-1.5 text-[8px] font-medium text-clay">{connectMessage}</p>}
          </div>

          <div className="mt-2.5 rounded-lg border border-line bg-paper/80 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-ink">
                Database SQL {connected ? "· already set up" : "· copy & run once"}
              </p>
              <button
                type="button"
                onClick={() => void copySql()}
                className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[8px] font-semibold text-ink hover:border-ink/40"
              >
                <Icon name={sqlCopied ? "check" : "file"} className="h-2.5 w-2.5" />
                {sqlCopied ? "Copied" : "Copy SQL"}
              </button>
            </div>
            {connected && url && (
              <p className="mt-1.5 truncate font-mono text-[7.5px] text-muted">{url} · table orders</p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <AdminButton
              icon="refresh"
              onClick={() => {
                setConnected(backendConfigured());
                void runSync();
              }}
              tone="primary"
            >
              {syncing ? "Syncing…" : "Sync now"}
            </AdminButton>
            <AdminButton
              icon="shield"
              onClick={() => {
                setTesting(true);
                setTestSteps([]);
                void testBackendConnection().then((result) => {
                  setTesting(false);
                  setTestSteps(result.steps);
                  setConnected(result.steps.every((step) => step.ok));
                  setSavedElsewhere(getBackendConfig().supabaseUrl);
                });
              }}
            >
              {testing ? "Testing…" : "Test connection"}
            </AdminButton>
            <span className="inline-flex items-center rounded-full border border-line bg-paper px-3 py-2 text-[8.5px] font-medium text-muted">
              Guide: ORDER-DASHBOARD.md
            </span>
          </div>
          {syncMessage && <p className="mt-2 text-[8.5px] font-medium text-clay">{syncMessage}</p>}

          {testSteps.length > 0 && (
            <div className="mt-2.5 rounded-lg border border-line bg-paper/80 p-2.5">
              <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-ink">Connection test result</p>
              <ul className="mt-1.5 space-y-1.5">
                {testSteps.map((step) => (
                  <li key={step.label} className="flex items-start gap-1.5 text-[8.5px] leading-relaxed">
                    <span
                      className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-[7px] font-bold text-white ${
                        step.ok ? "bg-forest" : "bg-clay"
                      }`}
                    >
                      {step.ok ? "✓" : "!"}
                    </span>
                    <span>
                      <strong className={`font-semibold ${step.ok ? "text-forest" : "text-clay"}`}>{step.label}:</strong>{" "}
                      <span className="break-words text-muted">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[8px] leading-relaxed text-muted">
                All four ticks green? New orders will now save to Supabase and appear here automatically.
                If “Write (insert) permission” fails, re-run the SQL — it must include the{" "}
                <span className="font-mono">shop can insert orders</span> policy and the{" "}
                <span className="font-mono">grant insert</span> line.
              </p>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-silk text-clay">
              <Icon name="download" className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-[11px] font-semibold text-ink">Order data</h2>
          </div>
          <p className="mt-2.5 text-[9.5px] leading-relaxed text-muted">
            {orders.length} orders saved in this browser ({demoCount} sample). Export a backup regularly
            if you are not using a shared database.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <AdminButton icon="download" onClick={onExportCsv}>
              Export CSV
            </AdminButton>
            <AdminButton icon="file" onClick={onBackup}>
              JSON backup
            </AdminButton>
            <AdminButton icon="refresh" onClick={onRestoreDemo}>
              Restore samples
            </AdminButton>
            <AdminButton icon="trash" tone="danger" onClick={onRemoveDemo}>
              Remove samples ({demoCount})
            </AdminButton>
            <AdminButton icon="trash" tone="danger" onClick={onClearAll}>
              Clear all orders
            </AdminButton>
          </div>
          <p className="mt-2.5 text-[8px] leading-relaxed text-muted">
            CSV opens in Excel or Google Sheets. JSON is a complete backup. Clearing orders cannot be
            undone — export first.
          </p>
        </section>
      </div>

      <section className="rounded-xl border border-line bg-white/70 p-4">
        <h2 className="flex items-center gap-2 text-[11px] font-semibold text-ink">
          <Icon name="spark" className="h-3.5 w-3.5 text-gold" />
          How orders reach this dashboard
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {[
            {
              title: "1 · Customer checks out",
              text: "They fill in their details and choose bKash or cash on delivery.",
            },
            {
              title: "2 · Order is recorded",
              text: "It appears here as New and is sent to your WhatsApp for confirmation.",
            },
            {
              title: "3 · You manage it",
              text: "Confirm, pack, ship and deliver. The status and note are saved with the order.",
            },
          ].map((step) => (
            <div key={step.title} className="rounded-lg bg-silk/60 p-3">
              <p className="text-[9px] font-semibold text-ink">{step.title}</p>
              <p className="mt-1 text-[8.5px] leading-relaxed text-muted">{step.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[8.5px] leading-relaxed text-muted">
          <strong className="font-semibold text-ink">Need this on every device?</strong> Follow the
          step-by-step Supabase setup in <span className="font-mono">ORDER-DASHBOARD.md</span>. It takes
          about 10 minutes, is free, and the dashboard will then load orders placed by any customer.
        </p>
      </section>
    </div>
  );
}
