import { useState } from "react";
import { backendConfigured } from "../../data/backend";
import { ADMIN_PIN, type AdminOrder } from "../../data/orders";
import { SHOP_CONTACT } from "../../data/shop";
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
          <p className="mt-3 rounded-lg bg-silk/70 px-2.5 py-2 text-[8.5px] leading-relaxed text-muted">
            To change these details, edit <span className="font-mono">SHOP_CONTACT</span> in{" "}
            <span className="font-mono">src/data/shop.ts</span> and rebuild.
          </p>
        </section>

        <section className="rounded-xl border border-line bg-white/70 p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-silk text-clay">
              <Icon name="lock" className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-[11px] font-semibold text-ink">Dashboard access</h2>
          </div>
          <p className="mt-2.5 text-[9.5px] leading-relaxed text-muted">
            The dashboard opens at <span className="font-mono text-ink">/#admin</span> and asks for a PIN.
            The current PIN is <span className="rounded bg-silk px-1.5 py-0.5 font-mono font-semibold text-ink">{ADMIN_PIN}</span>.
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
            Right now orders are stored in this browser only — perfect for testing, but a customer&apos;s
            order on their phone will not appear here automatically. Connect the included Supabase
            option to collect orders from every device into this same list.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <AdminButton icon="refresh" onClick={() => void runSync()} tone="primary">
              {syncing ? "Syncing…" : "Sync now"}
            </AdminButton>
            <span className="inline-flex items-center rounded-full border border-line bg-paper px-3 py-2 text-[8.5px] font-medium text-muted">
              Setup guide: ORDER-DASHBOARD.md
            </span>
          </div>
          {syncMessage && <p className="mt-2 text-[8.5px] font-medium text-clay">{syncMessage}</p>}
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
