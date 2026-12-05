import { useEffect, useState } from "react";
import {
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODE,
  SHOP_CONTACT,
  formatBDT,
  type CartLine,
  type Product,
} from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";

type CartViewLine = CartLine & { product: Product };

type DrawerShellProps = {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

function DrawerShell({ title, subtitle, onClose, children, footer }: DrawerShellProps) {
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

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-ink-deep/55 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="drawer-in flex h-full w-full max-w-[440px] flex-col bg-paper shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h2 className="display-heading text-[27px] leading-none text-ink">{title}</h2>
            <p className="mt-1 text-[9.5px] text-muted">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title.toLowerCase()}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-silk"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        {children}
        {footer}
      </aside>
    </div>
  );
}

function QtyStepper({
  qty,
  max,
  onChange,
}: {
  qty: number;
  max: number;
  onChange: (qty: number) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, qty - 1))}
        disabled={qty <= 1}
        aria-label="Decrease quantity"
        className="flex h-7 w-7 items-center justify-center rounded-l-full text-ink hover:bg-silk disabled:opacity-30"
      >
        <Icon name="minus" className="h-3 w-3" />
      </button>
      <span className="w-5 text-center text-[10px] font-semibold text-ink">{qty}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, qty + 1))}
        disabled={qty >= max}
        aria-label="Increase quantity"
        className="flex h-7 w-7 items-center justify-center rounded-r-full text-ink hover:bg-silk disabled:opacity-30"
      >
        <Icon name="plus" className="h-3 w-3" />
      </button>
    </div>
  );
}

type CartDrawerProps = {
  lines: CartViewLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  promoApplied: boolean;
  onClose: () => void;
  onQtyChange: (key: string, qty: number) => void;
  onRemove: (key: string) => void;
  onApplyPromo: (code: string) => boolean;
  onRemovePromo: () => void;
  onCheckout: () => void;
};

export function CartDrawer({
  lines,
  subtotal,
  discount,
  shipping,
  total,
  promoApplied,
  onClose,
  onQtyChange,
  onRemove,
  onApplyPromo,
  onRemovePromo,
  onCheckout,
}: CartDrawerProps) {
  const [promo, setPromo] = useState("");
  const [promoError, setPromoError] = useState("");
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <DrawerShell
      title="Your bag"
      subtitle={`${count} ${count === 1 ? "piece" : "pieces"} chosen with care`}
      onClose={onClose}
      footer={
        lines.length > 0 ? (
          <div className="shrink-0 border-t border-line bg-paper px-5 pb-4 pt-3 sm:px-6">
            <div className="space-y-1.5 border-b border-line pb-3 text-[10.5px]">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatBDT(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-forest">
                  <span>Promo · {PROMO_CODE}</span>
                  <span className="font-medium">−{formatBDT(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Delivery (Dhaka)</span>
                <span className="font-medium text-ink">{shipping === 0 ? "Free" : formatBDT(shipping)}</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-2">
                <span className="text-[11px] font-semibold text-ink">Total</span>
                <span className="text-[17px] font-semibold text-ink">{formatBDT(total)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="group mt-3 flex w-full items-center justify-center gap-2.5 rounded-full bg-ink py-3.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-forest"
            >
              <Icon name="lock" className="h-3.5 w-3.5" />
              Checkout securely
              <Icon name="arrow-right" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[8.5px] text-muted">
              <Icon name="shield" className="h-3 w-3" />
              bKash or cash on delivery · No account needed
            </p>
            <a
              href={`https://wa.me/${SHOP_CONTACT.whatsapp}?text=${encodeURIComponent(
                [
                  "Hello Easy Silk Route BD! I would like to order:",
                  "",
                  ...lines.map(
                    (line) =>
                      `• ${line.product.name}${line.option ? ` (${line.option})` : ""} × ${line.qty} — ${formatBDT(line.product.price * line.qty)}`
                  ),
                  "",
                  `Total: ${formatBDT(total)}`,
                  "",
                  "Please confirm availability and delivery.",
                ].join("\n")
              )}`}
              target="_blank"
              rel="noreferrer"
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-full border border-forest/25 bg-forest/5 py-2.5 text-[10px] font-semibold text-forest transition-colors hover:bg-forest/10"
            >
              <Icon name="whatsapp" className="h-3.5 w-3.5" />
              Or order directly on WhatsApp
            </a>
          </div>
        ) : undefined
      }
    >
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-silk text-muted">
            <Icon name="bag" className="h-7 w-7" />
          </span>
          <h3 className="display-heading mt-4 text-[30px] leading-none text-ink">Your bag is quiet.</h3>
          <p className="mt-2 max-w-[250px] text-[11px] leading-relaxed text-muted">
            Fill it with something handmade — a little piece of Bangladesh for your home.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[11px] font-semibold text-white hover:bg-forest"
          >
            Start shopping
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          <div className="shrink-0 border-b border-line bg-silk/60 px-5 py-3 sm:px-6">
            <p className="flex items-center gap-1.5 text-[9.5px] font-medium text-ink">
              <Icon name="truck" className="h-3.5 w-3.5 text-clay" />
              {remaining > 0 ? (
                <>
                  Add <span className="font-bold">{formatBDT(remaining)}</span> more for free delivery
                </>
              ) : (
                <span className="font-semibold text-forest">You&apos;ve unlocked free delivery</span>
              )}
            </p>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full rounded-full bg-forest transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="hide-scrollbar flex-1 overflow-y-auto px-5 py-3 sm:px-6">
            <div className="divide-y divide-line">
              {lines.map((line) => (
                <div key={line.key} className="flex gap-3 py-3.5">
                  <button
                    type="button"
                    onClick={() => onRemove(line.key)}
                    className="group relative h-[88px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-cream"
                    aria-label={`Remove ${line.product.name}`}
                  >
                    <img src={line.product.image} alt={line.product.alt} className="h-full w-full object-cover" />
                    <span className="absolute inset-0 flex items-center justify-center bg-ink-deep/55 opacity-0 transition-opacity group-hover:opacity-100">
                      <Icon name="trash" className="h-4 w-4 text-white" />
                    </span>
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">{line.product.category}</p>
                        <p className="mt-0.5 truncate text-[11.5px] font-semibold text-ink">{line.product.name}</p>
                        {line.option && <p className="mt-0.5 text-[9px] text-muted">{line.option}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(line.key)}
                        className="shrink-0 text-muted/60 transition-colors hover:text-clay"
                        aria-label={`Remove ${line.product.name}`}
                      >
                        <Icon name="trash" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                      <QtyStepper
                        qty={line.qty}
                        max={line.product.stock}
                        onChange={(qty) => onQtyChange(line.key, qty)}
                      />
                      <span className="text-[11.5px] font-semibold text-ink">
                        {formatBDT(line.product.price * line.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2 rounded-xl border border-line bg-white/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ink">
                  <Icon name="tag" className="h-3.5 w-3.5 text-clay" />
                  Promo code
                </p>
                {promoApplied && (
                  <span className="flex items-center gap-1 text-[8.5px] font-semibold text-forest">
                    {PROMO_CODE} applied
                    <button type="button" onClick={onRemovePromo} aria-label="Remove promo code">
                      <Icon name="close" className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
              {!promoApplied && (
                <form
                  className="mt-2 flex gap-1.5"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (onApplyPromo(promo)) {
                      setPromo("");
                      setPromoError("");
                    } else {
                      setPromoError("That code isn't valid. Try SILK10.");
                    }
                  }}
                >
                  <input
                    type="text"
                    value={promo}
                    onChange={(event) => {
                      setPromo(event.target.value);
                      setPromoError("");
                    }}
                    placeholder="Enter code"
                    aria-label="Promo code"
                    className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-2.5 py-2 text-[10px] text-ink placeholder:text-muted/50 focus:border-forest focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-ink/20 px-3 text-[9px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                  >
                    Apply
                  </button>
                </form>
              )}
              <div aria-live="polite">
                {promoError && <p className="mt-1.5 text-[8.5px] font-medium text-clay">{promoError}</p>}
              </div>
              {!promoApplied && !promoError && (
                <p className="mt-1.5 text-[8px] text-muted/70">New here? Use SILK10 for 10% off.</p>
              )}
            </div>
          </div>
        </>
      )}
    </DrawerShell>
  );
}

type WishlistDrawerProps = {
  products: Product[];
  onClose: () => void;
  onRemove: (product: Product) => void;
  onAdd: (product: Product) => void;
  onOpen: (product: Product) => void;
};

export function WishlistDrawer({ products, onClose, onRemove, onAdd, onOpen }: WishlistDrawerProps) {
  return (
    <DrawerShell
      title="Saved pieces"
      subtitle={`${products.length} ${products.length === 1 ? "piece" : "pieces"} you're thinking about`}
      onClose={onClose}
      footer={
        products.length > 0 ? (
          <div className="shrink-0 border-t border-line px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 text-[11px] font-semibold text-white hover:bg-forest"
            >
              Continue browsing
              <Icon name="arrow-right" className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : undefined
      }
    >
      {products.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-silk text-clay">
            <Icon name="heart" className="h-7 w-7" />
          </span>
          <h3 className="display-heading mt-4 text-[30px] leading-none text-ink">Nothing saved yet.</h3>
          <p className="mt-2 max-w-[250px] text-[11px] leading-relaxed text-muted">
            Tap the heart on any piece you love and it will wait for you here.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[11px] font-semibold text-white hover:bg-forest"
          >
            Explore the shop
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="hide-scrollbar flex-1 overflow-y-auto px-5 py-2 sm:px-6">
          <div className="divide-y divide-line">
            {products.map((product) => (
              <div key={product.id} className="flex gap-3 py-3.5">
                <button type="button" onClick={() => onOpen(product)} className="h-[88px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-cream">
                  <img src={product.image} alt={product.alt} className="h-full w-full object-cover" />
                </button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <button type="button" onClick={() => onOpen(product)} className="min-w-0 text-left">
                      <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">{product.category}</p>
                      <p className="mt-0.5 truncate text-[11.5px] font-semibold text-ink">{product.name}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(product)}
                      aria-label={`Remove ${product.name} from saved pieces`}
                      className="shrink-0 text-clay"
                    >
                      <Icon name="heart" className="h-3.5 w-3.5 fill-current" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-ink">{formatBDT(product.price)}</span>
                    <button
                      type="button"
                      onClick={() => onAdd(product)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[8.5px] font-semibold text-white transition-colors hover:bg-forest"
                      )}
                    >
                      <Icon name="bag" className="h-3 w-3" />
                      Add to bag
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-start gap-2 rounded-xl bg-silk p-3">
            <Icon name="gift" className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
            <p className="text-[9px] leading-relaxed text-muted">
              Ordering a gift? Add a hand-written note at checkout — we&apos;ll wrap it beautifully, free.
            </p>
          </div>
        </div>
      )}
    </DrawerShell>
  );
}
