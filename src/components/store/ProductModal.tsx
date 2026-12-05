import { useEffect, useState } from "react";
import { formatBDT, type Product } from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";

type ProductModalProps = {
  product: Product;
  saved: boolean;
  onClose: () => void;
  onAdd: (option: string, qty: number) => void;
  onToggleWishlist: () => void;
};

export function ProductModal({ product, saved, onClose, onAdd, onToggleWishlist }: ProductModalProps) {
  const [option, setOption] = useState(product.options[0]?.values[0] ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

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

  useEffect(() => {
    setOption(product.options[0]?.values[0] ?? "");
    setQty(1);
    setAdded(false);
  }, [product]);

  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  const submit = () => {
    onAdd(option, qty);
    setAdded(true);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-ink-deep/65 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="hero-rise relative max-h-[93vh] w-full max-w-[1000px] overflow-y-auto rounded-t-[1.25rem] bg-paper shadow-2xl sm:rounded-[1.25rem]"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-paper/90 text-ink shadow-sm backdrop-blur-md transition-colors hover:bg-silk"
          aria-label="Close product details"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-[0.92fr_1.08fr]">
          <div className="relative">
            <div className="relative h-[270px] overflow-hidden bg-cream sm:h-[340px] md:h-full md:min-h-[600px]">
              <img src={product.image} alt={product.alt} className="h-full w-full object-cover" />
              <div className="absolute left-4 top-4 flex flex-col gap-1.5">
                {product.badge && (
                  <span className="w-fit rounded-full bg-ink/90 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-silk backdrop-blur">
                    {product.badge}
                  </span>
                )}
                {discount > 0 && (
                  <span className="w-fit rounded-full bg-clay/95 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur">
                    Save {discount}%
                  </span>
                )}
              </div>
              <div className="absolute inset-x-4 bottom-4 hidden items-center gap-2 rounded-xl border border-white/30 bg-paper/90 px-3 py-2 text-[9px] font-medium text-ink backdrop-blur-md md:flex">
                <Icon name="shield" className="h-4 w-4 shrink-0 text-forest" />
                Hand-checked before dispatch. Easy 7-day returns.
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7 md:p-8">
            <p className="flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.16em] text-clay">
              {product.category}
              <span className="h-px w-4 bg-clay/50" />
              {product.badge ?? "Small batch"}
            </p>
            <h2 id="product-title" className="display-heading mt-2 pr-10 text-[30px] leading-none text-ink sm:text-[38px]">
              {product.name}
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="flex items-center gap-1 text-[10px] font-semibold text-ink">
                <span className="flex items-center gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Icon
                      key={index}
                      name="star"
                      className={cn("h-2.5 w-2.5", index < Math.round(product.rating) ? "fill-gold" : "fill-none opacity-30")}
                      strokeWidth={0}
                    />
                  ))}
                </span>
                {product.rating.toFixed(1)}
                <span className="font-normal text-muted">({product.reviews} reviews)</span>
              </span>
              <span className="h-3 w-px bg-line" />
              <span className={cn("text-[9px] font-semibold", product.stock <= 8 ? "text-clay" : "text-forest")}>
                {product.stock <= 8 ? `Only ${product.stock} left` : "In stock"}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <p className="text-[24px] font-semibold tracking-tight text-ink">{formatBDT(product.price)}</p>
              {product.compareAt && (
                <p className="text-[13px] text-muted/60 line-through">{formatBDT(product.compareAt)}</p>
              )}
              <span className="ml-auto rounded-full bg-silk px-2 py-1 text-[8px] font-medium text-muted">Incl. VAT</span>
            </div>

            <p className="mt-3 text-[11.5px] leading-[1.8] text-muted">{product.description}</p>

            {product.options.map((group) => (
              <div key={group.name} className="mt-4">
                <div className="flex items-center justify-between">
                  <p className="text-[8.5px] font-bold uppercase tracking-[0.13em] text-ink">
                    {group.name}
                  </p>
                  <p className="text-[9px] text-muted">{option}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {group.values.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setOption(value)}
                      aria-pressed={option === value}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[10px] font-medium transition-colors",
                        option === value
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white/60 text-ink hover:border-ink/40"
                      )}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-4 flex gap-2">
              <div className="flex items-center rounded-full border border-line bg-white/70">
                <button
                  type="button"
                  onClick={() => setQty((current) => Math.max(1, current - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-9 items-center justify-center rounded-l-full text-ink transition-colors hover:bg-silk disabled:opacity-30"
                  disabled={qty <= 1}
                >
                  <Icon name="minus" className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center text-[11px] font-semibold text-ink" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((current) => Math.min(product.stock, current + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-9 items-center justify-center rounded-r-full text-ink transition-colors hover:bg-silk disabled:opacity-30"
                  disabled={qty >= product.stock}
                >
                  <Icon name="plus" className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={submit}
                className="group flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-[11px] font-semibold text-white transition-colors hover:bg-forest"
              >
                <Icon name={added ? "check" : "bag"} className="h-4 w-4" />
                {added ? "Added to your bag" : `Add to bag · ${formatBDT(product.price * qty)}`}
              </button>
              <button
                type="button"
                onClick={onToggleWishlist}
                aria-label={saved ? "Remove from saved items" : "Save this piece"}
                aria-pressed={saved}
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors",
                  saved ? "border-clay/30 bg-clay/10 text-clay" : "border-line text-ink hover:border-ink/40"
                )}
              >
                <Icon name="heart" className={cn("h-4 w-4", saved && "fill-current")} />
              </button>
            </div>

            {added && (
              <button
                type="button"
                onClick={onClose}
                className="mt-2 w-full rounded-full border border-forest/20 bg-forest/5 py-2 text-[9.5px] font-semibold text-forest"
              >
                Continue shopping
              </button>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2 border-y border-line py-3">
              <div className="flex items-start gap-2">
                <Icon name="truck" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                <div>
                  <p className="text-[9px] font-semibold text-ink">Delivery</p>
                  <p className="mt-0.5 text-[8.5px] leading-snug text-muted">Dhaka 1–2 days · outside 3–5</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Icon name="refresh" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                <div>
                  <p className="text-[9px] font-semibold text-ink">Easy returns</p>
                  <p className="mt-0.5 text-[8.5px] leading-snug text-muted">7 days, unused pieces</p>
                </div>
              </div>
            </div>

            <div className="mt-3.5">
              <p className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-ink">The details</p>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-1.5 text-[9.5px] leading-snug text-muted">
                    <span className="mt-0.5 flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-forest/10 text-forest">
                      <Icon name="check" className="h-2 w-2" strokeWidth={2.5} />
                    </span>
                    {detail}
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-[9px] font-medium text-ink/70">
                <Icon name="heart" className="h-3.5 w-3.5 text-clay" />
                Made by {product.maker}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
