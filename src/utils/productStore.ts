import { PRODUCTS, type Product } from "../data/shop";

const HIDDEN_KEY = "esr-shop-hidden-products-v1";

function readHidden(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (id): id is string => typeof id === "string" && PRODUCTS.some((product) => product.id === id)
    );
  } catch {
    return [];
  }
}

function writeHidden(ids: string[]): void {
  try {
    localStorage.setItem(HIDDEN_KEY, JSON.stringify(ids));
  } catch {
    // The admin still works for this session if storage is unavailable.
  }
}

export function getHiddenProductIds(): string[] {
  return readHidden();
}

export function isProductHidden(productId: string): boolean {
  return readHidden().includes(productId);
}

/** Removes a product from the live shop (reversible). */
export function hideProduct(productId: string): void {
  const hidden = readHidden();
  if (!hidden.includes(productId)) writeHidden([...hidden, productId]);
}

export function restoreProduct(productId: string): void {
  writeHidden(readHidden().filter((id) => id !== productId));
}

export function restoreAllProducts(): void {
  writeHidden([]);
}

/** Products that are currently visible in the shop. */
export function getVisibleProducts(): Product[] {
  const hidden = readHidden();
  return PRODUCTS.filter((product) => !hidden.includes(product.id));
}
