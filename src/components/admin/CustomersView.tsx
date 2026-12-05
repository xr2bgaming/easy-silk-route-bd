import { useMemo, useState } from "react";
import {
  formatOrderDate,
  isRevenueOrder,
  whatsappNumber,
  type AdminOrder,
} from "../../data/orders";
import { formatBDT } from "../../data/shop";
import { Icon } from "../Icons";
import { AdminPageHeader, EmptyState } from "./shared";

type Customer = {
  name: string;
  phone: string;
  email: string;
  district: string;
  orders: number;
  spent: number;
  lastOrder: string;
  lastOrderId: string;
};

export function CustomersView({ orders }: { orders: AdminOrder[] }) {
  const [query, setQuery] = useState("");

  const customers = useMemo(() => {
    const map = new Map<string, Customer>();
    orders.forEach((order) => {
      const key = order.customer.phone.replace(/\D/g, "") || order.customer.name.toLowerCase();
      const current = map.get(key) ?? {
        name: order.customer.name,
        phone: order.customer.phone,
        email: order.customer.email,
        district: order.customer.district,
        orders: 0,
        spent: 0,
        lastOrder: order.createdAt,
        lastOrderId: order.id,
      };
      current.orders += 1;
      if (isRevenueOrder(order)) current.spent += order.total;
      if (order.createdAt > current.lastOrder) {
        current.lastOrder = order.createdAt;
        current.lastOrderId = order.id;
      }
      map.set(key, current);
    });
    return [...map.values()].sort((a, b) => b.spent - a.spent || b.orders - a.orders);
  }, [orders]);

  const filtered = customers.filter((customer) => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return true;
    return `${customer.name} ${customer.phone} ${customer.district} ${customer.email}`
      .toLowerCase()
      .includes(normalized);
  });

  const repeatCustomers = customers.filter((customer) => customer.orders > 1).length;
  const totalSpent = customers.reduce((sum, customer) => sum + customer.spent, 0);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        eyebrow="Customers"
        title="The people behind the orders."
        description="Everyone who has ordered, with contact details and lifetime value. Reach them on WhatsApp with one tap."
      />

      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-line bg-white/70 p-3.5">
          <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">Customers</p>
          <p className="mt-1.5 font-display text-[26px] leading-none text-ink">{customers.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-white/70 p-3.5">
          <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">Repeat buyers</p>
          <p className="mt-1.5 font-display text-[26px] leading-none text-ink">{repeatCustomers}</p>
        </div>
        <div className="rounded-xl border border-line bg-white/70 p-3.5">
          <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">Lifetime value</p>
          <p className="mt-1.5 font-display text-[26px] leading-none text-ink">{formatBDT(totalSpent)}</p>
        </div>
      </div>

      <div className="relative max-w-[360px]">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, phone or city…"
          aria-label="Search customers"
          className="w-full rounded-lg border border-line bg-white/70 py-2 pl-9 pr-3 text-[10.5px] text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="users" title="No customers found" text="Customers appear here once they place their first order." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-white/70">
          <div className="hidden grid-cols-[1.4fr_1fr_0.6fr_0.8fr_0.8fr] gap-3 border-b border-line bg-silk/60 px-4 py-2.5 text-[8px] uppercase tracking-[0.11em] text-muted md:grid">
            <span className="font-semibold">Customer</span>
            <span className="font-semibold">Contact</span>
            <span className="text-center font-semibold">Orders</span>
            <span className="text-right font-semibold">Spent</span>
            <span className="text-right font-semibold">Last order</span>
          </div>
          <div className="divide-y divide-line/70">
            {filtered.map((customer) => (
              <div
                key={`${customer.phone}-${customer.name}`}
                className="grid gap-2 px-3.5 py-3 md:grid-cols-[1.4fr_1fr_0.6fr_0.8fr_0.8fr] md:items-center md:gap-3 md:py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest/10 text-[9px] font-bold text-forest">
                    {customer.name
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-ink">{customer.name}</p>
                    <p className="text-[8.5px] text-muted">{customer.district}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 md:block">
                  <p className="text-[9px] text-muted">{customer.phone}</p>
                  <a
                    href={`https://wa.me/${whatsappNumber(customer.phone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-forest/10 px-1.5 py-0.5 text-[7.5px] font-semibold text-forest hover:bg-forest/20 md:ml-1"
                  >
                    <Icon name="whatsapp" className="h-2.5 w-2.5" />
                    Chat
                  </a>
                </div>
                <p className="text-[9px] text-muted md:text-center">
                  <span className="md:hidden">Orders: </span>
                  <span className="font-semibold text-ink">{customer.orders}</span>
                </p>
                <p className="text-[10px] font-semibold text-ink md:text-right">{formatBDT(customer.spent)}</p>
                <p className="text-[8.5px] text-muted md:text-right">
                  {formatOrderDate(customer.lastOrder)}
                  <br />
                  <span className="font-mono text-[7.5px]">{customer.lastOrderId}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
