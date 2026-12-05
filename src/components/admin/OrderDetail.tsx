import { useEffect, useState } from "react";
import {
  ORDER_STATUSES,
  STATUS_META,
  formatOrderDate,
  orderItemCount,
  whatsappNumber,
  type AdminOrder,
  type OrderStatus,
} from "../../data/orders";
import { SHOP_CONTACT, formatBDT } from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";
import { StatusBadge } from "./shared";

type OrderDetailProps = {
  order: AdminOrder;
  onClose: () => void;
  onStatusChange: (order: AdminOrder, status: OrderStatus) => void;
  onSaveNotes: (order: AdminOrder, notes: string) => void;
  onDelete: (order: AdminOrder) => void;
  onPrint: (order: AdminOrder) => void;
};

export function OrderDetail({ order, onClose, onStatusChange, onSaveNotes, onDelete, onPrint }: OrderDetailProps) {
  const [notes, setNotes] = useState(order.notes);
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setNotes(order.notes);
    setNoteSaved(false);
  }, [order.id, order.notes]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const customerWaMessage = encodeURIComponent(
    `Hello ${order.customer.name}, this is Easy Silk Route BD about your order ${order.id} (${formatBDT(order.total)}).`
  );

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center overflow-y-auto bg-ink-deep/60 p-0 backdrop-blur-sm sm:items-start sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-order-title"
        className="hero-rise my-0 w-full max-w-[960px] overflow-hidden rounded-t-[1.2rem] bg-paper shadow-2xl sm:my-6 sm:rounded-[1.2rem]"
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-md sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="admin-order-title" className="text-[14px] font-semibold text-ink">
                {order.id}
              </h2>
              <StatusBadge status={order.status} />
              {order.isDemo && (
                <span className="rounded bg-silk px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wide text-muted">
                  Sample order
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[9px] text-muted">
              Placed {formatOrderDate(order.createdAt, true)} · {orderItemCount(order)} items ·{" "}
              {formatBDT(order.total)}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPrint(order)}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1.5 text-[9px] font-semibold text-ink hover:border-ink/40"
            >
              <Icon name="print" className="h-3 w-3" />
              Invoice
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order detail"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink hover:bg-silk"
            >
              <Icon name="close" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="max-h-[78vh] overflow-y-auto">
          <div className="border-b border-line px-4 py-3 sm:px-5">
            <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted">Update status</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ORDER_STATUSES.map((entry) => (
                <button
                  key={entry.value}
                  type="button"
                  onClick={() => onStatusChange(order, entry.value)}
                  aria-pressed={order.status === entry.value}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[9px] font-semibold transition-colors",
                    order.status === entry.value
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink hover:border-ink/40 hover:bg-silk"
                  )}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[8.5px] text-muted">{STATUS_META[order.status].helper}</p>
          </div>

          <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-3">
              <section className="rounded-xl border border-line bg-white/70">
                <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
                  <h3 className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Items</h3>
                  <span className="text-[8.5px] text-muted">{orderItemCount(order)} pieces</span>
                </div>
                <div className="divide-y divide-line/70">
                  {order.lines.map((line, index) => (
                    <div key={`${line.name}-${index}`} className="flex items-center gap-2.5 px-3.5 py-2.5">
                      {line.image ? (
                        <img src={line.image} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover" />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-silk text-muted">
                          <Icon name="bag" className="h-4 w-4" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold text-ink">{line.name}</p>
                        <p className="mt-0.5 text-[8.5px] text-muted">
                          {line.option ? `${line.option} · ` : ""}Qty {line.qty} × {formatBDT(line.price)}
                        </p>
                      </div>
                      <p className="shrink-0 text-[10px] font-semibold text-ink">{formatBDT(line.price * line.qty)}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-1 border-t border-line px-3.5 py-2.5 text-[9px] text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-ink">{formatBDT(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-forest">
                      <span>Discount</span>
                      <span>−{formatBDT(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="text-ink">{order.shipping === 0 ? "Free" : formatBDT(order.shipping)}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-1.5 text-[11px] font-semibold text-ink">
                    <span>Total</span>
                    <span>{formatBDT(order.total)}</span>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-line bg-white/70 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Internal note</h3>
                  {noteSaved && <span className="text-[8px] font-semibold text-forest">Saved</span>}
                </div>
                <textarea
                  value={notes}
                  onChange={(event) => {
                    setNotes(event.target.value);
                    setNoteSaved(false);
                  }}
                  rows={3}
                  placeholder="Courier details, substitution, follow-up…"
                  aria-label="Internal order note"
                  className="mt-2 w-full resize-none rounded-lg border border-line bg-paper px-2.5 py-2 text-[10px] leading-relaxed text-ink placeholder:text-muted/55 focus:border-forest focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSaveNotes(order, notes);
                    setNoteSaved(true);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[9px] font-semibold text-white hover:bg-forest"
                >
                  <Icon name="check" className="h-3 w-3" />
                  Save note
                </button>
              </section>

              <section className="rounded-xl border border-line bg-white/70 p-3.5">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Timeline</h3>
                <ol className="mt-2 space-y-2.5">
                  {order.timeline.map((entry, index) => (
                    <li key={`${entry.at}-${index}`} className="flex gap-2.5">
                      <span className="relative mt-1 flex h-3 w-3 shrink-0 items-center justify-center">
                        <span className="absolute inset-0 rounded-full bg-forest/10" />
                        <span className="h-1.5 w-1.5 rounded-full bg-forest" />
                      </span>
                      <div>
                        <p className="text-[9.5px] font-medium text-ink">{entry.label}</p>
                        <p className="text-[8px] text-muted">{formatOrderDate(entry.at, true)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <div className="space-y-3">
              <section className="rounded-xl border border-line bg-white/70 p-3.5">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Customer</h3>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">
                    {order.customer.name
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10.5px] font-semibold text-ink">{order.customer.name}</p>
                    <p className="text-[9px] text-muted">{order.customer.phone}</p>
                  </div>
                </div>
                {order.customer.email && (
                  <p className="mt-2 truncate text-[8.5px] text-muted">{order.customer.email}</p>
                )}
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <a
                    href={`https://wa.me/${whatsappNumber(order.customer.phone)}?text=${customerWaMessage}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-forest px-2 py-1.5 text-[8.5px] font-semibold text-white hover:bg-ink"
                  >
                    <Icon name="whatsapp" className="h-3 w-3" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-paper px-2 py-1.5 text-[8.5px] font-semibold text-ink hover:bg-silk"
                  >
                    <Icon name="phone" className="h-3 w-3" />
                    Call
                  </a>
                </div>
              </section>

              <section className="rounded-xl border border-line bg-white/70 p-3.5">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Delivery address</h3>
                <p className="mt-2 text-[9.5px] leading-relaxed text-ink">
                  {order.customer.address}
                  {order.customer.city ? `, ${order.customer.city}` : ""}
                  <br />
                  {order.customer.district}
                </p>
                <div className="mt-2.5 flex items-center justify-between border-t border-line pt-2 text-[8.5px]">
                  <span className="text-muted">Payment</span>
                  <span className="font-semibold text-ink">
                    {order.customer.payment === "cod" ? "Cash on delivery" : "bKash"}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[8.5px]">
                  <span className="text-muted">Delivery</span>
                  <span className="font-semibold text-ink">
                    {order.shipping === 0 ? "Free" : formatBDT(order.shipping)}
                  </span>
                </div>
              </section>

              {order.customer.notes && (
                <section className="rounded-xl border border-gold/30 bg-gold/10 p-3.5">
                  <h3 className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#7a5a1f]">
                    <Icon name="gift" className="h-3 w-3" />
                    Customer note
                  </h3>
                  <p className="mt-1.5 text-[9.5px] leading-relaxed text-[#5f4719]">{order.customer.notes}</p>
                </section>
              )}

              <section className="rounded-xl border border-line bg-white/70 p-3.5">
                <h3 className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Store</h3>
                <p className="mt-1.5 text-[8.5px] leading-relaxed text-muted">
                  {SHOP_CONTACT.address}
                  <br />
                  {SHOP_CONTACT.phoneDisplay}
                </p>
                <div className="mt-2 rounded-lg bg-silk px-2 py-1.5 text-[8px] leading-relaxed text-muted">
                  If this order came through WhatsApp, check the chat for a screenshot of the customer
                  payment before marking it confirmed.
                </div>
              </section>

              <button
                type="button"
                onClick={() => onDelete(order)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-clay/25 px-3 py-2 text-[9px] font-semibold text-clay transition-colors hover:bg-clay/5"
              >
                <Icon name="trash" className="h-3 w-3" />
                Delete order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
