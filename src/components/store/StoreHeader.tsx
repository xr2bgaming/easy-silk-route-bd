import { useEffect, useRef, useState } from "react";
import {
  CATEGORIES,
  SHOP_CONTACT,
  STORE_NAV,
  formatBDT,
  type Category,
  type Product,
} from "../../data/shop";
import { cn } from "../../utils/cn";
import { getVisibleProducts } from "../../utils/productStore";
import { Icon } from "../Icons";
import { Logo } from "../Logo";

type StoreHeaderProps = {
  cartCount: number;
  wishlistCount: number;
  activeCategory: Category | "All";
  onCategorySelect: (category: Category | "All") => void;
  onCartOpen: () => void;
  onWishlistOpen: () => void;
  onProductOpen: (product: Product) => void;
  onSearchAll: (query: string) => void;
};

export function StoreHeader({
  cartCount,
  wishlistCount,
  activeCategory,
  onCategorySelect,
  onCartOpen,
  onWishlistOpen,
  onProductOpen,
  onSearchAll,
}: StoreHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, searchOpen]);

  const normalizedQuery = query.trim().toLowerCase();
  const results = normalizedQuery
    ? getVisibleProducts().filter((product) =>
        `${product.name} ${product.category} ${product.short} ${product.maker}`
          .toLowerCase()
          .includes(normalizedQuery)
      ).slice(0, 4)
    : [];

  const chooseCategory = (category: Category | "All") => {
    onCategorySelect(category);
    setMenuOpen(false);
    setSearchOpen(false);
    setQuery("");
    window.setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const chooseProduct = (product: Product) => {
    setSearchOpen(false);
    setQuery("");
    setMenuOpen(false);
    onProductOpen(product);
  };

  return (
    <>
      <div className="relative z-[60] bg-ink-deep text-silk">
        <div className="shell flex h-9 items-center justify-between gap-4 text-[9px] font-medium tracking-[0.06em] sm:text-[10px]">
          <p className="flex items-center gap-2">
            <Icon name="truck" className="h-3.5 w-3.5 text-gold" />
            <span>Free nationwide delivery over {formatBDT(5000)}</span>
          </p>
          <p className="hidden items-center gap-2 text-silk/60 md:flex">
            <span className="h-1 w-1 rotate-45 bg-gold" />
            Handmade in Bangladesh · Shipped with care
          </p>
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${SHOP_CONTACT.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 text-silk/65 transition-colors hover:text-white sm:flex"
            >
              <Icon name="whatsapp" className="h-3 w-3" />
              <span className="hidden sm:inline">Order / track:</span> {SHOP_CONTACT.phoneDisplay}
            </a>
            <a href="#help" className="hidden text-silk/65 transition-colors hover:text-white md:block">
              Help
            </a>
            <a
              href="#admin"
              title="Staff order dashboard"
              className="flex items-center gap-1.5 rounded-full border border-gold/30 px-2 py-0.5 font-semibold text-gold/90 transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold"
            >
              <Icon name="lock" className="h-2.5 w-2.5" />
              Order desk
            </a>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-paper/95 backdrop-blur-md transition-shadow duration-300",
          scrolled ? "border-line shadow-[0_8px_28px_rgba(18,55,44,0.07)]" : "border-transparent"
        )}
      >
        <div className="shell flex h-[70px] items-center justify-between gap-4 lg:h-[82px]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink sm:h-10 sm:w-10 lg:hidden"
              aria-label="Open store menu"
              aria-expanded={menuOpen}
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <a href="#top" aria-label="Easy Silk Route BD shop home" className="shrink-0">
              <Logo />
            </a>
          </div>

          <nav aria-label="Shop categories" className="hidden items-center gap-6 lg:flex xl:gap-8">
            {STORE_NAV.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => chooseCategory(item.category)}
                className={cn(
                  "group relative py-2 text-[12px] font-medium transition-colors",
                  activeCategory === item.category ? "text-ink" : "text-muted hover:text-ink"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px bg-clay transition-all duration-300",
                    activeCategory === item.category ? "w-full" : "w-0 group-hover:w-full"
                  )}
                />
              </button>
            ))}
            <a href="#story" className="py-2 text-[12px] font-medium text-muted transition-colors hover:text-ink">
              Our story
            </a>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search the shop"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-silk sm:h-10 sm:w-10"
            >
              <Icon name="search" className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" />
            </button>
            <button
              type="button"
              onClick={onWishlistOpen}
              aria-label={`Open saved items (${wishlistCount})`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-silk sm:h-10 sm:w-10"
            >
              <Icon name="heart" className="h-[19px] w-[19px]" />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[8px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onCartOpen}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative ml-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-forest sm:ml-1 sm:h-10 sm:w-10"
            >
              <Icon name="bag" className="h-[18px] w-[18px]" />
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-paper bg-clay px-0.5 text-[8px] font-bold text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-paper lg:hidden" role="dialog" aria-modal="true" aria-label="Store menu">
          <div className="flex h-[70px] shrink-0 items-center justify-between border-b border-line px-5">
            <Logo />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink"
              aria-label="Close store menu"
            >
              <Icon name="close" className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-clay">Shop by category</p>
            <div className="mt-3 border-t border-line">
              {CATEGORIES.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => chooseCategory(category.name)}
                  className="flex w-full items-center justify-between border-b border-line py-4 text-left"
                >
                  <span>
                    <span className="block text-[16px] font-medium text-ink">{category.name}</span>
                    <span className="mt-0.5 block text-[10px] text-muted">{category.blurb}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-[9px] text-muted/50">
                      {category.name === "All"
                        ? String(getVisibleProducts().length).padStart(2, "0")
                        : String(getVisibleProducts().filter((p) => p.category === category.name).length).padStart(2, "0")}
                    </span>
                    <Icon name="arrow-up-right" className="h-4 w-4 text-clay" />
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <a href="#story" onClick={() => setMenuOpen(false)} className="rounded-xl border border-line px-4 py-3.5 text-[11.5px] font-semibold text-ink">
                Our story
              </a>
              <a href="#help" onClick={() => setMenuOpen(false)} className="rounded-xl border border-line px-4 py-3.5 text-[11.5px] font-semibold text-ink">
                Help & FAQs
              </a>
            </div>

            <div className="mt-6 rounded-2xl bg-ink p-5 text-silk">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-gold">Need a hand?</p>
              <p className="mt-2 text-[13px] font-medium">We answer quickly, Mon–Sat.</p>
              <a
                href={`https://wa.me/${SHOP_CONTACT.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-silk/80"
              >
                <Icon name="whatsapp" className="h-4 w-4 text-gold" />
                {SHOP_CONTACT.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[70] bg-ink-deep/45 backdrop-blur-sm" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSearchOpen(false);
        }}>
          <div className="max-h-[92vh] overflow-y-auto bg-paper" role="dialog" aria-modal="true" aria-labelledby="search-title">
            <div className="shell py-5 sm:py-7">
              <div className="flex items-center justify-between">
                <p id="search-title" className="eyebrow text-clay">
                  <span className="eyebrow-dot" />
                  Search the collection
                </p>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink hover:bg-silk"
                  aria-label="Close search"
                >
                  <Icon name="close" className="h-4 w-4" />
                </button>
              </div>
              <div className="relative mt-4">
                <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try “jute”, “throw”, “honey”…"
                  className="w-full rounded-xl border border-line bg-white py-4 pl-12 pr-4 text-[14px] text-ink placeholder:text-muted/55 focus:border-forest focus:outline-none"
                  aria-label="Search products"
                />
              </div>

              {!normalizedQuery && (
                <div className="mt-5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-muted">Popular right now</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {["Kantha throw", "Jute tote", "Wild honey", "Stoneware", "Green tea"].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term.split(" ")[0])}
                        className="rounded-full border border-line px-3 py-1.5 text-[10.5px] font-medium text-ink transition-colors hover:bg-silk"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {normalizedQuery && (
                <div className="mt-5 border-t border-line pt-4">
                  {results.length > 0 ? (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {results.map((product) => (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => chooseProduct(product)}
                            className="group flex items-center gap-3 rounded-xl border border-line/80 p-2.5 text-left transition-colors hover:border-forest/30 hover:bg-silk/60"
                          >
                            <img src={product.image} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                            <span className="min-w-0">
                              <span className="block text-[8px] font-bold uppercase tracking-[0.12em] text-clay">{product.category}</span>
                              <span className="mt-0.5 block truncate text-[12px] font-medium text-ink">{product.name}</span>
                              <span className="mt-0.5 block text-[10.5px] text-muted">{formatBDT(product.price)}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const value = query.trim();
                          setSearchOpen(false);
                          setQuery("");
                          onSearchAll(value);
                        }}
                        className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4"
                      >
                        Browse all results in the shop
                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-[13px] font-medium text-ink">No matches for “{query}”</p>
                      <p className="mt-1 text-[11px] text-muted">Try a material, product or category.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
