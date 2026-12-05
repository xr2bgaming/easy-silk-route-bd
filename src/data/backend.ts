import type { AdminOrder, OrderStatus } from "./orders";

/**
 * Optional shared order database (Supabase).
 *
 * Leave both values empty to keep working in local-only mode: orders are saved
 * in the admin's browser. To see orders from every device, create a free
 * Supabase project, run the SQL in ORDER-DASHBOARD.md, then paste the project
 * URL and anon public key below and rebuild.
 */
export const BACKEND = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  table: "orders",
};

const OVERRIDE_KEY = "esr-backend-config-v1";

export type BackendConfig = { supabaseUrl: string; supabaseAnonKey: string; table: string };

/** The dashboard can save its own connection in this browser (no rebuild needed). */
export function getBackendConfig(): BackendConfig {
  try {
    const raw = JSON.parse(localStorage.getItem(OVERRIDE_KEY) ?? "null") as Partial<BackendConfig> | null;
    if (raw?.supabaseUrl && raw?.supabaseAnonKey) {
      return {
        supabaseUrl: raw.supabaseUrl,
        supabaseAnonKey: raw.supabaseAnonKey,
        table: raw.table || BACKEND.table,
      };
    }
  } catch {
    // fall through to the code-level defaults
  }
  return { ...BACKEND };
}

export function saveBackendConfig(config: BackendConfig | null): void {
  try {
    if (config) localStorage.setItem(OVERRIDE_KEY, JSON.stringify(config));
    else localStorage.removeItem(OVERRIDE_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

export function backendConfigured(): boolean {
  const config = getBackendConfig();
  return Boolean(config.supabaseUrl.trim() && config.supabaseAnonKey.trim() && config.table.trim());
}

function endpoint(query = ""): string {
  const config = getBackendConfig();
  return `${config.supabaseUrl.replace(/\/$/, "")}/rest/v1/${config.table}${query}`;
}

function headers(): HeadersInit {
  const config = getBackendConfig();
  return {
    apikey: config.supabaseAnonKey,
    Authorization: `Bearer ${config.supabaseAnonKey}`,
    "Content-Type": "application/json",
  };
}

/** Saves or updates one order on the shared server. */
export async function pushOrderRemote(order: AdminOrder): Promise<boolean> {
  if (!backendConfigured()) return false;
  try {
    const response = await fetch(endpoint("?on_conflict=id"), {
      method: "POST",
      headers: { ...headers(), Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify([
        {
          id: order.id,
          created_at: order.createdAt,
          status: order.status,
          customer_name: order.customer.name,
          customer_phone: order.customer.phone,
          total: order.total,
          payload: order,
        },
      ]),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function updateOrderRemote(order: AdminOrder): Promise<boolean> {
  if (!backendConfigured()) return false;
  try {
    const response = await fetch(endpoint(`?id=eq.${encodeURIComponent(order.id)}`), {
      method: "PATCH",
      headers: { ...headers(), Prefer: "return=minimal" },
      body: JSON.stringify({ status: order.status, payload: order }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function deleteOrderRemote(id: string): Promise<boolean> {
  if (!backendConfigured()) return false;
  try {
    const response = await fetch(endpoint(`?id=eq.${encodeURIComponent(id)}`), {
      method: "DELETE",
      headers: headers(),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function fetchRemoteOrders(): Promise<AdminOrder[] | null> {
  if (!backendConfigured()) return null;
  try {
    const response = await fetch(endpoint("?select=payload&order=created_at.desc&limit=500"), {
      headers: headers(),
    });
    if (!response.ok) return null;
    const rows = (await response.json()) as { payload?: AdminOrder }[];
    return rows.map((row) => row.payload).filter((order): order is AdminOrder => Boolean(order?.id));
  } catch {
    return null;
  }
}

export const REMOTE_STATUSES: OrderStatus[] = [
  "new",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];
