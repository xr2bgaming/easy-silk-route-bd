import { useEffect, useState, type FormEvent } from "react";
import {
  BD_DISTRICTS,
  DHAKA_SHIPPING,
  DHAKA_ZONE,
  FREE_SHIPPING_THRESHOLD,
  OUTSIDE_SHIPPING,
  SHOP_CONTACT,
  formatBDT,
  type CartLine,
  type CustomerDetails,
  type PlacedOrder,
  type Product,
} from "../../data/shop";
import { backendConfigured, pushOrderRemoteDetailed } from "../../data/backend";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";

type CheckoutLine = CartLine & { product: Product };

type CheckoutModalProps = {
  lines: CheckoutLine[];
  subtotal: number;
  discount: number;
  promoApplied: boolean;
  onClose: () => void;
  onPlaceOrder: (details: CustomerDetails, totals: { shipping: number; total: number }) => PlacedOrder;
};

const DISTRICTS = [...BD_DISTRICTS, "Other district"];

type FormState = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  district: string;
  notes: string;
  payment: "cod" | "bkash";
  gift: boolean;
};

const EMPTY_FORM: FormState = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  district: "Dhaka",
  notes: "",
  payment: "cod",
  gift: false,
};

export function CheckoutModal({ lines, subtotal, discount, promoApplied, onClose, onPlaceOrder }: CheckoutModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [dbState, setDbState] = useState<"idle" | "saving" | "saved" | "failed">("idle");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const insideDhaka = DHAKA_ZONE.includes(form.district);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : insideDhaka ? DHAKA_SHIPPING : OUTSIDE_SHIPPING;
  const total = subtotal - discount + shipping;
  const cartCount = lines.reduce((sum, line) => sum + line.qty, 0);
  const orderCount = order ? order.lines.reduce((sum, line) => sum + line.qty, 0) : 0;

  const openWhatsApp = () => {
    setSent(true);
    window.open(
      `https://wa.me/${SHOP_CONTACT.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const copyOrder = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const whatsappMessage = order
    ? [
        "Hello Easy Silk Route BD! I would like to confirm this order:",
        "",
        `Order: ${order.id}`,
        ...order.lines.map(
          (line) =>
            `• ${line.name}${line.option ? ` (${line.option})` : ""} × ${line.qty} — ${formatBDT(line.price * line.qty)}`
        ),
        "",
        `Subtotal: ${formatBDT(order.subtotal)}`,
        ...(order.discount > 0 ? [`Discount: -${formatBDT(order.discount)}`] : []),
        `Delivery: ${order.shipping === 0 ? "Free" : formatBDT(order.shipping)}`,
        `Total: ${formatBDT(order.total)}`,
        `Payment: ${order.customer.payment === "cod" ? "Cash on delivery" : "bKash (I will pay on WhatsApp)"}`,
        "",
        `Name: ${order.customer.name}`,
        `Phone: ${order.customer.phone}`,
        ...(order.customer.email ? [`Email: ${order.customer.email}`] : []),
        `Address: ${order.customer.address}${order.customer.city ? `, ${order.customer.city}` : ""}, ${order.customer.district}`,
        ...(order.customer.notes ? [`Gift note: ${order.customer.notes}`] : []),
        "",
        "Please confirm availability and delivery. Thank you!",
      ].join("\n")
    : "";

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (form.phone.replace(/\D/g, "").length < 10) nextErrors.phone = "Enter a valid mobile number.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      nextErrors.email = "Please check this email address.";
    }
    if (form.address.trim().length < 8) nextErrors.address = "Please add a full delivery address.";
    if (!form.district) nextErrors.district = "Choose your district.";
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`checkout-${firstError}`)?.focus();
      return;
    }

    setPlacing(true);
    await new Promise((resolve) => window.setTimeout(resolve, 850));
    const placed = onPlaceOrder(
      {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        district: form.district,
        notes: form.notes.trim(),
        payment: form.payment,
      },
      { shipping, total }
    );
    setPlacing(false);
    setOrder(placed);

    if (backendConfigured()) {
      setDbState("saving");
      void pushOrderRemoteDetailed({
        ...placed,
        status: "new",
        notes: "",
        timeline: [{ at: placed.createdAt, label: "Order placed" }],
      }).then((result) => {
        setDbState(result.ok ? "saved" : "failed");
        if (!result.ok) console.warn("[orders] Supabase save failed", result);
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] overflow-y-auto bg-ink-deep/65 p-0 backdrop-blur-sm sm:flex sm:items-center sm:justify-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        className="hero-rise relative min-h-full w-full bg-paper shadow-2xl sm:my-auto sm:min-h-0 sm:max-w-[1020px] sm:rounded-[1.25rem]"
      >
        {order ? (
          <div className="max-h-none overflow-y-auto p-6 sm:max-h-[88vh] sm:p-9">
            <div className="mx-auto max-w-[620px] text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest/10 text-forest">
                <Icon name="check" className="h-7 w-7" strokeWidth={2} />
              </span>
              <p className="eyebrow mt-5 justify-center text-clay">
                <span className="eyebrow-dot" />
                One last step
              </p>
              <h2 id="checkout-title" className="display-heading mt-3 text-[38px] leading-none text-ink sm:text-[46px]">
                Thank you, {order.customer.name.split(" ")[0]}.{" "}
                <span className="italic text-clay">Send it to us.</span>
              </h2>
              <p className="mx-auto mt-3 max-w-[460px] text-[11.5px] leading-relaxed text-muted">
                Your order is ready. Tap below to send it to our team on WhatsApp — we&apos;ll confirm
                stock, delivery and payment within a few hours, then hand-check and pack your pieces.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[9px] font-medium">
                <span className="rounded-full border border-line bg-white px-3 py-1.5 text-ink">
                  Order <strong className="font-semibold">{order.id}</strong>
                </span>
                <span className="rounded-full border border-line bg-white px-3 py-1.5 text-muted">
                  {order.customer.payment === "cod" ? "Cash on delivery" : "bKash payment"}
                </span>
                <span className="rounded-full border border-line bg-white px-3 py-1.5 text-muted">
                  {DHAKA_ZONE.includes(order.customer.district) ? "Delivery in 1–2 days" : "Delivery in 3–5 days"}
                </span>
              </div>

              <div className="mt-6 rounded-xl border border-line bg-white/60 p-4 text-left">
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ink">Your pieces</p>
                  <p className="text-[9px] text-muted">
                    {orderCount} {orderCount === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="divide-y divide-line/70">
                  {order.lines.map((line) => (
                    <div key={`${line.name}-${line.option}`} className="flex items-center gap-3 py-2.5">
                      <img src={line.image} alt="" className="h-11 w-11 rounded-md object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10.5px] font-semibold text-ink">{line.name}</p>
                        <p className="text-[8.5px] text-muted">
                          {line.option ? `${line.option} · ` : ""}Qty {line.qty}
                        </p>
                      </div>
                      <span className="text-[10.5px] font-medium text-ink">{formatBDT(line.price * line.qty)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-1 space-y-1 border-t border-line pt-2 text-[10px] text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatBDT(order.subtotal)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-forest">
                      <span>Promo discount</span>
                      <span>−{formatBDT(order.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>{order.shipping === 0 ? "Free" : formatBDT(order.shipping)}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-1.5 text-[12px] font-semibold text-ink">
                    <span>Total</span>
                    <span>{formatBDT(order.total)}</span>
                  </div>
                </div>
                <p className="mt-2.5 flex items-start gap-1.5 text-[8.5px] leading-relaxed text-muted">
                  <Icon name="pin" className="mt-0.5 h-3 w-3 shrink-0 text-clay" />
                  {order.customer.address}
                  {order.customer.city ? `, ${order.customer.city}` : ""}, {order.customer.district}
                </p>
              </div>

              {dbState !== "idle" && (
                <p
                  className={cn(
                    "mx-auto mt-3 flex max-w-[360px] items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[8.5px] font-medium",
                    dbState === "saved" && "bg-forest/5 text-forest",
                    dbState === "saving" && "bg-silk text-muted",
                    dbState === "failed" && "bg-clay/5 text-clay"
                  )}
                >
                  <Icon
                    name={dbState === "saved" ? "check" : dbState === "failed" ? "shield" : "refresh"}
                    className={cn("h-3 w-3", dbState === "saving" && "animate-spin")}
                  />
                  {dbState === "saved" && "Order saved to the shop database."}
                  {dbState === "saving" && "Saving your order…"}
                  {dbState === "failed" && "Database save failed — please send the WhatsApp message below."}
                </p>
              )}

              <div
                className={cn(
                  "mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-left text-[9px] leading-relaxed",
                  sent
                    ? "border-forest/25 bg-forest/5 text-forest"
                    : "border-clay/35 bg-clay/5 text-clay"
                )}
                role="status"
                aria-live="polite"
              >
                <Icon name={sent ? "check" : "shield"} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  {sent ? (
                    <>
                      <strong className="font-semibold">WhatsApp opened.</strong> Now press{" "}
                      <strong className="font-semibold">Send</strong> inside WhatsApp. If nothing opened,
                      tap “Re-open WhatsApp” or call {SHOP_CONTACT.phoneDisplay}.
                    </>
                  ) : (
                    <>
                      <strong className="font-semibold">Your order has not reached us yet.</strong> Tap{" "}
                      <strong className="font-semibold">Send my order on WhatsApp</strong> and press Send
                      inside WhatsApp. Orders arrive at {SHOP_CONTACT.phoneDisplay}.
                    </>
                  )}
                </span>
              </div>

              <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3.5 text-[11.5px] font-semibold text-white shadow-[0_8px_20px_rgba(18,55,44,0.2)] transition-colors hover:bg-ink sm:w-auto"
                >
                  <Icon name="whatsapp" className="h-4 w-4 text-gold" />
                  {sent ? "Re-open WhatsApp" : "Send my order on WhatsApp"}
                  <Icon name="arrow-up-right" className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
                <a
                  href={`tel:${SHOP_CONTACT.phoneHref}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 px-5 py-3.5 text-[11px] font-semibold text-ink transition-colors hover:bg-silk sm:hidden"
                >
                  <Icon name="phone" className="h-3.5 w-3.5" />
                  Call to order
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 px-5 py-3.5 text-[11px] font-semibold text-ink transition-colors hover:bg-silk sm:w-auto"
                >
                  Keep shopping
                  <Icon name="arrow-right" className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  onClick={copyOrder}
                  className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-clay"
                >
                  <Icon name={copied ? "check" : "file"} className="h-3 w-3" />
                  {copied ? "Order details copied" : "Copy order details"}
                </button>
                <span className="hidden h-3 w-px bg-line sm:block" />
                <a
                  href={`mailto:${SHOP_CONTACT.email}?subject=${encodeURIComponent(`New order ${order.id} — Easy Silk Route BD`)}&body=${encodeURIComponent(whatsappMessage)}`}
                  onClick={() => setSent(true)}
                  className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-clay"
                >
                  <Icon name="mail" className="h-3 w-3" />
                  Send by email instead
                </a>
              </div>

              <p className="mx-auto mt-3 max-w-[430px] rounded-lg bg-silk/70 px-3 py-2 text-[8.5px] leading-relaxed text-muted">
                <strong className="font-semibold text-ink">Important:</strong> your order reaches our
                team only after you press <strong className="font-semibold text-ink">Send my order on
                WhatsApp</strong> (or email). Please send it now to confirm your pieces. WhatsApp:{" "}
                <span className="font-semibold text-ink">{SHOP_CONTACT.phoneDisplay}</span>
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-paper/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.15em] text-clay">Secure checkout</p>
                <h2 id="checkout-title" className="display-heading mt-0.5 text-[25px] leading-none text-ink">
                  Almost yours.
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:bg-silk"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8 lg:p-8">
              <form id="checkout-form" onSubmit={submit} noValidate>
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[8px] font-bold text-white">1</span>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink">Delivery details</h3>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-name" className="field-label">Full name *</label>
                    <input
                      id="checkout-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.name)}
                      className="field-input"
                    />
                    {errors.name && <p className="mt-1 text-[9px] font-medium text-clay">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="field-label">Mobile / WhatsApp *</label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="01XXX XXXXXX"
                      aria-invalid={Boolean(errors.phone)}
                      className="field-input"
                    />
                    {errors.phone && <p className="mt-1 text-[9px] font-medium text-clay">{errors.phone}</p>}
                  </div>
                  <div>
                    <label htmlFor="checkout-email" className="field-label">Email <span className="font-normal normal-case text-muted">(optional)</span></label>
                    <input
                      id="checkout-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      placeholder="you@email.com"
                      aria-invalid={Boolean(errors.email)}
                      className="field-input"
                    />
                    {errors.email && <p className="mt-1 text-[9px] font-medium text-clay">{errors.email}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-address" className="field-label">Delivery address *</label>
                    <input
                      id="checkout-address"
                      type="text"
                      autoComplete="street-address"
                      value={form.address}
                      onChange={(event) => update("address", event.target.value)}
                      placeholder="House, road, area"
                      aria-invalid={Boolean(errors.address)}
                      className="field-input"
                    />
                    {errors.address && <p className="mt-1 text-[9px] font-medium text-clay">{errors.address}</p>}
                  </div>
                  <div>
                    <label htmlFor="checkout-city" className="field-label">Area / thana</label>
                    <input
                      id="checkout-city"
                      type="text"
                      value={form.city}
                      onChange={(event) => update("city", event.target.value)}
                      placeholder="Banani, Dhanmondi…"
                      className="field-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-district" className="field-label">District *</label>
                    <select
                      id="checkout-district"
                      value={form.district}
                      onChange={(event) => update("district", event.target.value)}
                      aria-invalid={Boolean(errors.district)}
                      className="field-input"
                    >
                      {DISTRICTS.map((district) => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                    {errors.district && <p className="mt-1 text-[9px] font-medium text-clay">{errors.district}</p>}
                  </div>
                </div>

                <label className="mt-3 flex cursor-pointer items-start gap-2 rounded-xl border border-line bg-silk/40 p-3">
                  <input
                    type="checkbox"
                    checked={form.gift}
                    onChange={(event) => update("gift", event.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#12372C]"
                  />
                  <span className="text-[9.5px] leading-relaxed text-ink/80">
                    Add gift wrapping and a hand-written note — <strong className="font-semibold text-forest">free</strong>
                  </span>
                </label>

                {form.gift && (
                  <div className="mt-2">
                    <label htmlFor="checkout-notes" className="field-label">Gift note</label>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      value={form.notes}
                      onChange={(event) => update("notes", event.target.value)}
                      placeholder="A short message for the card…"
                      className="field-input resize-none"
                    />
                  </div>
                )}

                <div className="mt-5 flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[8px] font-bold text-white">2</span>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink">Payment</h3>
                </div>

                <div className="mt-3 grid gap-2">
                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                      form.payment === "cod" ? "border-forest bg-forest/[0.04]" : "border-line bg-white/50 hover:border-ink/30"
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={form.payment === "cod"}
                      onChange={() => update("payment", "cod")}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#12372C]"
                    />
                    <span className="flex-1">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                        Cash on delivery
                        <span className="rounded-full bg-gold/20 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wide text-clay">Popular</span>
                      </span>
                      <span className="mt-0.5 block text-[9px] leading-relaxed text-muted">
                        Pay in cash when your order arrives. Available nationwide.
                      </span>
                    </span>
                    <Icon name="truck" className="h-4 w-4 text-muted" />
                  </label>

                  <label
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
                      form.payment === "bkash" ? "border-forest bg-forest/[0.04]" : "border-line bg-white/50 hover:border-ink/30"
                    )}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="bkash"
                      checked={form.payment === "bkash"}
                      onChange={() => update("payment", "bkash")}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#12372C]"
                    />
                    <span className="flex-1">
                      <span className="text-[11px] font-semibold text-ink">bKash</span>
                      <span className="mt-0.5 block text-[9px] leading-relaxed text-muted">
                        We&apos;ll send the payment number on WhatsApp after you order.
                      </span>
                    </span>
                    <span className="rounded bg-[#e2136e]/10 px-1.5 py-0.5 text-[8px] font-bold text-[#e2136e]">bKash</span>
                  </label>
                </div>

                <p className="mt-4 flex items-start gap-1.5 text-[8.5px] leading-relaxed text-muted">
                  <Icon name="shield" className="mt-0.5 h-3 w-3 shrink-0 text-forest" />
                  No online payment is taken here. After ordering you will send the order to us on
                  WhatsApp so we can confirm stock, delivery and bKash or cash payment.
                </p>
              </form>

              <aside className="h-fit rounded-xl border border-line bg-silk/70 p-4 sm:p-5 lg:sticky lg:top-20">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink">Order summary</h3>
                  <span className="text-[9px] text-muted">
                    {cartCount} {cartCount === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="hide-scrollbar mt-3 max-h-[220px] divide-y divide-line/70 overflow-y-auto pr-1">
                  {lines.map((line) => (
                    <div key={line.key} className="flex items-center gap-2.5 py-2">
                      <div className="relative shrink-0">
                        <img src={line.product.image} alt="" className="h-11 w-11 rounded-md object-cover" />
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-0.5 text-[7.5px] font-bold text-white">
                          {line.qty}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold text-ink">{line.product.name}</p>
                        {line.option && <p className="truncate text-[8px] text-muted">{line.option}</p>}
                      </div>
                      <span className="text-[9.5px] font-medium text-ink">{formatBDT(line.product.price * line.qty)}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-2 space-y-1.5 border-t border-line pt-3 text-[10px] text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-ink">{formatBDT(subtotal)}</span>
                  </div>
                  {promoApplied && discount > 0 && (
                    <div className="flex justify-between text-forest">
                      <span>Promo discount</span>
                      <span>−{formatBDT(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery · {form.district}</span>
                    <span className="text-ink">{shipping === 0 ? "Free" : formatBDT(shipping)}</span>
                  </div>
                  {subtotal < FREE_SHIPPING_THRESHOLD && (
                    <p className="rounded-md bg-paper px-2 py-1.5 text-[8px] leading-snug text-muted">
                      Add {formatBDT(FREE_SHIPPING_THRESHOLD - subtotal)} more for free delivery.
                    </p>
                  )}
                  <div className="flex items-baseline justify-between border-t border-line pt-2.5">
                    <span className="text-[11px] font-semibold text-ink">Total</span>
                    <span className="text-[19px] font-semibold text-ink">{formatBDT(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  form="checkout-form"
                  disabled={placing}
                  className="group mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-[11px] font-semibold text-white transition-colors hover:bg-forest disabled:cursor-wait disabled:opacity-75"
                >
                  {placing ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Placing your order…
                    </>
                  ) : (
                    <>
                      <Icon name="lock" className="h-3.5 w-3.5" />
                      Place order · {formatBDT(total)}
                    </>
                  )}
                </button>
                <div className="mt-2.5 flex items-center justify-center gap-3 text-[8px] text-muted">
                  <span className="flex items-center gap-1"><Icon name="truck" className="h-3 w-3" /> Fast delivery</span>
                  <span className="flex items-center gap-1"><Icon name="refresh" className="h-3 w-3" /> 7-day returns</span>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
