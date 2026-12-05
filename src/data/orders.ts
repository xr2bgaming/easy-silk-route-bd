import {
  DHAKA_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
  OUTSIDE_SHIPPING,
  PRODUCTS,
  PROMO_PERCENT,
  type CustomerDetails,
} from "./shop";

export type OrderStatus = "new" | "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";

export type AdminOrderLine = {
  name: string;
  option: string;
  qty: number;
  price: number;
  image: string;
};

export type TimelineEntry = {
  at: string;
  label: string;
};

export type AdminOrder = {
  id: string;
  createdAt: string;
  customer: CustomerDetails;
  lines: AdminOrderLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  notes: string;
  timeline: TimelineEntry[];
  isDemo?: boolean;
};

export const ORDERS_KEY = "esr-shop-orders-v1";
export const SEED_FLAG = "esr-shop-orders-seeded-v2";
export const ADMIN_SESSION_KEY = "esr-admin-session";
export const ADMIN_PIN = "336635";

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; badge: string; dot: string; helper: string }
> = {
  new: {
    label: "New",
    badge: "border-clay/25 bg-clay/10 text-clay",
    dot: "bg-clay",
    helper: "Needs your attention",
  },
  confirmed: {
    label: "Confirmed",
    badge: "border-forest/25 bg-forest/10 text-forest",
    dot: "bg-forest",
    helper: "Stock and payment confirmed",
  },
  packed: {
    label: "Packed",
    badge: "border-gold/40 bg-gold/15 text-[#7a5a1f]",
    dot: "bg-gold",
    helper: "Ready for the courier",
  },
  shipped: {
    label: "Shipped",
    badge: "border-ink/20 bg-ink/10 text-ink",
    dot: "bg-ink",
    helper: "On the way to the customer",
  },
  delivered: {
    label: "Delivered",
    badge: "border-[#3f7a5c]/30 bg-[#3f7a5c]/10 text-[#2f664b]",
    dot: "bg-[#3f7a5c]",
    helper: "Completed",
  },
  cancelled: {
    label: "Cancelled",
    badge: "border-line bg-silk text-muted",
    dot: "bg-muted/50",
    helper: "Not proceeding",
  },
};

export const REVENUE_STATUSES: OrderStatus[] = ["confirmed", "packed", "shipped", "delivered"];

export function orderItemCount(order: AdminOrder): number {
  return order.lines.reduce((sum, line) => sum + line.qty, 0);
}

export function isRevenueOrder(order: AdminOrder): boolean {
  return REVENUE_STATUSES.includes(order.status);
}

export function normalizeOrder(raw: unknown): AdminOrder | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<AdminOrder>;
  if (typeof candidate.id !== "string" || !candidate.customer) return null;
  if (!Array.isArray(candidate.lines) || candidate.lines.length === 0) return null;

  const lines = candidate.lines
    .filter((line) => line && typeof line.name === "string")
    .map((line) => ({
      name: line.name,
      option: typeof line.option === "string" ? line.option : "",
      qty: Math.max(1, Number(line.qty) || 1),
      price: Math.max(0, Number(line.price) || 0),
      image: typeof line.image === "string" ? line.image : "",
    }));

  if (lines.length === 0) return null;

  const createdAt =
    typeof candidate.createdAt === "string" && !Number.isNaN(Date.parse(candidate.createdAt))
      ? candidate.createdAt
      : new Date().toISOString();

  const status: OrderStatus =
    candidate.status && candidate.status in STATUS_META ? candidate.status : "new";

  const timeline =
    Array.isArray(candidate.timeline) && candidate.timeline.length > 0
      ? candidate.timeline.filter((entry) => entry && typeof entry.label === "string").map((entry) => ({
          at: typeof entry.at === "string" ? entry.at : createdAt,
          label: entry.label,
        }))
      : [{ at: createdAt, label: "Order placed" }];

  return {
    id: candidate.id,
    createdAt,
    customer: candidate.customer as CustomerDetails,
    lines,
    subtotal: Number(candidate.subtotal) || lines.reduce((sum, line) => sum + line.price * line.qty, 0),
    discount: Number(candidate.discount) || 0,
    shipping: Number(candidate.shipping) || 0,
    total: Number(candidate.total) || 0,
    status,
    notes: typeof candidate.notes === "string" ? candidate.notes : "",
    timeline,
    isDemo: Boolean(candidate.isDemo),
  };
}

export function makeOrderStatusTimeline(createdAt: string, status: OrderStatus): TimelineEntry[] {
  const base: TimelineEntry[] = [{ at: createdAt, label: "Order placed" }];
  if (status !== "new") {
    base.push({ at: createdAt, label: `Marked ${STATUS_META[status].label.toLowerCase()}` });
  }
  return base;
}

const DEMO_CUSTOMERS: (CustomerDetails & { notes?: string })[] = [
  {
    name: "Nusrat Hasan",
    phone: "01711002233",
    email: "nusrat.h@example.com",
    address: "House 24, Road 11, Banani",
    city: "Banani",
    district: "Dhaka",
    notes: "Gift wrap, please don't include the receipt.",
    payment: "cod",
  },
  {
    name: "Tanvir Ahmed",
    phone: "01822334455",
    email: "tanvir.a@example.com",
    address: "Flat 5B, GEC Circle, Nasirabad",
    city: "Nasirabad",
    district: "Chattogram",
    notes: "",
    payment: "bkash",
  },
  {
    name: "Farhana Islam",
    phone: "01933445566",
    email: "farhana@example.com",
    address: "Road 2, Block C, Banasree",
    city: "Banasree",
    district: "Dhaka",
    notes: "Please call before delivery.",
    payment: "cod",
  },
  {
    name: "Rezaul Karim",
    phone: "01644556677",
    email: "rezaul@example.com",
    address: "Sector 7, Uttara Model Town",
    city: "Uttara",
    district: "Dhaka",
    notes: "",
    payment: "bkash",
  },
  {
    name: "Sadia Rahman",
    phone: "01555667788",
    email: "sadia.r@example.com",
    address: "House 8, Shahjalal Uposohor",
    city: "Uposohor",
    district: "Sylhet",
    notes: "",
    payment: "cod",
  },
  {
    name: "Imran Chowdhury",
    phone: "01766778899",
    email: "imran.c@example.com",
    address: "C&B Road, Barishal Sadar",
    city: "Barishal",
    district: "Barishal",
    notes: "Office delivery, 10am–5pm.",
    payment: "cod",
  },
  {
    name: "Ayesha Siddika",
    phone: "01877889900",
    email: "ayesha.s@example.com",
    address: "Road 6, Dhanmondi",
    city: "Dhanmondi",
    district: "Dhaka",
    notes: "",
    payment: "bkash",
  },
  {
    name: "Mahir Hossain",
    phone: "01988990011",
    email: "mahir.h@example.com",
    address: "Kazihata, Rajshahi",
    city: "Kazihata",
    district: "Rajshahi",
    notes: "",
    payment: "cod",
  },
  {
    name: "Naima Akter",
    phone: "01699001122",
    email: "naima.a@example.com",
    address: "House 3, Road 9, Uttara",
    city: "Uttara",
    district: "Dhaka",
    notes: "Send a WhatsApp update before dispatch.",
    payment: "cod",
  },
  {
    name: "Rakib Hasan",
    phone: "01500112233",
    email: "rakib.h@example.com",
    address: "Station Road, Cumilla Sadar",
    city: "Cumilla",
    district: "Cumilla",
    notes: "",
    payment: "bkash",
  },
];

const DEMO_LAYOUT: { picks: number[]; daysAgo: number; status: OrderStatus; promo: boolean }[] = [
  { picks: [0], daysAgo: 0, status: "new", promo: true },
  { picks: [7, 9], daysAgo: 0, status: "new", promo: false },
  { picks: [3], daysAgo: 1, status: "confirmed", promo: false },
  { picks: [1, 11], daysAgo: 1, status: "packed", promo: false },
  { picks: [4], daysAgo: 2, status: "shipped", promo: true },
  { picks: [8], daysAgo: 3, status: "delivered", promo: false },
  { picks: [2, 12], daysAgo: 4, status: "delivered", promo: false },
  { picks: [6], daysAgo: 5, status: "cancelled", promo: false },
  { picks: [0, 9], daysAgo: 6, status: "delivered", promo: false },
  { picks: [10], daysAgo: 8, status: "delivered", promo: false },
  { picks: [5], daysAgo: 10, status: "confirmed", promo: false },
  { picks: [13, 11], daysAgo: 13, status: "delivered", promo: false },
];

export function makeDemoOrders(): AdminOrder[] {
  const now = Date.now();

  return DEMO_LAYOUT.map((layout, index) => {
    const customer = DEMO_CUSTOMERS[index % DEMO_CUSTOMERS.length];
    const lines: AdminOrderLine[] = layout.picks.map((productIndex, lineIndex) => {
      const product = PRODUCTS[productIndex % PRODUCTS.length];
      return {
        name: product.name,
        option: product.options[0]?.values[(index + lineIndex) % product.options[0].values.length] ?? "",
        qty: (index + lineIndex) % 5 === 0 ? 2 : 1,
        price: product.price,
        image: product.image,
      };
    });

    const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
    const discount = layout.promo ? Math.round((subtotal * PROMO_PERCENT) / 100) : 0;
    const shipping =
      subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : customer.district === "Dhaka" ? DHAKA_SHIPPING : OUTSIDE_SHIPPING;
    const total = subtotal - discount + shipping;
    const createdAt = new Date(now - layout.daysAgo * 86400000 - (index + 2) * 3600000).toISOString();

    const timeline: TimelineEntry[] = [{ at: createdAt, label: "Order placed" }];
    if (layout.status !== "new" && layout.status !== "cancelled") {
      timeline.push({
        at: new Date(new Date(createdAt).getTime() + 45 * 60000).toISOString(),
        label: "Confirmed on WhatsApp",
      });
    }
    if (["packed", "shipped", "delivered"].includes(layout.status)) {
      timeline.push({
        at: new Date(new Date(createdAt).getTime() + 5 * 3600000).toISOString(),
        label: "Packed and hand-checked",
      });
    }
    if (["shipped", "delivered"].includes(layout.status)) {
      timeline.push({
        at: new Date(new Date(createdAt).getTime() + 26 * 3600000).toISOString(),
        label: "Handed to the courier",
      });
    }
    if (layout.status === "delivered") {
      timeline.push({
        at: new Date(new Date(createdAt).getTime() + 52 * 3600000).toISOString(),
        label: "Delivered to customer",
      });
    }
    if (layout.status === "cancelled") {
      timeline.push({
        at: new Date(new Date(createdAt).getTime() + 3 * 3600000).toISOString(),
        label: "Cancelled by customer",
      });
    }

    return {
      id: `ESR-${String(483201 + index * 137).padStart(6, "0")}`,
      createdAt,
      customer: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        address: customer.address,
        city: customer.city,
        district: customer.district,
        notes: customer.notes ?? "",
        payment: customer.payment,
      },
      lines,
      subtotal,
      discount,
      shipping,
      total,
      status: layout.status,
      notes: "",
      timeline,
      isDemo: true,
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function formatOrderDate(value: string, withTime = false): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value));
}

export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  return `880${digits}`;
}
