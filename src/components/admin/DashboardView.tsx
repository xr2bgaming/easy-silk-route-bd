import {
  ORDER_STATUSES,
  STATUS_META,
  formatOrderDate,
  isRevenueOrder,
  orderItemCount,
  type AdminOrder,
} from "../../data/orders";
import { PRODUCTS, formatBDT } from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";
import { AdminPageHeader, StatCard, StatusBadge } from "./shared";

type DashboardViewProps = {
  orders: AdminOrder[];
  onOpenOrder: (order: AdminOrder) => void;
  onViewOrders: () => void;
  onViewProducts: () => void;
};

function compactBDT(value: number): string {
  if (value >= 100000) return `৳${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `৳${(value / 1000).toFixed(1)}k`;
  return formatBDT(value);
}

export function DashboardView({ orders, onOpenOrder, onViewOrders, onViewProducts }: DashboardViewProps) {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  const revenueOrders = orders.filter(isRevenueOrder);
  const revenue = revenueOrders.reduce((sum, order) => sum + order.total, 0);
  const liveOrders = orders.filter((order) => ["new", "confirmed", "packed", "shipped"].includes(order.status));
  const newOrders = orders.filter((order) => order.status === "new");
  const todaysOrders = orders.filter((order) => new Date(order.createdAt).getTime() >= startOfToday);
  const avgOrder = revenueOrders.length > 0 ? Math.round(revenue / revenueOrders.length) : 0;

  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(startOfToday - (6 - index) * 86400000);
    const key = date.toDateString();
    const total = orders
      .filter((order) => order.status !== "cancelled" && new Date(order.createdAt).toDateString() === key)
      .reduce((sum, order) => sum + order.total, 0);
    return {
      label: new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(date),
      total,
      date: `${date.getDate()}/${date.getMonth() + 1}`,
    };
  });
  const maxDay = Math.max(...days.map((day) => day.total), 1);

  const productSales = new Map<string, { name: string; qty: number; revenue: number; image: string }>();
  orders
    .filter((order) => order.status !== "cancelled")
    .forEach((order) =>
      order.lines.forEach((line) => {
        const current = productSales.get(line.name) ?? {
          name: line.name,
          qty: 0,
          revenue: 0,
          image: line.image,
        };
        current.qty += line.qty;
        current.revenue += line.qty * line.price;
        productSales.set(line.name, current);
      })
    );
  const topProducts = [...productSales.values()].sort((a, b) => b.qty - a.qty).slice(0, 4);

  const lowStock = PRODUCTS.filter((product) => product.stock <= 8).sort((a, b) => a.stock - b.stock);
  const recent = orders.slice(0, 6);
  const maxStatus = Math.max(...ORDER_STATUSES.map((status) => orders.filter((order) => order.status === status.value).length), 1);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Overview"
        title="Good to see you."
        description="A live picture of what is selling, what needs packing and what should be ordered next."
        actions={
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 py-2 text-[9px] font-medium text-muted">
              <Icon name="calendar" className="h-3 w-3" />
              {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(today)}
            </span>
            <button
              type="button"
              onClick={onViewOrders}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-forest"
            >
              <Icon name="bag" className="h-3.5 w-3.5" />
              Manage orders
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
        <StatCard label="Order value" value={compactBDT(revenue)} hint={`${revenueOrders.length} fulfilled / in progress`} icon="tag" accent />
        <StatCard label="Orders" value={String(orders.length)} hint={`${todaysOrders.length} placed today`} icon="bag" />
        <StatCard label="Needs action" value={String(liveOrders.length)} hint={`${newOrders.length} new · awaiting confirmation`} icon="shield" />
        <StatCard label="Average order" value={compactBDT(avgOrder)} hint="Across confirmed orders" icon="star" />
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-xl border border-line bg-white/70 p-4 sm:p-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[11.5px] font-semibold text-ink">Sales, last 7 days</h2>
              <p className="mt-0.5 text-[9px] text-muted">Cancelled orders excluded</p>
            </div>
            <span className="rounded-full bg-silk px-2 py-1 text-[8.5px] font-semibold text-ink">
              {compactBDT(days.reduce((sum, day) => sum + day.total, 0))}
            </span>
          </div>

          <div className="mt-4 flex h-[170px] items-stretch gap-2 sm:gap-3">
            {days.map((day) => (
              <div key={day.label + day.date} className="group flex h-full flex-1 flex-col justify-end gap-1.5">
                <span className="text-center text-[7.5px] font-medium text-muted opacity-0 transition-opacity group-hover:opacity-100">
                  {day.total > 0 ? compactBDT(day.total) : "—"}
                </span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className={cn(
                      "w-full rounded-t-md transition-all duration-500",
                      day.total > 0 ? "bg-forest/80 group-hover:bg-clay" : "bg-silk"
                    )}
                    style={{ height: `${Math.max(4, (day.total / maxDay) * 100)}%` }}
                    title={`${day.date}: ${formatBDT(day.total)}`}
                  />
                </div>
                <span className="text-center text-[8px] font-medium text-muted">{day.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-white/70 p-4 sm:p-5">
          <h2 className="text-[11.5px] font-semibold text-ink">Order pipeline</h2>
          <p className="mt-0.5 text-[9px] text-muted">Where every order stands right now</p>
          <div className="mt-3.5 space-y-2.5">
            {ORDER_STATUSES.map((status) => {
              const count = orders.filter((order) => order.status === status.value).length;
              return (
                <div key={status.value}>
                  <div className="flex items-center justify-between text-[9.5px]">
                    <span className="flex items-center gap-1.5 font-medium text-ink">
                      <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_META[status.value].dot)} />
                      {status.label}
                    </span>
                    <span className="font-semibold text-muted">{count}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-silk">
                    <div
                      className={cn("h-full rounded-full", STATUS_META[status.value].dot)}
                      style={{ width: `${(count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="overflow-hidden rounded-xl border border-line bg-white/70">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <h2 className="text-[11.5px] font-semibold text-ink">Recent orders</h2>
              <p className="mt-0.5 text-[9px] text-muted">Click any order to see the full detail</p>
            </div>
            <button
              type="button"
              onClick={onViewOrders}
              className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-ink hover:text-clay"
            >
              View all
              <Icon name="arrow-right" className="h-3 w-3" />
            </button>
          </div>

          {recent.length === 0 ? (
            <div className="px-4 py-10 text-center text-[10.5px] text-muted">
              No orders yet. They will appear here as customers check out.
            </div>
          ) : (
            <div className="divide-y divide-line/80">
              {recent.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => onOpenOrder(order)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-silk/50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-silk text-ink">
                    <Icon name="bag" className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] font-semibold text-ink">{order.id}</span>
                      {order.isDemo && (
                        <span className="rounded bg-silk px-1 py-0.5 text-[6.5px] font-bold uppercase tracking-wide text-muted">
                          Sample
                        </span>
                      )}
                      <StatusBadge status={order.status} />
                    </span>
                    <span className="mt-0.5 block truncate text-[9px] text-muted">
                      {order.customer.name} · {order.customer.district} · {formatOrderDate(order.createdAt)}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[10.5px] font-semibold text-ink">{formatBDT(order.total)}</span>
                    <span className="block text-[8px] text-muted">
                      {orderItemCount(order)} {orderItemCount(order) === 1 ? "item" : "items"}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-3">
          <section className="rounded-xl border border-line bg-white/70 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[11.5px] font-semibold text-ink">Best sellers</h2>
              <Icon name="star" className="h-3.5 w-3.5 text-gold" />
            </div>
            <div className="mt-2.5 space-y-2">
              {topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center gap-2.5">
                  <span className="w-3 text-[9px] font-semibold text-muted">{index + 1}</span>
                  <img src={product.image} alt="" className="h-8 w-8 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9.5px] font-medium text-ink">{product.name}</p>
                    <p className="text-[8px] text-muted">{product.qty} sold</p>
                  </div>
                  <span className="shrink-0 text-[9px] font-semibold text-ink">{compactBDT(product.revenue)}</span>
                </div>
              ))}
              {topProducts.length === 0 && <p className="text-[9.5px] text-muted">No sales recorded yet.</p>}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white/70 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[11.5px] font-semibold text-ink">Low stock</h2>
              <button type="button" onClick={onViewProducts} className="text-[8.5px] font-semibold text-clay hover:underline">
                View products
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {lowStock.slice(0, 4).map((product) => (
                <div key={product.id} className="flex items-center gap-2.5">
                  <img src={product.image} alt="" className="h-8 w-8 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[9.5px] font-medium text-ink">{product.name}</p>
                    <p className="text-[8px] text-muted">{product.category}</p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-1.5 py-0.5 text-[7.5px] font-bold",
                      product.stock <= 6 ? "bg-clay/10 text-clay" : "bg-gold/20 text-[#7a5a1f]"
                    )}
                  >
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
