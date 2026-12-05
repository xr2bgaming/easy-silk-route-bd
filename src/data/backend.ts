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

export function backendConfigured(): boolean {
  return Boolean(
    BACKEND.supabaseUrl.trim() && BACKEND.supabaseAnonKey.trim() && BACKEND.table.trim()
  );
}

function endpoint(query = ""): string {
  return `${BACKEND.supabaseUrl.replace(/\/$/, "")}/rest/v1/${BACKEND.table}${query}`;
}

function headers(): HeadersInit {
  return {
    apikey: BACKEND.supabaseAnonKey,
    Authorization: `Bearer ${BACKEND.supabaseAnonKey}`,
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
