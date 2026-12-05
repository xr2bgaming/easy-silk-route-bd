import { useEffect, useMemo, useState } from "react";
import { AdminApp } from "./components/admin/AdminApp";
import { Icon } from "./components/Icons";
import { CheckoutModal } from "./components/store/CheckoutModal";
import { CartDrawer, WishlistDrawer } from "./components/store/Drawers";
import { ProductModal } from "./components/store/ProductModal";
import { Shop } from "./components/store/Shop";
import { ShopHero } from "./components/store/ShopHero";
import { StoreFooter } from "./components/store/StoreFooter";
import { StoreHeader } from "./components/store/StoreHeader";
import { HelpCenter, ReviewsSection, StorySection } from "./components/store/StorySections";
import {
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  PROMO_CODE,
  PROMO_PERCENT,
  SHOP_CONTACT,
  type CartLine,
  type Category,
  type CustomerDetails,
  type PlacedOrder,
  type Product,
  type SortKey,
} from "./data/shop";
import { makeOrderStatusTimeline, type AdminOrder } from "./data/orders";
import { backendConfigured, pushOrderRemoteDetailed } from "./data/backend";
import { saveOrder } from "./utils/orderStore";

const CART_KEY = "esr-shop-cart-v1";
const WISHLIST_KEY = "esr-shop-wishlist-v1";

function loadCart(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item): item is CartLine => {
        if (!item || typeof item !== "object") return false;
        const candidate = item as Partial<CartLine>;
        return (
          typeof candidate.key === "string" &&
          typeof candidate.productId === "string" &&
          typeof candidate.qty === "number" &&
          typeof candidate.option === "string" &&
          PRODUCTS.some((product) => product.id === candidate.productId)
        );
      })
      .map((line) => ({ ...line, qty: Math.max(1, Math.min(20, Math.round(line.qty))) }));
  } catch {
    return [];
  }
}

function loadWishlist(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(WISHLIST_KEY) ?? "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter((id): id is string => typeof id === "string" && PRODUCTS.some((product) => product.id === id));
  } catch {
    return [];
  }
}

type Toast = { id: number; message: string; action?: "cart" } | null;

export default function App() {
  const [cart, setCart] = useState<CartLine[]>(loadCart);
  const [wishlist, setWishlist] = useState<string[]>(loadWishlist);
  const [category, setCategory] = useState<Category | "All">("All");
  const [sort, setSort] = useState<SortKey>("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [hash, setHash] = useState(() => {
    try {
      return window.location.hash;
    } catch {
      return "";
    }
  });

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Cart still works in memory if storage is unavailable.
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Wishlist still works in memory if storage is unavailable.
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const cartLines = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = PRODUCTS.find((item) => item.id === line.productId);
        return product ? [{ ...line, product }] : [];
      }),
    [cart]
  );

  const savedProducts = useMemo(
    () => PRODUCTS.filter((product) => wishlist.includes(product.id)),
    [wishlist]
  );

  const cartCount = cartLines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = cartLines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const discount = promoApplied ? Math.round((subtotal * PROMO_PERCENT) / 100) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 80;
  const total = subtotal - discount + shipping;

  const notify = (message: string, action?: "cart") => {
    setToast({ id: Date.now(), message, action });
  };

  const openProduct = (product: Product) => {
    setWishlistOpen(false);
    setActiveProduct(product);
  };

  const addToCart = (product: Product, option?: string, qty = 1) => {
    const selectedOption = option ?? product.options[0]?.values[0] ?? "";
    const key = `${product.id}::${selectedOption}`;
    setCart((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, qty: Math.min(product.stock, line.qty + qty) } : line
        );
      }
      return [...current, { key, productId: product.id, qty: Math.min(product.stock, qty), option: selectedOption }];
    });
    notify(`${product.name} added to your bag`, "cart");
  };

  const quickAdd = (product: Product) => {
    if (product.options.length > 0) {
      openProduct(product);
      return;
    }
    addToCart(product);
  };

  const changeQty = (key: string, qty: number) => {
    setCart((current) => current.map((line) => (line.key === key ? { ...line, qty } : line)));
  };

  const removeLine = (key: string) => {
    setCart((current) => current.filter((line) => line.key !== key));
  };

  const toggleWishlist = (product: Product) => {
    setWishlist((current) => {
      if (current.includes(product.id)) {
        notify(`${product.name} removed from saved pieces`);
        return current.filter((id) => id !== product.id);
      }
      notify(`${product.name} saved for later`);
      return [...current, product.id];
    });
  };

  const addFromWishlist = (product: Product) => {
    quickAdd(product);
  };

  const applyPromo = (code: string) => {
    if (code.trim().toUpperCase() !== PROMO_CODE) return false;
    setPromoApplied(true);
    return true;
  };

  const selectCategory = (next: Category | "All") => {
    setCategory(next);
    setSearchQuery("");
    window.setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const openCheckout = () => {
    if (cartLines.length === 0) return;
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const placeOrder = (customer: CustomerDetails, totals: { shipping: number; total: number }): PlacedOrder => {
    const createdAt = new Date().toISOString();
    const order: AdminOrder = {
      id: `ESR-${String(Date.now()).slice(-6)}`,
      createdAt,
      customer,
      lines: cartLines.map((line) => ({
        name: line.product.name,
        option: line.option,
        qty: line.qty,
        price: line.product.price,
        image: line.product.image,
      })),
      subtotal,
      discount,
      shipping: totals.shipping,
      total: totals.total,
      status: "new",
      notes: "",
      timeline: makeOrderStatusTimeline(createdAt, "new"),
    };

    saveOrder(order);

    // Send it to the shared Supabase database straight away so the owner sees it
    // even if the customer never opens WhatsApp.
    if (backendConfigured()) {
      void pushOrderRemoteDetailed(order).then((result) => {
        if (!result.ok) {
          console.warn("[orders] Supabase save failed", result);
          setToast({
            id: Date.now(),
            message: "Order saved on this device, but the shop's database did not receive it. Please send it on WhatsApp.",
          });
        }
      });
    }

    setCart([]);
    setPromoApplied(false);
    return order;
  };

  const closeCheckout = () => {
    setCheckoutOpen(false);
    setToast(null);
  };

  const wantsAdmin =
    hash === "#admin" ||
    hash.startsWith("#admin") ||
    hash === "#orders" ||
    hash === "#dashboard";
  if (wantsAdmin) {
    return <AdminApp />;
  }

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <StoreHeader
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        activeCategory={category}
        onCategorySelect={selectCategory}
        onCartOpen={() => setCartOpen(true)}
        onWishlistOpen={() => setWishlistOpen(true)}
        onProductOpen={openProduct}
        onSearchAll={(query) => {
          setSearchQuery(query);
          setCategory("All");
          window.setTimeout(() => {
            document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
          }, 60);
        }}
      />

      <main id="main-content">
        <ShopHero
          onProductOpen={() => openProduct(PRODUCTS[0])}
          onAddHero={() => quickAdd(PRODUCTS[0])}
        />
        <Shop
          category={category}
          sort={sort}
          searchQuery={searchQuery}
          wishlist={wishlist}
          onCategoryChange={setCategory}
          onSortChange={setSort}
          onClearSearch={() => setSearchQuery("")}
          onProductOpen={openProduct}
          onAdd={quickAdd}
          onToggleWishlist={toggleWishlist}
        />
        <StorySection />
        <ReviewsSection />
        <HelpCenter />
      </main>

      <StoreFooter onCategorySelect={selectCategory} />

      <a
        href={`https://wa.me/${SHOP_CONTACT.whatsapp}?text=${encodeURIComponent("Hello Easy Silk Route BD, I have a question about the shop.")}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Easy Silk Route BD on WhatsApp"
        className="group fixed bottom-5 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-forest text-white shadow-[0_10px_30px_rgba(9,37,28,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink sm:bottom-6 sm:right-6"
      >
        <Icon name="whatsapp" className="h-5 w-5" />
        <span className="pointer-events-none absolute right-full mr-2.5 hidden whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[9.5px] font-semibold tracking-wide text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 sm:block">
          Chat with us
        </span>
      </a>

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="toast-in fixed bottom-5 left-1/2 z-[95] flex w-[calc(100%-6rem)] max-w-[330px] -translate-x-1/2 items-center gap-2.5 rounded-xl border border-white/10 bg-ink px-3.5 py-3 text-white shadow-xl sm:bottom-6 sm:left-6 sm:w-auto sm:translate-x-0 lg:max-w-[380px]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
            <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} />
          </span>
          <p className="min-w-0 flex-1 text-[10px] font-medium leading-snug">{toast.message}</p>
          {toast.action === "cart" && (
            <button
              type="button"
              onClick={() => {
                setCartOpen(true);
                setToast(null);
              }}
              className="shrink-0 rounded-full bg-white/10 px-2.5 py-1.5 text-[8.5px] font-semibold uppercase tracking-wide text-white transition-colors hover:bg-white/20"
            >
              View bag
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="shrink-0 text-white/40 transition-colors hover:text-white"
          >
            <Icon name="close" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          lines={cartLines}
          subtotal={subtotal}
          discount={discount}
          shipping={shipping}
          total={total}
          promoApplied={promoApplied}
          onClose={() => setCartOpen(false)}
          onQtyChange={changeQty}
          onRemove={removeLine}
          onApplyPromo={applyPromo}
          onRemovePromo={() => setPromoApplied(false)}
          onCheckout={openCheckout}
        />
      )}

      {wishlistOpen && (
        <WishlistDrawer
          products={savedProducts}
          onClose={() => setWishlistOpen(false)}
          onRemove={(product) => toggleWishlist(product)}
          onAdd={addFromWishlist}
          onOpen={openProduct}
        />
      )}

      {activeProduct && (
        <ProductModal
          product={activeProduct}
          saved={wishlist.includes(activeProduct.id)}
          onClose={() => setActiveProduct(null)}
          onAdd={(option, qty) => addToCart(activeProduct, option, qty)}
          onToggleWishlist={() => toggleWishlist(activeProduct)}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          lines={cartLines}
          subtotal={subtotal}
          discount={discount}
          promoApplied={promoApplied}
          onClose={closeCheckout}
          onPlaceOrder={placeOrder}
        />
      )}
    </div>
  );
}
