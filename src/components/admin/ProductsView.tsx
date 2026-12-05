import { useMemo, useState } from "react";
import { isRevenueOrder, type AdminOrder } from "../../data/orders";
import { CATEGORIES, PRODUCTS, formatBDT, type Category } from "../../data/shop";
import { cn } from "../../utils/cn";
import { Icon } from "../Icons";
import { AdminPageHeader } from "./shared";

type ProductsViewProps = {
  orders: AdminOrder[];
  onOpenOrders: () => void;
};

export function ProductsView({ orders, onOpenOrders }: ProductsViewProps) {
  const [category, setCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");

  const sales = useMemo(() => {
    const map = new Map<string, { qty: number; revenue: number }>();
    orders.filter(isRevenueOrder).forEach((order) =>
      order.lines.forEach((line) => {
        const current = map.get(line.name) ?? { qty: 0, revenue: 0 };
        current.qty += line.qty;
        current.revenue += line.qty * line.price;
        map.set(line.name, current);
      })
    );
    return map;
  }, [orders]);

  const filtered = PRODUCTS.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const normalized = query.trim().toLowerCase();
    const matchesQuery =
      !normalized || `${product.name} ${product.category} ${product.maker}`.toLowerCase().includes(normalized);
    return matchesCategory && matchesQuery;
  });

  const lowStock = PRODUCTS.filter((product) => product.stock <= 8).length;
  const inventoryValue = PRODUCTS.reduce((sum, product) => sum + product.stock * product.price, 0);
  const unitsSold = [...sales.values()].reduce((sum, entry) => sum + entry.qty, 0);

  return (
    <div className="space-y-4">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Products & stock."
        description="What is live in the shop, what is running low and what each piece has sold. Prices and stock live in src/data/shop.ts."
        actions={
          <button
            type="button"
            onClick={onOpenOrders}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3.5 py-2 text-[10px] font-semibold text-ink hover:border-ink/40"
          >
            <Icon name="bag" className="h-3.5 w-3.5" />
            View orders
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Live products", value: String(PRODUCTS.length) },
          { label: "Units sold", value: String(unitsSold) },
          { label: "Running low", value: String(lowStock) },
          { label: "Stock value", value: formatBDT(inventoryValue) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-white/70 p-3.5">
            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-muted">{stat.label}</p>
            <p className="mt-1.5 font-display text-[22px] leading-none text-ink sm:text-[26px]">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-white/70 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-[280px]">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="w-full rounded-lg border border-line bg-paper py-2 pl-9 pr-3 text-[10px] text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none"
          />
        </div>
        <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
          {CATEGORIES.map((entry) => (
            <button
              key={entry.name}
              type="button"
              onClick={() => setCategory(entry.name)}
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold transition-colors",
                category === entry.name ? "border-ink bg-ink text-white" : "border-line bg-paper text-muted hover:border-ink/40"
              )}
            >
              {entry.name}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white/70">
        <div className="hidden grid-cols-[2fr_0.9fr_0.7fr_0.6fr_0.7fr_0.8fr] gap-3 border-b border-line bg-silk/60 px-4 py-2.5 text-[8px] uppercase tracking-[0.11em] text-muted lg:grid">
          <span className="font-semibold">Product</span>
          <span className="font-semibold">Category</span>
          <span className="text-right font-semibold">Price</span>
          <span className="text-center font-semibold">Stock</span>
          <span className="text-center font-semibold">Sold</span>
          <span className="text-right font-semibold">Revenue</span>
        </div>
        <div className="divide-y divide-line/70">
          {filtered.map((product) => {
            const sale = sales.get(product.name) ?? { qty: 0, revenue: 0 };
            return (
              <div
                key={product.id}
                className="grid grid-cols-[1fr_auto] gap-2 px-3.5 py-2.5 lg:grid-cols-[2fr_0.9fr_0.7fr_0.6fr_0.7fr_0.8fr] lg:items-center lg:gap-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <img src={product.image} alt="" className="h-9 w-9 shrink-0 rounded-md object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-ink">{product.name}</p>
                    <p className="truncate text-[8px] text-muted lg:hidden">{product.category}</p>
                    <p className="hidden truncate text-[8px] text-muted lg:block">{product.maker}</p>
                  </div>
                </div>
                <p className="hidden text-[9px] text-muted lg:block">{product.category}</p>
                <p className="text-right text-[10px] font-semibold text-ink lg:font-normal">{formatBDT(product.price)}</p>
                <p className="hidden text-center lg:block">
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[7.5px] font-bold",
                      product.stock === 0
                        ? "bg-clay/10 text-clay"
                        : product.stock <= 8
                          ? "bg-gold/20 text-[#7a5a1f]"
                          : "bg-forest/10 text-forest"
                    )}
                  >
                    {product.stock === 0 ? "Out" : `${product.stock} left`}
                  </span>
                </p>
                <p className="hidden text-center text-[9px] text-muted lg:block">{sale.qty}</p>
                <p className="hidden text-right text-[9px] font-medium text-ink lg:block">{formatBDT(sale.revenue)}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-gold/30 bg-gold/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-[9px] leading-relaxed text-[#5f4719]">
          <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Stock is display-only here. To add a product or change a price, edit{" "}
          <span className="font-mono">src/data/shop.ts</span> and rebuild the shop.
        </p>
        <span className="shrink-0 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#7a5a1f]">
          {lowStock} low-stock pieces
        </span>
      </div>
    </div>
  );
}
