// Dashboard de pedidos multi-loja: lista pedidos, checa entrega e marca como delivered na Shopify.
// Múltiplas lojas: pareia SHOPIFY_ORDERS_TOKEN + SHOPIFY_STORE_DOMAIN (padrão) e sufixos _2, _3...
import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password, x-internal-key",
};

const API_VERSION = "2024-10";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function cleanDomain(v: string | undefined): string {
  return (v || "").trim().replace(/^https?:?\/\//i, "").replace(/\/+$/, "");
}

type Store = { id: string; label: string; domain: string; token: string };

async function listStores(): Promise<Store[]> {
  const stores: Store[] = [];
  const push = (id: string, domainEnv: string, tokenEnv: string, label: string) => {
    const domain = cleanDomain(Deno.env.get(domainEnv));
    const token = Deno.env.get(tokenEnv);
    if (domain && token) stores.push({ id, label, domain, token });
  };
  push("store_1", "SHOPIFY_STORE_DOMAIN", "SHOPIFY_ORDERS_TOKEN", "Loja 1");
  for (let i = 2; i <= 10; i++) {
    push(`store_${i}`, `SHOPIFY_STORE_DOMAIN_${i}`, `SHOPIFY_ORDERS_TOKEN_${i}`, `Loja ${i}`);
  }
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (url && key) {
      const sb = createClient(url, key);
      const { data } = await sb
        .from("shopify_stores")
        .select("id,label,domain,access_token,enabled")
        .eq("enabled", true);
      for (const r of data || []) {
        const d = cleanDomain(r.domain);
        if (d && r.access_token) stores.push({ id: `db_${r.id}`, label: r.label, domain: d, token: r.access_token });
      }
    }
  } catch (e) {
    console.warn("[listStores] db fetch failed:", (e as Error).message);
  }
  return stores;
}

async function shopifyFetch(store: Store, path: string, init?: RequestInit) {
  const url = `https://${store.domain}/admin/api/${API_VERSION}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "X-Shopify-Access-Token": store.token,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  return res;
}

// Dias após o envio pra assumir que o pedido foi entregue (Shopify raramente
// recebe shipment_status=delivered da transportadora — precisa de heurística)
const DELIVERY_ASSUMED_DAYS = Number(Deno.env.get("DELIVERY_ASSUMED_DAYS") || "20");

function daysSince(dateStr: string | null | undefined): number {
  if (!dateStr) return 0;
  const t = new Date(dateStr).getTime();
  if (!t) return 0;
  return (Date.now() - t) / 86400000;
}

// Retorna o status "amigável" combinando fulfillment + shipment + tempo
function computeStatus(order: any): { status: string; delivered: boolean; assumed_delivered: boolean } {
  const fulfillments = order.fulfillments || [];
  if (fulfillments.length === 0) {
    if (order.cancelled_at) return { status: "cancelled", delivered: false, assumed_delivered: false };
    return { status: order.financial_status === "paid" ? "paid" : "pending", delivered: false, assumed_delivered: false };
  }
  const anyDelivered = fulfillments.some((f: any) => f.shipment_status === "delivered");
  if (anyDelivered) return { status: "delivered", delivered: true, assumed_delivered: false };

  // Heurística: fulfillment antigo => assume entregue
  const oldest = Math.max(
    ...fulfillments
      .filter((f: any) => f.status === "success")
      .map((f: any) => daysSince(f.created_at || f.updated_at)),
  );
  if (oldest >= DELIVERY_ASSUMED_DAYS) {
    return { status: "delivered", delivered: true, assumed_delivered: true };
  }

  const shipStatuses = fulfillments.map((f: any) => f.shipment_status).filter(Boolean);
  if (shipStatuses.includes("out_for_delivery")) return { status: "out_for_delivery", delivered: false, assumed_delivered: false };
  if (shipStatuses.includes("in_transit")) return { status: "in_transit", delivered: false, assumed_delivered: false };
  if (shipStatuses.includes("attempted_delivery")) return { status: "attempted_delivery", delivered: false, assumed_delivered: false };
  if (shipStatuses.includes("ready_for_pickup")) return { status: "ready_for_pickup", delivered: false, assumed_delivered: false };
  if (shipStatuses.includes("failure")) return { status: "failure", delivered: false, assumed_delivered: false };
  return { status: "shipped", delivered: false, assumed_delivered: false };
}

async function listOrders(store: Store, limit = 100) {
  const fields =
    "id,name,order_number,created_at,updated_at,financial_status,fulfillment_status,cancelled_at,total_price,currency,customer,shipping_address,fulfillments,line_items";
  const res = await shopifyFetch(
    store,
    `/orders.json?status=any&limit=${limit}&fields=${fields}`,
  );
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`shopify list ${store.id} ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = await res.json();
  const orders = (data.orders || []).map((o: any) => {
    const { status, delivered, assumed_delivered } = computeStatus(o);
    return {
      store_id: store.id,
      store_label: store.label,
      id: o.id,
      name: o.name,
      created_at: o.created_at,
      updated_at: o.updated_at,
      financial_status: o.financial_status,
      fulfillment_status: o.fulfillment_status,
      cancelled_at: o.cancelled_at,
      total_price: o.total_price,
      currency: o.currency,
      customer_name:
        [o.customer?.first_name, o.customer?.last_name].filter(Boolean).join(" ") ||
        o.shipping_address?.name ||
        "",
      customer_email: o.customer?.email || o.email || "",
      shipping_city: o.shipping_address?.city || "",
      shipping_country: o.shipping_address?.country_code || o.shipping_address?.country || "",
      items: (o.line_items || []).map((li: any) => ({ title: li.title, qty: li.quantity })),
      fulfillments: (o.fulfillments || []).map((f: any) => ({
        id: f.id,
        status: f.status,
        shipment_status: f.shipment_status,
        tracking_number: f.tracking_number,
        tracking_url: f.tracking_url,
        tracking_company: f.tracking_company,
        created_at: f.created_at,
        updated_at: f.updated_at,
      })),
      status,
      delivered,
      assumed_delivered,
    };
  });
  return orders;
}

async function postDeliveredEvent(store: Store, orderId: number, fulfillmentId: number) {
  const res = await shopifyFetch(
    store,
    `/orders/${orderId}/fulfillments/${fulfillmentId}/events.json`,
    {
      method: "POST",
      body: JSON.stringify({ event: { status: "delivered" } }),
    },
  );
  if (!res.ok) {
    const t = await res.text();
    // Se já estiver delivered, Shopify pode aceitar/ignorar; loga e segue
    throw new Error(`shopify event ${res.status}: ${t.slice(0, 200)}`);
  }
  return await res.json();
}

async function markOrderDelivered(store: Store, orderId: number) {
  // Buscar fulfillments do pedido
  const res = await shopifyFetch(store, `/orders/${orderId}/fulfillments.json`);
  if (!res.ok) throw new Error(`shopify fulfillments ${res.status}`);
  const data = await res.json();
  const fs = data.fulfillments || [];
  if (fs.length === 0) throw new Error("Pedido sem fulfillment (não foi enviado ainda)");
  const results: any[] = [];
  for (const f of fs) {
    if (f.status !== "success") continue;
    try {
      const r = await postDeliveredEvent(store, orderId, f.id);
      results.push({ fulfillment_id: f.id, ok: true, event: r?.fulfillment_event?.id });
    } catch (e) {
      results.push({ fulfillment_id: f.id, ok: false, error: String((e as Error).message) });
    }
  }
  return results;
}

async function autoSync() {
  // Para cada loja, marca como delivered no Shopify todos os pedidos que
  // estão como entregues (shipment_status ou heurística de tempo).
  const stores = await listStores();
  const summary: any[] = [];
  for (const store of stores) {
    try {
      const orders = await listOrders(store, 250);
      let updated = 0;
      for (const o of orders) {
        if (!o.delivered) continue;
        for (const f of o.fulfillments) {
          if (f.status !== "success") continue;
          try {
            const evRes = await shopifyFetch(
              store,
              `/orders/${o.id}/fulfillments/${f.id}/events.json`,
            );
            if (!evRes.ok) continue;
            const evData = await evRes.json();
            const events = evData.fulfillment_events || [];
            const hasDelivered = events.some((e: any) => e.status === "delivered");
            if (!hasDelivered) {
              await postDeliveredEvent(store, o.id, f.id);
              updated++;
            }
          } catch (e) {
            console.warn(`[auto-sync] ${store.id} order ${o.name} f ${f.id}: ${(e as Error).message}`);
          }
        }
      }
      summary.push({ store: store.id, checked: orders.length, updated });
    } catch (e) {
      summary.push({ store: store.id, error: String((e as Error).message) });
    }
  }
  return summary;
}


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const internalKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const providedPwd = req.headers.get("x-admin-password") || "";
    const providedInternal = req.headers.get("x-internal-key") || "";
    const isAdmin = adminPwd && providedPwd === adminPwd;
    const isInternal = internalKey && providedInternal === internalKey;

    // auto_sync pode ser chamado por cron (internal key) ou admin
    if (action === "auto_sync") {
      if (!isAdmin && !isInternal) return json({ error: "unauthorized" }, 401);
      const summary = await autoSync();
      return json({ ok: true, summary });
    }

    if (!isAdmin) return json({ error: "unauthorized" }, 401);

    if (action === "verify") return json({ ok: true });

    if (action === "list_stores") {
      return json({ stores: (await listStores()).map((s) => ({ id: s.id, label: s.label, domain: s.domain })) });
    }

    if (action === "list") {
      const stores = await listStores();
      if (stores.length === 0) return json({ orders: [], warning: "Nenhuma loja configurada" });
      const all: any[] = [];
      const errors: any[] = [];
      for (const s of stores) {
        try {
          const os = await listOrders(s, Number(body.limit) || 100);
          all.push(...os);
        } catch (e) {
          errors.push({ store: s.id, error: String((e as Error).message) });
        }
      }
      all.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      return json({ orders: all, errors });
    }

    if (action === "mark_delivered") {
      const storeId = String(body.store_id || "");
      const orderId = Number(body.order_id);
      if (!storeId || !orderId) return json({ error: "store_id e order_id obrigatórios" }, 400);
      const store = (await listStores()).find((s) => s.id === storeId);
      if (!store) return json({ error: "loja não encontrada" }, 404);
      const results = await markOrderDelivered(store, orderId);
      return json({ ok: true, results });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error("[orders-admin] error", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
