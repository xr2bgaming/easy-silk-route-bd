import { useMemo, useState } from "react";
import {
  ORDER_STATUSES,
  formatOrderDate,
  orderItemCount,
  type AdminOrder,
  type OrderStatus,
} from "../../data/orders";
import { formatBDT } from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";
import { AdminButton, AdminPageHeader, EmptyState, StatusBadge } from "./shared";

type OrdersViewProps = {
  orders: AdminOrder[];
  onOpenOrder: (order: AdminOrder) => void;
  onStatusChange: (order: AdminOrder, status: OrderStatus) => void;
  onDeleteOrders: (ids: string[]) => void;
  onExport: () => void;
};

type DateFilter = "all" | "today" | "7" | "30";
type SortKey = "newest" | "oldest" | "highest" | "lowest";

export function OrdersView({ orders, onOpenOrder, onStatusChange, onDeleteOrders, onExport }: OrdersViewProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.length };
    ORDER_STATUSES.forEach((entry) => {
      map[entry.value] = orders.filter((order) => order.status === entry.value).length;
    });
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const startOfToday = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime();

    const result = orders.filter((order) => {
      const matchesStatus = status === "all" || order.status === status;
      const matchesQuery =
        !normalized ||
        `${order.id} ${order.customer.name} ${order.customer.phone} ${order.customer.district} ${order.lines.map((line) => line.name).join(" ")}`
          .toLowerCase()
          .includes(normalized);
      const age = Date.now() - new Date(order.createdAt).getTime();
      const matchesDate =
        dateFilter === "all" ||
        (dateFilter === "today" && new Date(order.createdAt).getTime() >= startOfToday) ||
        (dateFilter === "7" && age <= 7 * 86400000) ||
        (dateFilter === "30" && age <= 30 * 86400000);
      return matchesStatus && matchesQuery && matchesDate;
    });

    return [...result].sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "highest") return b.total - a.total;
      if (sort === "lowest") return a.total - b.total;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [orders, query, status, dateFilter, sort]);

  const filteredValue = filtered.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0);
  const filteredIds = filtered.map((order) => order.id);
  const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selected.includes(id));

  const toggleSelect = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]
    );
  };

  const toggleSelectAll = () => {
    setSelected(allSelected ? [] : filteredIds);
  };

  const deleteSelected = () => {
    if (selected.length === 0) return;
    if (!window.confirm(`Delete ${selected.length} selected ${selected.length === 1 ? "order" : "orders"}?\n\nThis cannot be undone. Export a CSV first if you need a record.`)) return;
    onDeleteOrders(selected);
    setSelected([]);
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        eyebrow="Orders"
        title="Every order, in one place."
        description="Search, filter and move each order through confirmation, packing and delivery. Click a row for the full customer and payment detail."
        actions={
          <>
            <AdminButton icon="download" onClick={onExport}>
              Export CSV
            </AdminButton>
            <AdminButton icon="trash" tone="danger" onClick={deleteSelected}>
              Delete selected{selected.length > 0 ? ` (${selected.length})` : ""}
            </AdminButton>
            <AdminButton icon="refresh" onClick={() => window.location.reload()}>
              Refresh
            </AdminButton>
          </>
        }
      />

      <div className="rounded-xl border border-line bg-white/70 p-3 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[320px]">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search order ID, name, phone…"
              aria-label="Search orders"
              className="w-full rounded-lg border border-line bg-paper py-2 pl-9 pr-3 text-[10.5px] text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="order-date" className="sr-only">
              Date range
            </label>
            <select
              id="order-date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value as DateFilter)}
              className="rounded-lg border border-line bg-paper px-2.5 py-2 text-[10px] font-medium text-ink focus:border-forest focus:outline-none"
            >
              <option value="all">All time</option>
              <option value="today">Today</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
            <label htmlFor="order-sort" className="sr-only">
              Sort orders
            </label>
            <select
              id="order-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="rounded-lg border border-line bg-paper px-2.5 py-2 text-[10px] font-medium text-ink focus:border-forest focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest value</option>
              <option value="lowest">Lowest value</option>
            </select>
          </div>
        </div>

        <div className="hide-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setStatus("all")}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold transition-colors",
              status === "all" ? "border-ink bg-ink text-white" : "border-line bg-paper text-muted hover:border-ink/40"
            )}
          >
            All
            <span className={cn("rounded-full px-1 text-[7.5px]", status === "all" ? "bg-white/15" : "bg-silk")}>{counts.all}</span>
          </button>
          {ORDER_STATUSES.map((entry) => (
            <button
              key={entry.value}
              type="button"
              onClick={() => setStatus(entry.value)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold transition-colors",
                status === entry.value ? "border-ink bg-ink text-white" : "border-line bg-paper text-muted hover:border-ink/40"
              )}
            >
              {entry.label}
              <span className={cn("rounded-full px-1 text-[7.5px]", status === entry.value ? "bg-white/15" : "bg-silk")}>
                {counts[entry.value] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-white/70 px-3 py-2 text-[9.5px] text-muted">
        <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleSelectAll}
            aria-label="Select all visible orders"
            className="h-3.5 w-3.5 accent-[#12372C]"
          />
          Select all visible ({filtered.length})
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={deleteSelected}
            disabled={selected.length === 0}
            className="inline-flex items-center gap-1 rounded-full border border-clay/25 bg-clay/5 px-2.5 py-1 text-[9px] font-semibold text-clay transition-colors hover:bg-clay/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="trash" className="h-3 w-3" />
            Delete selected ({selected.length})
          </button>
          {!confirmDeleteAll ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteAll(true)}
              className="text-[9px] font-semibold text-muted underline decoration-line underline-offset-2 hover:text-clay"
            >
              Delete all shown
            </button>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="text-[9px] font-medium text-clay">Delete {filtered.length} orders?</span>
              <button
                type="button"
                onClick={() => {
                  onDeleteOrders(filteredIds);
                  setSelected([]);
                  setConfirmDeleteAll(false);
                }}
                className="rounded-full bg-clay px-2 py-1 text-[8.5px] font-bold text-white hover:bg-clay-dark"
              >
                Yes, delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteAll(false)}
                className="rounded-full border border-line px-2 py-1 text-[8.5px] font-semibold text-muted"
              >
                Cancel
              </button>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[9.5px] text-muted">
        <p>
          <span className="font-semibold text-ink">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "order" : "orders"} shown
          {query && <> for “{query}”</>}
        </p>
        <p>
          Value: <span className="font-semibold text-ink">{formatBDT(filteredValue)}</span> (excl. cancelled)
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="bag"
          title="No orders match this view"
          text="Try clearing the search, choosing a different status, or widening the date range."
          action={
            <AdminButton
              tone="primary"
              onClick={() => {
                setQuery("");
                setStatus("all");
                setDateFilter("all");
              }}
            >
              Reset filters
            </AdminButton>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-line bg-white/70 lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-silk/60 text-[8px] uppercase tracking-[0.11em] text-muted">
                  <th className="w-8 px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all orders"
                      className="h-3 w-3 accent-[#12372C]"
                    />
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold">Order</th>
                  <th className="px-3 py-2.5 font-semibold">Customer</th>
                  <th className="px-3 py-2.5 font-semibold">Items</th>
                  <th className="px-3 py-2.5 font-semibold">Payment</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Total</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="cursor-pointer transition-colors hover:bg-silk/40"
                    onClick={() => onOpenOrder(order)}
                  >
                    <td className="px-3 py-2.5" onClick={(event) => event.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.includes(order.id)}
                        onChange={() => toggleSelect(order.id)}
                        aria-label={`Select order ${order.id}`}
                        className="h-3 w-3 accent-[#12372C]"
                      />
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="text-[10px] font-semibold text-ink">{order.id}</p>
                      <p className="mt-0.5 text-[8px] text-muted">{formatOrderDate(order.createdAt)}</p>
                      {order.isDemo && (
                        <span className="mt-0.5 inline-block rounded bg-silk px-1 py-0.5 text-[6.5px] font-bold uppercase tracking-wide text-muted">
                          Sample
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-[10px] font-medium text-ink">{order.customer.name}</p>
                      <p className="mt-0.5 text-[8px] text-muted">
                        {order.customer.phone} · {order.customer.district}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-[9.5px] text-ink">{orderItemCount(order)} items</p>
                      <p className="mt-0.5 max-w-[130px] truncate text-[8px] text-muted">
                        {order.lines.map((line) => line.name).join(", ")}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="rounded-full border border-line bg-paper px-1.5 py-0.5 text-[8px] font-medium text-muted">
                        {order.customer.payment === "cod" ? "Cash on delivery" : "bKash"}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right text-[10px] font-semibold text-ink">
                      {formatBDT(order.total)}
                    </td>
                    <td className="px-3 py-2.5" onClick={(event) => event.stopPropagation()}>
                      <select
                        value={order.status}
                        onChange={(event) => onStatusChange(order, event.target.value as OrderStatus)}
                        aria-label={`Status for ${order.id}`}
                        className={cn(
                          "cursor-pointer rounded-full border px-2 py-1 text-[8.5px] font-semibold uppercase tracking-wide focus:outline-none",
                          order.status === "new" && "border-clay/25 bg-clay/10 text-clay",
                          order.status === "confirmed" && "border-forest/25 bg-forest/10 text-forest",
                          order.status === "packed" && "border-gold/40 bg-gold/15 text-[#7a5a1f]",
                          order.status === "shipped" && "border-ink/20 bg-ink/10 text-ink",
                          order.status === "delivered" && "border-[#3f7a5c]/30 bg-[#3f7a5c]/10 text-[#2f664b]",
                          order.status === "cancelled" && "border-line bg-silk text-muted"
                        )}
                      >
                        {ORDER_STATUSES.map((entry) => (
                          <option key={entry.value} value={entry.value}>
                            {entry.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenOrder(order);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2 py-1 text-[8.5px] font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-silk"
                      >
                        <Icon name="eye" className="h-3 w-3" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-2.5 lg:hidden">
            {filtered.map((order) => (
              <div key={order.id} className="rounded-xl border border-line bg-white/70 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <button type="button" onClick={() => onOpenOrder(order)} className="flex items-start gap-2 text-left">
                    <input
                      type="checkbox"
                      checked={selected.includes(order.id)}
                      onChange={() => toggleSelect(order.id)}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Select order ${order.id}`}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#12372C]"
                    />
                    <p className="text-[10.5px] font-semibold text-ink">{order.id}</p>
                    <p className="mt-0.5 text-[8.5px] text-muted">{formatOrderDate(order.createdAt)}</p>
                  </button>
                  <StatusBadge status={order.status} />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-ink">{order.customer.name}</p>
                    <p className="mt-0.5 truncate text-[8.5px] text-muted">
                      {order.customer.phone} · {order.customer.district}
                    </p>
                  </div>
                  <p className="shrink-0 text-[11px] font-semibold text-ink">{formatBDT(order.total)}</p>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <select
                    value={order.status}
                    onChange={(event) => onStatusChange(order, event.target.value as OrderStatus)}
                    aria-label={`Status for ${order.id}`}
                    className="rounded-lg border border-line bg-paper px-2 py-1.5 text-[9px] font-medium text-ink focus:outline-none"
                  >
                    {ORDER_STATUSES.map((entry) => (
                      <option key={entry.value} value={entry.value}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete order ${order.id}? This cannot be undone.`)) {
                          onDeleteOrders([order.id]);
                        }
                      }}
                      aria-label={`Delete order ${order.id}`}
                      className="inline-flex items-center justify-center rounded-full border border-clay/25 bg-clay/5 p-1.5 text-clay"
                    >
                      <Icon name="trash" className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenOrder(order)}
                      className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[8.5px] font-semibold text-white"
                    >
                      <Icon name="eye" className="h-3 w-3" />
                      View order
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="rounded-lg bg-silk/70 px-3 py-2 text-[8.5px] leading-relaxed text-muted">
        <Icon name="edit" className="mr-1 inline h-3 w-3" />
        Status changes and internal notes are saved in this browser. To see orders from every device,
        connect the optional Supabase database — see <span className="font-mono">ORDER-DASHBOARD.md</span>.
      </p>
    </div>
  );
}
