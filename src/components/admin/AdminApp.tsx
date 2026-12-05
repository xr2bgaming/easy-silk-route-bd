import { useEffect, useState, type FormEvent } from "react";
import { backendConfigured } from "../../data/backend";
import {
  ADMIN_PIN,
  ADMIN_SESSION_KEY,
  type AdminOrder,
  type OrderStatus,
} from "../../data/orders";
import type { IconName } from "../Icons";
import { Icon } from "../Icons";
import { Logo } from "../Logo";
import {
  changeOrderStatus,
  clearAllOrders,
  downloadJsonBackup,
  exportOrdersCsv,
  loadOrders,
  printInvoice,
  removeDemoOrders,
  removeOrder,
  removeOrders,
  restoreDemoOrders,
  saveOrderNote,
  syncOrdersFromServer,
} from "../../utils/orderStore";
import { SHOP_CONTACT, formatBDT } from "../../data/shop";
import { cn } from "../../utils/cn";
import { CustomersView } from "./CustomersView";
import { DashboardView } from "./DashboardView";
import { OrderDetail } from "./OrderDetail";
import { OrdersView } from "./OrdersView";
import { ProductsView } from "./ProductsView";
import { SettingsView } from "./SettingsView";

type ViewKey = "dashboard" | "orders" | "customers" | "products" | "settings";

const NAV: { key: ViewKey; label: string; icon: IconName }[] = [
  { key: "dashboard", label: "Dashboard", icon: "grid" },
  { key: "orders", label: "Orders", icon: "bag" },
  { key: "customers", label: "Customers", icon: "users" },
  { key: "products", label: "Products", icon: "tag" },
  { key: "settings", label: "Settings", icon: "settings" },
];

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pin.trim() !== ADMIN_PIN) {
      setError("That PIN is not right. Try again.");
      return;
    }
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
    } catch {
      // Session storage may be disabled; still allow this visit.
    }
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-ink-deep text-silk">
      <div className="grid min-h-screen lg:grid-cols-[1.02fr_0.98fr]">
        <div className="relative hidden overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between">
          <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.18]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-8 -left-8 h-52 w-52 rounded-full border border-white/10" />
          <div className="relative">
            <Logo light />
          </div>
          <div className="relative max-w-[430px]">
            <p className="eyebrow text-gold">
              <span className="eyebrow-dot" />
              The order desk
            </p>
            <h1 className="display-heading mt-4 text-[48px] leading-[0.98] text-silk">
              Every order,{" "}
              <span className="italic text-gold">quietly under control.</span>
            </h1>
            <p className="mt-4 text-[12px] leading-[1.8] text-silk/55">
              Confirm, pack, ship and follow every customer in one calm place. Built for Easy Silk
              Route BD — from a small batch to a busy week.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/12 pt-5">
              {[
                ["Orders", "One list"],
                ["Status", "One click"],
                ["Invoices", "One tap"],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[7.5px] font-bold uppercase tracking-[0.13em] text-silk/35">{label}</p>
                  <p className="mt-1 text-[10.5px] font-medium text-silk/80">{value}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="relative text-[8px] uppercase tracking-[0.16em] text-silk/25">
            Dhaka · Bangladesh · 01976733635
          </p>
        </div>

        <div className="flex items-center justify-center bg-paper p-5 text-ink sm:p-8">
          <div className="w-full max-w-[390px]">
            <div className="lg:hidden">
              <Logo />
            </div>
            <div className="mt-8 lg:mt-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <Icon name="lock" className="h-3 w-3 text-clay" />
                Staff access
              </span>
              <h2 className="display-heading mt-4 text-[38px] leading-[0.98] text-ink">
                Welcome back to the <span className="italic text-clay">order desk.</span>
              </h2>
              <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
                Enter the store PIN to see orders, customers and stock.
              </p>

              <form onSubmit={submit} className="mt-6">
                <label htmlFor="admin-pin" className="field-label">
                  Store PIN
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value);
                    setError("");
                  }}
                  placeholder="••••"
                  aria-invalid={Boolean(error)}
                  className="field-input tracking-[0.35em]"
                />
                {error && <p className="mt-1.5 text-[10px] font-medium text-clay">{error}</p>}
                <button
                  type="submit"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-forest"
                >
                  Open the order desk
                  <Icon name="arrow-right" className="h-3.5 w-3.5" />
                </button>
              </form>

              <p className="mt-4 flex items-start gap-1.5 text-[9px] leading-relaxed text-muted">
                <Icon name="lock" className="mt-0.5 h-3 w-3 shrink-0 text-clay" />
                Staff only. If you have forgotten the PIN, ask the shop owner. It is not shown publicly.
              </p>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5 text-[9px]">
                <a href="#top" className="inline-flex items-center gap-1.5 font-semibold text-ink hover:text-clay">
                  <Icon name="arrow-right" className="h-3 w-3 rotate-180" />
                  Back to the shop
                </a>
                <span className="text-muted">Easy Silk Route BD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminApp() {
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [view, setView] = useState<ViewKey>("dashboard");
  const [orders, setOrders] = useState<AdminOrder[]>(() => (authed ? loadOrders() : []));
  const [activeOrder, setActiveOrder] = useState<AdminOrder | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [shared, setShared] = useState<boolean>(() => backendConfigured());
  const [savedInBrowser] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem("esr-backend-config-v1"));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Order desk · Easy Silk Route BD";
    const robots = document.querySelector('meta[name="robots"]');
    const created = !robots;
    const meta = (robots as HTMLMetaElement | null) ?? document.createElement("meta");
    if (created) {
      meta.name = "robots";
      meta.content = "noindex, nofollow";
      document.head.appendChild(meta);
    } else {
      meta.content = "noindex, nofollow";
    }
    return () => {
      document.title = previousTitle;
      if (created) meta.remove();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!authed) return;
    setOrders(loadOrders());
  }, [authed]);

  // Pull orders placed by customers on other devices (Supabase mode).
  useEffect(() => {
    if (!authed || !shared) return;
    let cancelled = false;

    const pull = async () => {
      setSyncing(true);
      const merged = await syncOrdersFromServer();
      if (cancelled) return;
      setSyncing(false);
      if (!merged) return;
      setOrders(merged);
      setLastSync(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    };

    void pull();
    const timer = window.setInterval(() => void pull(), 30000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void pull();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [authed, shared]);

  const notify = (message: string) => setToast(message);

  const refresh = (next: AdminOrder[]) => {
    setOrders(next);
    if (activeOrder) {
      const updated = next.find((order) => order.id === activeOrder.id);
      setActiveOrder(updated ?? null);
    }
  };

  const handleStatus = (order: AdminOrder, status: OrderStatus) => {
    const updated = changeOrderStatus(order, status);
    refresh(loadOrders());
    notify(`${order.id} marked ${status}`);
    return updated;
  };

  const handleNotes = (order: AdminOrder, notes: string) => {
    saveOrderNote(order, notes);
    refresh(loadOrders());
    notify("Internal note saved");
  };

  const handleDeleteMany = (ids: string[]) => {
    if (ids.length === 0) return;
    const remaining = removeOrders(ids);
    refresh(remaining);
    setActiveOrder((current) => (current && ids.includes(current.id) ? null : current));
    notify(`${ids.length} ${ids.length === 1 ? "order" : "orders"} deleted`);
  };

  const handleDelete = (order: AdminOrder) => {
    if (!window.confirm(`Delete ${order.id}? This cannot be undone.`)) return;
    removeOrder(order.id);
    refresh(loadOrders());
    setActiveOrder(null);
    notify(`${order.id} deleted`);
  };

  const handleClearAll = () => {
    if (!window.confirm("Delete every order? Export a backup first. This cannot be undone.")) return;
    refresh(clearAllOrders());
    notify("All orders cleared");
  };

  const handleRemoveDemo = () => {
    if (!window.confirm("Remove the sample orders? Real orders will be kept.")) return;
    refresh(removeDemoOrders());
    notify("Sample orders removed");
  };

  const handleExport = () => {
    exportOrdersCsv(orders);
    notify("CSV exported");
  };

  const handleSync = async (): Promise<"ok" | "off" | "error"> => {
    setSyncing(true);
    const result = await syncOrdersFromServer();
    setSyncing(false);
    if (result === null) {
      setShared(backendConfigured());
      return backendConfigured() ? "error" : "off";
    }
    setShared(true);
    refresh(result);
    setLastSync(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    notify("Orders synced from every device");
    return "ok";
  };

  const newCount = orders.filter((order) => order.status === "new").length;
  const activeNav = NAV.find((entry) => entry.key === view) ?? NAV[0];

  if (!authed) {
    return (
      <AdminLogin
        onSuccess={() => {
          setAuthed(true);
          setOrders(loadOrders());
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-ink">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[236px] flex-col border-r border-white/10 bg-ink-deep text-silk lg:flex">
        <div className="border-b border-white/10 px-4 py-5">
          <Logo light compact />
          <p className="mt-3 flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-gold">
            <span className="h-1 w-1 rotate-45 bg-gold" />
            Order desk
          </p>
        </div>

        <nav className="mt-3 flex-1 space-y-1 px-3" aria-label="Dashboard navigation">
          {NAV.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => setView(entry.key)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[10.5px] font-medium transition-colors",
                view === entry.key
                  ? "bg-silk text-ink"
                  : "text-silk/60 hover:bg-white/[0.06] hover:text-silk"
              )}
            >
              <Icon name={entry.icon} className="h-4 w-4" />
              <span className="flex-1 text-left">{entry.label}</span>
              {entry.key === "orders" && newCount > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[7.5px] font-bold",
                    view === entry.key ? "bg-clay text-white" : "bg-clay/90 text-white"
                  )}
                >
                  {newCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-3 pb-3">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
            <p className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.13em] text-gold">
              <span className={`h-1.5 w-1.5 rounded-full ${shared ? "bg-gold pulse-dot" : "bg-gold"}`} />
              {shared ? "Live database" : "Local mode"}
            </p>
            <p className="mt-1.5 text-[8.5px] leading-relaxed text-silk/45">
              {shared
                ? "Orders from every device are saved to Supabase and synced here automatically."
                : "Orders are saved in this browser. Connect Supabase to collect from every device."}
            </p>
            {shared && !savedInBrowser && (
              <p className="mt-1.5 rounded bg-gold/15 px-1.5 py-1 text-[7.5px] leading-relaxed text-gold">
                Built into the shop: every customer order is saved here.
              </p>
            )}
            <button
              type="button"
              onClick={() => setView("settings")}
              className="mt-2 inline-flex items-center gap-1 text-[8.5px] font-semibold text-silk/75 hover:text-gold"
            >
              Open settings
              <Icon name="arrow-right" className="h-2.5 w-2.5" />
            </button>
          </div>

          <a
            href="#top"
            className="mt-2.5 flex items-center gap-2 rounded-lg px-3 py-2.5 text-[10px] font-medium text-silk/55 transition-colors hover:bg-white/[0.06] hover:text-silk"
          >
            <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
            View the shop
          </a>
          <button
            type="button"
            onClick={() => {
              try {
                sessionStorage.removeItem(ADMIN_SESSION_KEY);
              } catch {
                // ignore
              }
              setAuthed(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-[10px] font-medium text-silk/55 transition-colors hover:bg-white/[0.06] hover:text-silk"
          >
            <Icon name="logout" className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[236px]">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open dashboard menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink"
          >
            <Icon name="menu" className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-ink">{activeNav.label}</span>
            {newCount > 0 && (
              <span className="rounded-full bg-clay px-1.5 py-0.5 text-[7.5px] font-bold text-white">{newCount} new</span>
            )}
          </div>
          <a href="#top" className="text-[9px] font-semibold text-clay">
            View shop
          </a>
        </div>

        <div className="mx-auto w-full max-w-[1260px] px-3.5 py-4 sm:px-5 sm:py-5 lg:px-7 lg:py-6">
          <div className="mb-4 hidden items-center justify-between gap-3 rounded-xl border border-line bg-white/60 px-4 py-2.5 lg:flex">
            <p className="flex items-center gap-2 text-[9.5px] text-muted">
              <Icon name="grid" className="h-3.5 w-3.5 text-clay" />
              {activeNav.label}
              <span className="text-muted/40">/</span>
              <span className="text-ink">Easy Silk Route BD</span>
            </p>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-silk px-2.5 py-1 text-[8.5px] font-semibold text-ink">
                <span className={`h-1.5 w-1.5 rounded-full ${shared ? "bg-forest" : "bg-gold"}`} />
                {shared ? `Live orders · ${syncing ? "syncing…" : lastSync ? `synced ${lastSync}` : "connected"}` : "This device only"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-silk px-2.5 py-1 text-[8.5px] font-semibold text-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-clay" />
                {orders.length} orders
              </span>
              <span className="text-[8.5px] text-muted">
                Value {formatBDT(orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0))}
              </span>
              <a href="#top" className="text-[9px] font-semibold text-clay hover:text-ink">
                View shop ↗
              </a>
            </div>
          </div>

          {view === "dashboard" && (
            <DashboardView
              orders={orders}
              onOpenOrder={setActiveOrder}
              onViewOrders={() => setView("orders")}
              onViewProducts={() => setView("products")}
            />
          )}
          {view === "orders" && (
            <OrdersView
              orders={orders}
              onOpenOrder={setActiveOrder}
              onStatusChange={handleStatus}
              onDeleteOrders={handleDeleteMany}
              onExport={handleExport}
            />
          )}
          {view === "customers" && <CustomersView orders={orders} />}
          {view === "products" && <ProductsView orders={orders} onOpenOrders={() => setView("orders")} />}
          {view === "settings" && (
            <SettingsView
              orders={orders}
              onExportCsv={handleExport}
              onBackup={() => {
                downloadJsonBackup(orders);
                notify("Backup downloaded");
              }}
              onRestoreDemo={() => {
                refresh(restoreDemoOrders());
                notify("Sample orders restored");
              }}
              onRemoveDemo={handleRemoveDemo}
              onClearAll={handleClearAll}
              onSync={handleSync}
            />
          )}

          <p className="mt-6 border-t border-line pt-3 text-[8px] text-muted/70">
            Easy Silk Route BD · Order desk · Store support WhatsApp {SHOP_CONTACT.phoneDisplay}
          </p>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] flex lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <div className="absolute inset-0 bg-ink-deep/50" onClick={() => setMenuOpen(false)} />
          <aside className="relative flex h-full w-[260px] flex-col bg-ink-deep p-4 text-silk">
            <div className="flex items-center justify-between">
              <Logo light compact />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close dashboard menu"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-silk"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-5 flex-1 space-y-1">
              {NAV.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => {
                    setView(entry.key);
                    setMenuOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[11px] font-medium",
                    view === entry.key ? "bg-silk text-ink" : "text-silk/65 hover:bg-white/[0.06]"
                  )}
                >
                  <Icon name={entry.icon} className="h-4 w-4" />
                  <span className="flex-1 text-left">{entry.label}</span>
                  {entry.key === "orders" && newCount > 0 && (
                    <span className="rounded-full bg-clay px-1.5 py-0.5 text-[7.5px] font-bold text-white">{newCount}</span>
                  )}
                </button>
              ))}
            </nav>
            <a href="#top" className="mt-3 rounded-lg border border-white/10 px-3 py-2.5 text-center text-[10px] font-semibold text-silk/70">
              View the shop
            </a>
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem(ADMIN_SESSION_KEY);
                } catch {
                  // ignore
                }
                setAuthed(false);
                setMenuOpen(false);
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-[10px] font-medium text-silk/55"
            >
              <Icon name="logout" className="h-3.5 w-3.5" />
              Sign out
            </button>
          </aside>
        </div>
      )}

      {activeOrder && (
        <OrderDetail
          order={activeOrder}
          onClose={() => setActiveOrder(null)}
          onStatusChange={handleStatus}
          onSaveNotes={handleNotes}
          onDelete={handleDelete}
          onPrint={(order) => {
            printInvoice(order);
            notify("Invoice opened for printing");
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-in fixed bottom-4 left-1/2 z-[95] -translate-x-1/2 rounded-full border border-white/10 bg-ink px-4 py-2.5 text-[10px] font-medium text-white shadow-xl"
        >
          <span className="mr-1.5 text-gold">✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}
