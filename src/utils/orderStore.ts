import {
  deleteOrderRemote,
  fetchRemoteOrders,
  pushOrderRemote,
  updateOrderRemote,
  backendConfigured,
} from "../data/backend";
import {
  ORDERS_KEY,
  SEED_FLAG,
  STATUS_META,
  makeDemoOrders,
  normalizeOrder,
  orderItemCount,
  formatOrderDate,
  type AdminOrder,
  type OrderStatus,
} from "../data/orders";
import { formatBDT } from "../data/shop";

export function loadOrders(): AdminOrder[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]") as unknown;
    const orders = Array.isArray(raw)
      ? raw.map(normalizeOrder).filter((order): order is AdminOrder => Boolean(order))
      : [];

    if (orders.length > 0) return sortOrders(orders);

    if (!localStorage.getItem(SEED_FLAG)) {
      const seeded = makeDemoOrders();
      persistOrders(seeded);
      localStorage.setItem(SEED_FLAG, "1");
      return seeded;
    }

    return [];
  } catch {
    return makeDemoOrders();
  }
}

export function persistOrders(orders: AdminOrder[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(sortOrders(orders).slice(0, 500)));
  } catch {
    // The dashboard keeps working in memory if storage is unavailable.
  }
}

export function sortOrders(orders: AdminOrder[]): AdminOrder[] {
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function saveOrder(order: AdminOrder): void {
  const orders = loadOrders().filter((entry) => entry.id !== order.id);
  persistOrders([order, ...orders]);
  void pushOrderRemote(order);
}

export function changeOrderStatus(order: AdminOrder, status: OrderStatus): AdminOrder {
  const updated: AdminOrder = {
    ...order,
    status,
    timeline:
      order.status === status
        ? order.timeline
        : [
            ...order.timeline,
            {
              at: new Date().toISOString(),
              label: `Status changed to ${STATUS_META[status].label}`,
            },
          ],
  };
  const orders = loadOrders().map((entry) => (entry.id === order.id ? updated : entry));
  persistOrders(orders);
  void updateOrderRemote(updated);
  return updated;
}

export function saveOrderNote(order: AdminOrder, notes: string): AdminOrder {
  const updated: AdminOrder = { ...order, notes };
  persistOrders(loadOrders().map((entry) => (entry.id === order.id ? updated : entry)));
  void updateOrderRemote(updated);
  return updated;
}

export function removeOrder(id: string): void {
  persistOrders(loadOrders().filter((entry) => entry.id !== id));
  void deleteOrderRemote(id);
}

/** Deletes several orders at once. Returns the remaining list. */
export function removeOrders(ids: string[]): AdminOrder[] {
  const idSet = new Set(ids);
  const remaining = loadOrders().filter((entry) => !idSet.has(entry.id));
  persistOrders(remaining);
  ids.forEach((id) => void deleteOrderRemote(id));
  return remaining;
}

export function removeDemoOrders(): AdminOrder[] {
  const remaining = loadOrders().filter((entry) => !entry.isDemo);
  persistOrders(remaining);
  try {
    localStorage.setItem(SEED_FLAG, "1");
  } catch {
    // ignore
  }
  return remaining;
}

export function clearAllOrders(): AdminOrder[] {
  persistOrders([]);
  try {
    localStorage.setItem(SEED_FLAG, "1");
  } catch {
    // ignore
  }
  return [];
}

export function restoreDemoOrders(): AdminOrder[] {
  const existing = loadOrders();
  const demo = makeDemoOrders();
  const merged = [...existing.filter((entry) => !entry.isDemo), ...demo];
  persistOrders(merged);
  return sortOrders(merged);
}

export async function syncOrdersFromServer(): Promise<AdminOrder[] | null> {
  if (!backendConfigured()) return null;
  const remote = await fetchRemoteOrders();
  if (!remote) return null;

  const local = loadOrders();
  const remoteIds = new Set(remote.map((order) => order.id));

  // Orders placed on this device but missing from the server (for example when the
  // database was connected after the sale) get uploaded on the next sync.
  const unsynced = local.filter((order) => !order.isDemo && !remoteIds.has(order.id));
  await Promise.all(unsynced.map((order) => pushOrderRemote(order)));

  const map = new Map<string, AdminOrder>();
  for (const order of local) map.set(order.id, order);
  for (const order of remote) {
    if (!order) continue;
    map.set(order.id, { ...order, isDemo: false });
  }
  for (const order of unsynced) map.set(order.id, order);

  const merged = sortOrders([...map.values()]);
  persistOrders(merged);
  return merged;
}

export function downloadJsonBackup(orders: AdminOrder[]): void {
  const blob = new Blob([JSON.stringify(orders, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `easy-silk-route-orders-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value: string | number): string {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function exportOrdersCsv(orders: AdminOrder[]): void {
  const header = [
    "Order ID",
    "Date",
    "Status",
    "Customer",
    "Phone",
    "Email",
    "Address",
    "District",
    "Items",
    "Payment",
    "Subtotal (BDT)",
    "Discount (BDT)",
    "Delivery (BDT)",
    "Total (BDT)",
    "Gift / notes",
  ];

  const rows = orders.map((order) => [
    order.id,
    formatOrderDate(order.createdAt, true),
    STATUS_META[order.status].label,
    order.customer.name,
    order.customer.phone,
    order.customer.email,
    `${order.customer.address}${order.customer.city ? `, ${order.customer.city}` : ""}`,
    order.customer.district,
    order.lines.map((line) => `${line.name}${line.option ? ` (${line.option})` : ""} x${line.qty}`).join(" | "),
    order.customer.payment === "cod" ? "Cash on delivery" : "bKash",
    order.subtotal,
    order.discount,
    order.shipping,
    order.total,
    order.customer.notes,
  ]);

  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `easy-silk-route-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function printInvoice(order: AdminOrder): void {
  const rows = order.lines
    .map(
      (line) => `
        <tr>
          <td>${line.name}${line.option ? `<br><span class="muted">${line.option}</span>` : ""}</td>
          <td class="center">${line.qty}</td>
          <td class="right">${formatBDT(line.price)}</td>
          <td class="right">${formatBDT(line.price * line.qty)}</td>
        </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Invoice ${order.id}</title>
<style>
  @page { margin: 18mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Arial, sans-serif; color: #12372c; margin: 0; font-size: 12px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #12372c; padding-bottom: 14px; }
  .brand { font-size: 20px; font-weight: 700; letter-spacing: 1px; }
  .tag { font-size: 9px; letter-spacing: 2px; color: #62746a; margin-top: 4px; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .muted { color: #62746a; font-size: 10px; }
  .grid { display: flex; gap: 28px; margin: 20px 0; }
  .grid > div { flex: 1; }
  .label { font-size: 8px; text-transform: uppercase; letter-spacing: 1.4px; color: #62746a; margin-bottom: 5px; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th { text-align: left; font-size: 8px; text-transform: uppercase; letter-spacing: 1px; color: #62746a; border-bottom: 1px solid #ded8ca; padding: 7px 5px; }
  td { padding: 8px 5px; border-bottom: 1px solid #eee8da; vertical-align: top; }
  .center { text-align: center; } .right { text-align: right; }
  .totals { width: 260px; margin-left: auto; margin-top: 12px; }
  .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
  .totals .grand { border-top: 2px solid #12372c; margin-top: 6px; padding-top: 8px; font-size: 15px; font-weight: 700; }
  .footer { margin-top: 26px; border-top: 1px solid #ded8ca; padding-top: 10px; font-size: 9px; color: #62746a; text-align: center; }
  .pill { display: inline-block; padding: 3px 9px; border-radius: 99px; background: #f4efe4; font-size: 9px; text-transform: uppercase; letter-spacing: 1px; }
</style></head>
<body>
  <div class="top">
    <div>
      <div class="brand">EASY SILK ROUTE BD</div>
      <div class="tag">HANDMADE IN BANGLADESH · SHOP</div>
      <div class="muted" style="margin-top:6px;">Banani, Dhaka · WhatsApp 01976733635</div>
    </div>
    <div style="text-align:right;">
      <h1>INVOICE</h1>
      <div class="muted">${order.id}</div>
      <div class="muted">${formatOrderDate(order.createdAt, true)}</div>
      <div class="pill" style="margin-top:6px;">${STATUS_META[order.status].label}</div>
    </div>
  </div>

  <div class="grid">
    <div>
      <div class="label">Customer</div>
      <strong>${order.customer.name}</strong><br>
      ${order.customer.phone}<br>
      ${order.customer.email || ""}
    </div>
    <div>
      <div class="label">Deliver to</div>
      ${order.customer.address}${order.customer.city ? `, ${order.customer.city}` : ""}<br>
      ${order.customer.district}
    </div>
    <div>
      <div class="label">Payment</div>
      ${order.customer.payment === "cod" ? "Cash on delivery" : "bKash"}
    </div>
  </div>

  <table>
    <thead><tr><th>Item</th><th class="center">Qty</th><th class="right">Price</th><th class="right">Total</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal</span><span>${formatBDT(order.subtotal)}</span></div>
    ${order.discount > 0 ? `<div><span>Discount</span><span>-${formatBDT(order.discount)}</span></div>` : ""}
    <div><span>Delivery</span><span>${order.shipping === 0 ? "Free" : formatBDT(order.shipping)}</span></div>
    <div class="grand"><span>Total</span><span>${formatBDT(order.total)}</span></div>
  </div>

  ${
    order.customer.notes
      ? `<div style="margin-top:18px;"><div class="label">Customer note</div>${order.customer.notes}</div>`
      : ""
  }
  ${
    order.notes
      ? `<div style="margin-top:10px;"><div class="label">Internal note</div>${order.notes}</div>`
      : ""
  }

  <div class="footer">
    Thank you for choosing Easy Silk Route BD. Each piece is handmade and hand-checked.<br>
    Questions? WhatsApp 01976733635 · hello@easysilkroutebd.com
  </div>
  <script>window.onload = function () { window.print(); };</script>
</body></html>`;

  const printWindow = window.open("", "_blank", "width=860,height=960");
  if (!printWindow) return;
  printWindow.document.write(html);
  printWindow.document.close();
}

export function orderCountLabel(order: AdminOrder): string {
  const count = orderItemCount(order);
  return `${count} ${count === 1 ? "item" : "items"}`;
}
