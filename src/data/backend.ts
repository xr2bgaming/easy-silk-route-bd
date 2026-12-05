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
  supabaseUrl: "https://cdkmdpskfifvummanmfw.supabase.co",
  supabaseAnonKey: "sb_publishable_QvWO2f0RWGxKfS1srFdWWw_0q-HhxFM",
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

export type RemoteResult = {
  ok: boolean;
  status?: number;
  code?: string;
  message?: string;
  reason?: "not-configured" | "network" | "permission" | "missing-table" | "bad-request" | "server";
};

function classify(status: number, body: string): Pick<RemoteResult, "reason" | "code" | "message"> {
  let code = "";
  let message = body.slice(0, 300);
  try {
    const parsed = JSON.parse(body) as { code?: string; message?: string; hint?: string };
    code = parsed.code ?? "";
    message = [parsed.message, parsed.hint].filter(Boolean).join(" — ").slice(0, 300);
  } catch {
    // keep the raw text
  }

  if (status === 401 || status === 403 || code === "42501" || code === "PGRST301") {
    return { reason: "permission", code: code || "401/403", message: message || "The anon key or row-level security blocked this request." };
  }
  if (status === 404 || code === "42P01" || code === "PGRST205") {
    return { reason: "missing-table", code: code || "404", message: message || "The orders table was not found." };
  }
  if (status === 400 || code === "22P02" || code === "23502" || code === "23505" || code === "PGRST204") {
    return { reason: "bad-request", code: code || "400", message: message || "The table columns do not match the order data." };
  }
  return { reason: "server", code: code || String(status), message: message || "The server rejected the request." };
}

/** Saves or updates one order on the shared server, with a detailed result. */
export async function pushOrderRemoteDetailed(order: AdminOrder): Promise<RemoteResult> {
  if (!backendConfigured()) return { ok: false, reason: "not-configured", message: "No Supabase URL/key saved in this browser." };
  try {
    const response = await fetch(endpoint("?on_conflict=id"), {
      method: "POST",
      headers: { ...headers(), Prefer: "resolution=merge-duplicates,return=minimal" },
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

    if (response.ok) return { ok: true, status: response.status };

    const body = await response.text();
    return { ok: false, status: response.status, ...classify(response.status, body) };
  } catch (error) {
    return {
      ok: false,
      reason: "network",
      message: error instanceof Error ? error.message : "Network request failed.",
    };
  }
}

/** Saves or updates one order on the shared server. */
export async function pushOrderRemote(order: AdminOrder): Promise<boolean> {
  const result = await pushOrderRemoteDetailed(order);
  return result.ok;
}

/**
 * Full connection test used by the dashboard:
 * reads the table, writes a real row, reads it back and deletes it.
 */
export async function testBackendConnection(): Promise<{
  config: BackendConfig;
  steps: { label: string; ok: boolean; detail: string }[];
}> {
  const config = getBackendConfig();
  const steps: { label: string; ok: boolean; detail: string }[] = [];

  if (!backendConfigured()) {
    return {
      config,
      steps: [
        {
          label: "Connection details",
          ok: false,
          detail: "No Project URL or anon key saved in this browser yet.",
        },
      ],
    };
  }

  steps.push({
    label: "Connection details found",
    ok: true,
    detail: `${config.supabaseUrl} · table “${config.table}” · key ends …${config.supabaseAnonKey.slice(-6)}`,
  });

  const testId = `ESR-TEST-${Date.now()}`;
  const testOrder = {
    id: testId,
    created_at: new Date().toISOString(),
    status: "new",
    customer_name: "Connection test",
    customer_phone: "00000000000",
    total: 0,
    payload: {
      id: testId,
      customer: { name: "Connection test", phone: "00000000000", email: "", address: "", city: "", district: "", notes: "", payment: "cod" },
      lines: [{ name: "Test", option: "", qty: 1, price: 0, image: "" }],
      total: 0,
      status: "new",
    },
  };

  try {
    const insert = await fetch(endpoint(), {
      method: "POST",
      headers: { ...headers(), Prefer: "return=minimal" },
      body: JSON.stringify([testOrder]),
    });
    if (!insert.ok) {
      const body = await insert.text();
      const info = classify(insert.status, body);
      steps.push({ label: "Write (insert) permission", ok: false, detail: `${info.code ?? insert.status}: ${info.message ?? "rejected"}` });
      return { config, steps };
    }
    steps.push({ label: "Write (insert) permission", ok: true, detail: "A test order was inserted successfully." });

    const read = await fetch(endpoint(`?select=id&id=eq.${encodeURIComponent(testId)}`), { headers: headers() });
    const rows = read.ok ? ((await read.json()) as { id: string }[]) : [];
    steps.push({
      label: "Read (select) permission",
      ok: read.ok && rows.length === 1,
      detail: read.ok ? (rows.length === 1 ? "Test order was read back." : "Inserted row was not returned — check the select policy.") : `HTTP ${read.status}: ${(await read.text()).slice(0, 200)}`,
    });

    const remove = await fetch(endpoint(`?id=eq.${encodeURIComponent(testId)}`), { method: "DELETE", headers: headers() });
    steps.push({
      label: "Delete permission",
      ok: remove.ok,
      detail: remove.ok ? "Test order removed." : `HTTP ${remove.status}: ${(await remove.text()).slice(0, 200)}`,
    });
  } catch (error) {
    steps.push({
      label: "Network reachability",
      ok: false,
      detail: error instanceof Error ? error.message : "Could not reach Supabase.",
    });
  }

  return { config, steps };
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
