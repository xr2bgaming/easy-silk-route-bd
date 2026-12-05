import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  PRODUCTS,
  SORT_OPTIONS,
  formatBDT,
  type Category,
  type Product,
  type SortKey,
} from "../../data/shop";
import { getVisibleProducts } from "../../utils/productStore";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";
import { Reveal } from "../Reveal";

type ShopProps = {
  category: Category | "All";
  sort: SortKey;
  searchQuery: string;
  wishlist: string[];
  onCategoryChange: (category: Category | "All") => void;
  onSortChange: (sort: SortKey) => void;
  onClearSearch: () => void;
  onProductOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
};

function ProductCard({
  product,
  saved,
  onOpen,
  onAdd,
  onToggleWishlist,
}: {
  product: Product;
  saved: boolean;
  onOpen: () => void;
  onAdd: () => void;
  onToggleWishlist: () => void;
}) {
  const hasOptions = product.options.length > 0;
  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  return (
    <article className="group flex h-full flex-col">
      <div className="relative overflow-hidden rounded-[1rem] bg-cream">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.alt}
            loading="lazy"
            className="aspect-[4/4.6] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink-deep/20 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </button>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.badge && (
            <span className="w-fit rounded-full bg-ink px-2.5 py-1 text-[7.5px] font-bold uppercase tracking-[0.12em] text-silk">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="w-fit rounded-full bg-clay px-2.5 py-1 text-[7.5px] font-bold uppercase tracking-[0.1em] text-white">
              Save {discount}%
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={saved ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
          aria-pressed={saved}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all",
            saved
              ? "border-clay/30 bg-paper text-clay"
              : "border-white/50 bg-paper/85 text-ink hover:bg-paper hover:text-clay"
          )}
        >
          <Icon name="heart" className={cn("h-4 w-4", saved && "fill-current")} />
        </button>

        <button
          type="button"
          onClick={onAdd}
          className="absolute inset-x-2.5 bottom-2.5 hidden items-center justify-center gap-2 rounded-full bg-paper/95 py-2.5 text-[10px] font-semibold text-ink shadow-sm backdrop-blur-md transition-all duration-300 hover:bg-ink hover:text-white sm:flex sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          <Icon name="bag" className="h-3.5 w-3.5" />
          {hasOptions ? "Choose options" : "Add to bag"}
        </button>

        <button
          type="button"
          onClick={onAdd}
          aria-label={hasOptions ? `Choose options for ${product.name}` : `Add ${product.name} to bag`}
          className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white shadow-md transition-colors hover:bg-clay sm:hidden"
        >
          <Icon name="plus" className="h-4 w-4" />
        </button>

        {product.stock <= 8 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-paper/90 px-2 py-1 text-[7.5px] font-bold uppercase tracking-[0.1em] text-clay backdrop-blur-md sm:group-hover:opacity-0">
            Only {product.stock} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-muted/80">{product.category}</p>
          <span className="flex items-center gap-1 text-[9px] font-semibold text-ink/70">
            <Icon name="star" className="h-2.5 w-2.5 fill-gold text-gold" strokeWidth={0} />
            {product.rating.toFixed(1)}
            <span className="font-normal text-muted/60">({product.reviews})</span>
          </span>
        </div>
        <button type="button" onClick={onOpen} className="mt-1 text-left">
          <h3 className="text-[13px] font-semibold leading-snug text-ink transition-colors group-hover:text-clay sm:text-[13.5px]">
            {product.name}
          </h3>
        </button>
        <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-muted">{product.short}</p>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-[12.5px] font-semibold text-ink">{formatBDT(product.price)}</span>
          {product.compareAt && (
            <span className="text-[10px] text-muted/60 line-through">{formatBDT(product.compareAt)}</span>
          )}
        </div>
      </div>
    </article>
  );
}

export function Shop({
  category,
  sort,
  searchQuery,
  wishlist,
  onCategoryChange,
  onSortChange,
  onClearSearch,
  onProductOpen,
  onAdd,
  onToggleWishlist,
}: ShopProps) {
  const [visible, setVisible] = useState(8);

  const filtered = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const visibleIds = new Set(getVisibleProducts().map((product) => product.id));
    const items = PRODUCTS.filter((product) => visibleIds.has(product.id)).filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery =
        !normalized ||
        `${product.name} ${product.category} ${product.short} ${product.maker} ${product.details.join(" ")}`
          .toLowerCase()
          .includes(normalized);
      return matchesCategory && matchesQuery;
    });

    switch (sort) {
      case "price-asc":
        return [...items].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...items].sort((a, b) => b.price - a.price);
      case "rating":
        return [...items].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      default:
        return [...items].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
  }, [category, sort, searchQuery]);

  useEffect(() => {
    setVisible(8);
  }, [category, sort, searchQuery]);

  const shown = filtered.slice(0, visible);

  return (
    <section id="shop" className="relative bg-paper py-14 sm:py-20 lg:py-24">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 border-b border-line pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-clay">
              <span className="eyebrow-dot" />
              The shop
            </p>
            <h2 className="display-heading mt-3 max-w-[620px] text-[38px] leading-[0.98] text-ink sm:text-[48px] lg:text-[54px]">
              Honest things, <span className="italic text-clay">beautifully made.</span>
            </h2>
          </div>
          <p className="max-w-[340px] text-[12px] leading-[1.8] text-muted lg:pb-1">
            Each piece is made in small batches by workshops we know by name. When it&apos;s gone,
            it&apos;s gone — that&apos;s the point.
          </p>
        </Reveal>

        <div className="mt-6 flex flex-col gap-4">
          <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {CATEGORIES.map((item) => {
              const visible = getVisibleProducts();
              const count =
                item.name === "All"
                  ? visible.length
                  : visible.filter((product) => product.category === item.name).length;
              const isActive = category === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => onCategoryChange(item.name)}
                  aria-pressed={isActive}
                  className={cn(
                    "group flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[10.5px] font-semibold transition-all sm:px-4",
                    isActive
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white/50 text-ink hover:border-ink/40 hover:bg-white"
                  )}
                >
                  <span>{item.name}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[8px] font-bold",
                      isActive ? "bg-white/15 text-silk" : "bg-silk text-muted"
                    )}
                  >
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-silk/60 px-3.5 py-2.5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-2 text-[10.5px] text-muted">
              <Icon name="sliders" className="h-3.5 w-3.5 shrink-0 text-ink" />
              {searchQuery ? (
                <span className="flex flex-wrap items-center gap-1.5">
                  Showing results for
                  <span className="font-semibold text-ink">“{searchQuery}”</span>
                  <button
                    type="button"
                    onClick={onClearSearch}
                    className="ml-1 inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2 py-0.5 text-[9px] font-semibold text-ink hover:border-ink/40"
                  >
                    Clear
                    <Icon name="close" className="h-2.5 w-2.5" />
                  </button>
                </span>
              ) : (
                <span>
                  <span className="font-semibold text-ink">{filtered.length}</span>{" "}
                  {filtered.length === 1 ? "piece" : "pieces"} · made in small batches
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                Sort
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => onSortChange(event.target.value as SortKey)}
                className="cursor-pointer rounded-lg border border-line bg-paper px-2.5 py-1.5 text-[10.5px] font-medium text-ink focus:border-forest focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {shown.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-9">
            {shown.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 55}>
                <ProductCard
                  product={product}
                  saved={wishlist.includes(product.id)}
                  onOpen={() => onProductOpen(product)}
                  onAdd={() => onAdd(product)}
                  onToggleWishlist={() => onToggleWishlist(product)}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-ink/20 bg-silk/50 px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-paper text-muted">
              <Icon name="search" className="h-5 w-5" />
            </span>
            <p className="mt-4 text-[15px] font-semibold text-ink">No pieces found for that search</p>
            <p className="mx-auto mt-1.5 max-w-[320px] text-[11.5px] leading-relaxed text-muted">
              Try a different material or category. We may still be able to source it for you.
            </p>
            <button
              type="button"
              onClick={() => {
                onClearSearch();
                onCategoryChange("All");
              }}
              className="mt-5 rounded-full bg-ink px-5 py-2.5 text-[11px] font-semibold text-white hover:bg-forest"
            >
              View all pieces
            </button>
          </div>
        )}

        {visible < filtered.length && (
          <div className="mt-9 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setVisible((current) => current + 6)}
              className="group inline-flex items-center gap-2.5 rounded-full border border-ink/20 bg-paper px-6 py-3 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
            >
              Load more pieces
              <Icon name="arrow-down" className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
            </button>
            <p className="text-[9px] text-muted">
              Showing {shown.length} of {filtered.length}
            </p>
          </div>
        )}

        <div className="mt-9 flex flex-col items-start justify-between gap-3 border-t border-line pt-5 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-[10.5px] text-muted">
            <Icon name="heart" className="h-4 w-4 text-clay" />
            Every purchase directly supports an independent maker family.
          </p>
          <a href="#story" className="inline-flex items-center gap-2 text-[10.5px] font-semibold text-ink hover:text-clay">
            Why we do this
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
