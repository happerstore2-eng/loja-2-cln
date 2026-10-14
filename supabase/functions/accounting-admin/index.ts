// Dashboard de Contabilidade: agrega pedidos das lojas Shopify + custos (COGS)
// + gasto de anúncios manual, agrupa por dia/semana/mês, calcula lucro/ROAS/CPA.
import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { accountingDate, storeDayKey } from "../_shared/accounting-dates.ts";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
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

type Store = { id: string; label: string; domain: string; token: string; timeZone?: string; kind?: "shopify" | "whop" };

async function listStores(): Promise<Store[]> {
  const stores: Store[] = [];
  const push = (id: string, dEnv: string, tEnv: string, label: string) => {
    const domain = cleanDomain(Deno.env.get(dEnv));
    const token = Deno.env.get(tEnv);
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
  if (Deno.env.get("WHOP_API_KEY")) {
    stores.push({ id: "whop", label: "Whop", domain: "whop.com", token: Deno.env.get("WHOP_API_KEY")!, kind: "whop" });
  }
  await Promise.all(stores.filter((s) => s.kind !== "whop").map(async (store) => {
    const res = await fetch(`https://${store.domain}/admin/api/${API_VERSION}/shop.json?fields=iana_timezone`, {
      headers: { "X-Shopify-Access-Token": store.token },
    }).catch(() => null);
    if (!res?.ok) return;
    const data = await res.json();
    store.timeZone = data.shop?.iana_timezone || "America/Sao_Paulo";
  }));
  return stores;
}

// ===== Whop: paid payments normalized to the Shopify order shape =====
let whopProductNames: Map<string, string> | null = null;

async function loadWhopProductNames(token: string): Promise<Map<string, string>> {
  if (whopProductNames) return whopProductNames;
  const map = new Map<string, string>();
  try {
    const r = await fetch("https://api.whop.com/api/v2/products?per=50&page=1", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (r.ok) {
      const j = await r.json();
      for (const p of j.data || []) {
        if (p?.id) map.set(String(p.id), String(p.name || p.title || p.id));
      }
    }
  } catch (e) {
    console.warn("[whop products]", (e as Error).message);
  }
  whopProductNames = map;
  return map;
}

async function fetchWhopOrders(token: string, sinceIso: string): Promise<any[]> {
  const sinceSec = Math.floor(new Date(sinceIso).getTime() / 1000);
  const names = await loadWhopProductNames(token);
  const out: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://api.whop.com/api/v2/payments?per=50&page=${page}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) throw new Error(`whop ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    const rows: any[] = j.data || [];
    let older = false;
    for (const p of rows) {
      const created = Number(p.created_at || 0);
      if (created && created < sinceSec) { older = true; continue; }
      if (String(p.status || "").toLowerCase() !== "paid") continue;
      const revenue = Number(p.final_amount ?? p.total ?? 0);
      const refunded = Number(p.refunded_amount || 0);
      if (revenue <= 0) continue;
      const qty = Math.max(1, Number(p.metadata?.quantity || p.membership_metadata?.quantity || 1));
      const productId = String(p.product || p.access_pass || "");
      out.push({
        id: p.id,
        name: p.id,
        created_at: new Date(created * 1000).toISOString(),
        cancelled_at: refunded >= revenue ? new Date(created * 1000).toISOString() : null,
        financial_status: refunded > 0 ? "refunded" : "paid",
        total_price: revenue - refunded,
        currency: String(p.currency || "usd").toUpperCase(),
        line_items: [{
          title: names.get(productId) || productId || "Whop product",
          quantity: qty,
          price: qty > 0 ? Number(p.subtotal ?? revenue) / qty : Number(p.subtotal ?? revenue),
          product_id: `whop:${productId}`,
          variant_id: null,
          sku: null,
        }],
      });
    }
    const totalPages = Number(j.pagination?.total_page || j.pagination?.total_pages || 1);
    if (older || page >= totalPages) break;
  }
  return out;
}

async function shopifyFetchOrdersPage(store: Store, sinceIso: string, cursor?: string) {
  const params = new URLSearchParams({
    limit: "250",
    fields:
      "id,name,created_at,cancelled_at,financial_status,total_price,subtotal_price,total_discounts,currency,line_items",
  });
  if (cursor) {
    params.set("page_info", cursor);
  } else {
    params.set("status", "any");
    params.set("created_at_min", sinceIso);
  }
  const url = `https://${store.domain}/admin/api/${API_VERSION}/orders.json?${params.toString()}`;
  const res = await fetch(url, {
    headers: { "X-Shopify-Access-Token": store.token, "Content-Type": "application/json" },
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`shopify ${store.id} ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = await res.json();
  // Extract next page_info from Link header
  const link = res.headers.get("link") || res.headers.get("Link") || "";
  const m = link.match(/<[^>]*[?&]page_info=([^&>]+)[^>]*>;\s*rel="next"/);
  return { orders: data.orders || [], next: m ? m[1] : null };
}

async function fetchAllOrders(store: Store, sinceIso: string) {
  if (store.kind === "whop") return await fetchWhopOrders(store.token, sinceIso);
  const all: any[] = [];
  let cursor: string | undefined = undefined;
  for (let i = 0; i < 10; i++) {
    const { orders, next }: { orders: any[]; next: string | null } =
      await shopifyFetchOrdersPage(store, sinceIso, cursor);
    all.push(...orders);
    if (!next) break;
    cursor = next;
  }
  return all.map((o) => ({
    ...o,
    source_created_at: o.created_at,
    created_at: accountingDate(o.created_at, store.timeZone),
  }));
}

async function loadAdminVariantMap(sb: any) {
  const map = new Map<string, { product_id: string; title: string | null }>();
  const { data: products } = await sb.from("admin_products").select("handle,title");
  const titleByHandle = new Map<string, string>();
  for (const p of products || []) {
    if (p.handle) titleByHandle.set(String(p.handle), String(p.title || p.handle));
  }

  const { data: configs } = await sb.from("checkout_configs").select("variants");
  for (const cfg of configs || []) {
    const variants = (cfg.variants || {}) as Record<string, unknown>;
    for (const [key, value] of Object.entries(variants)) {
      if (!key.startsWith("admin:")) continue;
      const variantId = String(value || "").trim();
      if (!variantId) continue;
      const handle = key.slice("admin:".length);
      map.set(variantId, { product_id: key, title: titleByHandle.get(handle) || handle });
    }
  }
  return map;
}

function accountingProductId(li: any, adminVariantMap: Map<string, { product_id: string; title: string | null }>) {
  const variantId = li.variant_id != null ? String(li.variant_id) : "";
  const adminProduct = variantId ? adminVariantMap.get(variantId) : undefined;
  return adminProduct?.product_id || (li.product_id != null ? String(li.product_id) : null);
}

function accountingProductTitle(li: any, adminVariantMap: Map<string, { product_id: string; title: string | null }>) {
  const variantId = li.variant_id != null ? String(li.variant_id) : "";
  return (variantId ? adminVariantMap.get(variantId)?.title : null) || li.title || "";
}

// Brazil timezone (UTC-3, no DST)
const TZ_OFFSET_MIN = -180;

function shiftToTz(d: Date): Date {
  return new Date(d.getTime() + TZ_OFFSET_MIN * 60_000);
}

function ymd(d: Date): string {
  const s = shiftToTz(d);
  const y = s.getUTCFullYear();
  const m = String(s.getUTCMonth() + 1).padStart(2, "0");
  const day = String(s.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function bucketKey(dateStr: string, granularity: "day" | "week" | "month"): string {
  const d = shiftToTz(new Date(dateStr));
  if (granularity === "day") {
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  }
  if (granularity === "month") {
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  }
  const tmp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const providedPwd = req.headers.get("x-admin-password") || "";
    if (!adminPwd || providedPwd !== adminPwd) return json({ error: "unauthorized" }, 401);

    const sbUrl = Deno.env.get("SUPABASE_URL")!;
    const sbKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const sb = createClient(sbUrl, sbKey);

    if (action === "verify") return json({ ok: true });

    if (action === "list_stores") {
      return json({ stores: (await listStores()).map((s) => ({ id: s.id, label: s.label, domain: s.domain, time_zone: s.timeZone })) });
    }

    // ==== Lista pedidos por loja num range (auditoria de atribuição) ====
    if (action === "list_orders") {
      const from = String(body.from || "");
      const to = String(body.to || "");
      if (!from || !to) return json({ error: "from e to obrigatórios" }, 400);
      const fromDate = new Date(from + "T00:00:00Z");
      const toDate = new Date(to + "T23:59:59Z");
      // Busca com folga de 1 dia pra cobrir fuso BR (UTC-3) nos limites
      const sinceIso = new Date(fromDate.getTime() - 86_400_000).toISOString();

      const stores = await listStores();
      const adminVariantMap = await loadAdminVariantMap(sb);
      const rows: any[] = [];
      const perStore: Record<string, { store_id: string; label: string; domain: string; orders: number; revenue: number }> = {};
      const errors: any[] = [];

      for (const store of stores) {
        perStore[store.id] = { store_id: store.id, label: store.label, domain: store.domain, orders: 0, revenue: 0 };
        try {
          const orders = await fetchAllOrders(store, sinceIso);
          for (const o of orders) {
            const created = new Date(o.created_at);
            // Filtra pela janela BR (mesmo critério de shiftToTz)
            const brDayKey = ymd(created);
            if (brDayKey < from || brDayKey > to) continue;
            if (o.cancelled_at) continue;
            const revenue = Number(o.total_price || 0);
            perStore[store.id].orders += 1;
            perStore[store.id].revenue += revenue;
            rows.push({
              store_id: store.id,
              store_label: store.label,
              store_domain: store.domain,
              id: o.id,
              name: o.name,
              created_at: o.source_created_at || o.created_at,
              br_date: brDayKey,
              total_price: revenue,
              currency: o.currency,
              financial_status: o.financial_status,
              items: (o.line_items || []).map((li: any) => ({
                title: accountingProductTitle(li, adminVariantMap),
                qty: li.quantity,
                product_id: accountingProductId(li, adminVariantMap),
                variant_id: li.variant_id != null ? String(li.variant_id) : null,
              })),
            });
          }
        } catch (e) {
          errors.push({ store: store.id, error: String((e as Error).message) });
        }
      }

      rows.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
      const stats = Object.values(perStore).map((s) => ({
        ...s, revenue: +s.revenue.toFixed(2),
      }));
      return json({ orders: rows, stats, errors, tz: "Fuso de cada loja Shopify" });
    }

    // ==== Puxa produtos da Whop → placeholders em product_costs (chave whop:<product_id>) ====
    if (action === "sync_costs_from_whop") {
      const token = Deno.env.get("WHOP_API_KEY") || "";
      if (!token) return json({ error: "WHOP_API_KEY ausente" }, 400);
      whopProductNames = null; // força refresh
      const names = await loadWhopProductNames(token);

      const { data: existingRows } = await sb.from("product_costs").select("product_id, product_title");
      const existing = new Set((existingRows || []).map((r) => String(r.product_id || "")));

      let created = 0;
      let updated = 0;
      for (const [prodId, title] of names.entries()) {
        const key = `whop:${prodId}`;
        if (existing.has(key)) {
          const { error: e2 } = await sb.from("product_costs")
            .update({ product_title: title, name: title })
            .eq("product_id", key);
          if (!e2) updated++;
          continue;
        }
        const { error: e3 } = await sb.from("product_costs")
          .insert({ sku: `whop-${prodId}`, product_id: key, product_title: title, name: title, cost: 0 });
        if (!e3) created++;
      }
      return json({ ok: true, scanned_products: names.size, created, updated, errors: [] });
    }

    // ==== Puxa as fotos dos produtos (Whop + Shopify + admin_products) ====
    if (action === "sync_cost_images") {
      const { data: costRowsAll } = await sb.from("product_costs").select("product_id,sku,product_title,name,image_url");
      const rowsToFill = (costRowsAll || []).filter((r: any) => !r.image_url);

      // 1) admin_products (por handle e por título)
      const { data: adminProds } = await sb.from("admin_products").select("handle,title,images");
      const byHandle = new Map<string, string>();
      const byTitle = new Map<string, string>();
      for (const p of adminProds || []) {
        const img = Array.isArray(p.images) ? String((p.images as any[])[0] || "") : "";
        if (!img) continue;
        byHandle.set(`admin:${p.handle}`, img);
        byTitle.set(String(p.title || "").trim().toLowerCase(), img);
      }

      // 2) Whop products
      const whopImages = new Map<string, string>();
      const whopToken = Deno.env.get("WHOP_API_KEY") || "";
      if (whopToken) {
        for (let page = 1; page <= 5; page++) {
          try {
            const r = await fetch(`https://api.whop.com/api/v2/products?per=50&page=${page}`, {
              headers: { Authorization: `Bearer ${whopToken}` },
            });
            if (!r.ok) break;
            const j = await r.json();
            for (const p of j.data || []) {
              const img = p?.image_url || p?.image || p?.card_image_url || p?.logo || "";
              if (p?.id && img) whopImages.set(`whop:${p.id}`, String(img));
            }
            const totalPages = Number(j.pagination?.total_page || j.pagination?.total_pages || 1);
            if (page >= totalPages) break;
          } catch { break; }
        }
      }

      // 3) Shopify (product_id numérico)
      const stores = (await listStores()).filter((s) => s.kind !== "whop");
      const shopifyImage = async (pid: string): Promise<string> => {
        for (const store of stores) {
          try {
            const r = await fetch(
              `https://${store.domain}/admin/api/${API_VERSION}/products/${pid}.json?fields=id,image,images`,
              { headers: { "X-Shopify-Access-Token": store.token, "Content-Type": "application/json" } },
            );
            if (!r.ok) continue;
            const j = await r.json();
            const src = j?.product?.image?.src || j?.product?.images?.[0]?.src || "";
            if (src) return String(src);
          } catch { /* próxima loja */ }
        }
        return "";
      };

      let filled = 0;
      for (const row of rowsToFill) {
        const pid = String(row.product_id || "");
        const title = String(row.product_title || row.name || "").trim().toLowerCase();
        let img = byHandle.get(pid) || whopImages.get(pid) || byTitle.get(title) || "";
        if (!img && /^\d+$/.test(pid)) img = await shopifyImage(pid);
        if (!img) continue;
        const q = sb.from("product_costs").update({ image_url: img });
        const { error } = pid ? await q.eq("product_id", pid) : await q.eq("sku", row.sku);
        if (!error) filled++;
      }
      return json({ ok: true, scanned: rowsToFill.length, filled });
    }

    // ==== Costs CRUD (by product_id, com fallback SKU legado) ====
    if (action === "list_costs") {
      const { data, error } = await sb.from("product_costs").select("*").order("product_title", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return json({ costs: data || [] });
    }
    if (action === "upsert_cost") {
      const productId = body.product_id ? String(body.product_id).trim() : "";
      const productTitle = body.product_title ? String(body.product_title).trim() : (body.name ? String(body.name) : null);
      const sku = String(body.sku || "").trim();
      const cost = Number(body.cost || 0);
      if (!productId && !sku) return json({ error: "product_id ou sku obrigatório" }, 400);
      if (productId) {
        // Índice único em product_id é PARCIAL (WHERE product_id IS NOT NULL) — PostgREST não aceita
        // onConflict nesse caso. Fazemos update-or-insert manual.
        const { data: existing } = await sb.from("product_costs").select("sku").eq("product_id", productId).maybeSingle();
        if (existing?.sku) {
          const { error } = await sb.from("product_costs")
            .update({ product_title: productTitle, name: productTitle, cost })
            .eq("product_id", productId);
          if (error) throw error;
        } else {
          const syntheticSku = sku || `product-${productId}`;
          const { error } = await sb.from("product_costs")
            .insert({ sku: syntheticSku, product_id: productId, product_title: productTitle, name: productTitle, cost });
          if (error) throw error;
        }
      } else {
        const { error } = await sb.from("product_costs").upsert({ sku, name: productTitle, cost });
        if (error) throw error;
      }
      return json({ ok: true });
    }
    if (action === "delete_cost") {
      const productId = body.product_id ? String(body.product_id) : "";
      const sku = body.sku ? String(body.sku) : "";
      if (productId) {
        const { error } = await sb.from("product_costs").delete().eq("product_id", productId);
        if (error) throw error;
      } else if (sku) {
        const { error } = await sb.from("product_costs").delete().eq("sku", sku);
        if (error) throw error;
      } else {
        return json({ error: "product_id ou sku obrigatório" }, 400);
      }
      return json({ ok: true });
    }

    // ==== Sincroniza produtos dos pedidos → cria placeholders em product_costs ====
    if (action === "sync_costs_from_orders") {
      const days = Math.max(1, Math.min(365, Number(body.days || 90)));
      const sinceIso = new Date(Date.now() - days * 86_400_000).toISOString();
      const stores = await listStores();
      const adminVariantMap = await loadAdminVariantMap(sb);

      // product_id -> { title, qty }
      const found = new Map<string, { title: string; qty: number }>();
      const errors: any[] = [];
      for (const store of stores) {
        try {
          const orders = await fetchAllOrders(store, sinceIso);
          for (const o of orders) {
            if (o.cancelled_at) continue;
            for (const li of o.line_items || []) {
              const pid = accountingProductId(li, adminVariantMap);
              if (!pid) continue;
              const title = accountingProductTitle(li, adminVariantMap) || `Product ${pid}`;
              const cur = found.get(pid);
              if (cur) { cur.qty += Number(li.quantity || 0); if (!cur.title && title) cur.title = title; }
              else found.set(pid, { title, qty: Number(li.quantity || 0) });
            }
          }
        } catch (e) {
          errors.push({ store: store.id, error: String((e as Error).message) });
        }
      }

      // Load existing costs to avoid overwriting cost values
      const { data: existingRows } = await sb.from("product_costs").select("product_id,sku,product_title,name");
      const existingByPid = new Map<string, any>();
      for (const r of existingRows || []) {
        if (r.product_id) existingByPid.set(String(r.product_id), r);
      }

      let created = 0;
      let updated = 0;
      for (const [pid, info] of found.entries()) {
        const ex = existingByPid.get(pid);
        if (ex) {
          // Update title only if missing/blank; NEVER touch cost
          if (!ex.product_title && !ex.name) {
            const { error } = await sb.from("product_costs")
              .update({ product_title: info.title, name: info.title })
              .eq("product_id", pid);
            if (!error) updated++;
          }
          continue;
        }
        const syntheticSku = `product-${pid}`;
        const { error } = await sb.from("product_costs")
          .insert({ sku: syntheticSku, product_id: pid, product_title: info.title, name: info.title, cost: 0 });
        if (!error) created++;
      }

      return json({ ok: true, scanned_products: found.size, created, updated, errors });
    }

    // ==== Ad spend CRUD (com date range) ====
    if (action === "list_ad_spend") {
      const from = String(body.from || "");
      const to = String(body.to || "");
      // Um registro é relevante se se sobrepõe ao período: start_date <= to AND end_date >= from
      let q = sb.from("ad_spend").select("*").order("date", { ascending: false });
      if (to) q = q.lte("date", to);
      if (from) q = q.gte("end_date", from);
      const { data, error } = await q;
      if (error) throw error;
      return json({ ad_spend: data || [] });
    }
    if (action === "upsert_ad_spend") {
      const startDate = String(body.date || body.start_date || "");
      const endDate = String(body.end_date || startDate);
      const store_id = String(body.store_id || "");
      const platform = String(body.platform || "").toLowerCase();
      const amount = Number(body.amount || 0);
      const notes = body.notes ? String(body.notes) : null;
      if (!startDate || !endDate || !store_id || !platform)
        return json({ error: "start_date, end_date, store_id, platform obrigatórios" }, 400);
      if (endDate < startDate) return json({ error: "end_date deve ser >= start_date" }, 400);
      const { error } = await sb
        .from("ad_spend")
        .upsert({ date: startDate, end_date: endDate, store_id, platform, amount, notes }, { onConflict: "date,end_date,store_id,platform" });
      if (error) throw error;
      return json({ ok: true });
    }
    if (action === "delete_ad_spend") {
      const id = String(body.id || "");
      const { error } = await sb.from("ad_spend").delete().eq("id", id);
      if (error) throw error;
      return json({ ok: true });
    }

    // ==== Contas de anúncio conectadas (Meta / TikTok) ====
    if (action === "list_ad_accounts") {
      const { data, error } = await sb
        .from("ad_accounts")
        .select("id,platform,label,account_id,currency,store_id,enabled,last_sync_at,last_error,created_at")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return json({ accounts: data || [] });
    }
    if (action === "upsert_ad_account") {
      const platform = String(body.platform || "").toLowerCase();
      const account_id = String(body.account_id || "").trim();
      const access_token = String(body.access_token || "").trim();
      const label = String(body.label || "").trim();
      const store_id = String(body.store_id || "all");
      const currency = String(body.currency || "USD").toUpperCase();
      if (!["facebook", "tiktok"].includes(platform)) return json({ error: "plataforma inválida" }, 400);
      if (!account_id) return json({ error: "account_id obrigatório" }, 400);
      const id = body.id ? String(body.id) : "";
      if (id) {
        const patch: Record<string, unknown> = { platform, account_id, label, store_id, currency };
        if (access_token) patch.access_token = access_token;
        if (typeof body.enabled === "boolean") patch.enabled = body.enabled;
        const { error } = await sb.from("ad_accounts").update(patch).eq("id", id);
        if (error) throw error;
      } else {
        if (!access_token) return json({ error: "access_token obrigatório" }, 400);
        const { error } = await sb.from("ad_accounts").upsert(
          { platform, account_id, access_token, label, store_id, currency, enabled: true, last_error: null },
          { onConflict: "platform,account_id" },
        );
        if (error) throw error;
      }
      return json({ ok: true });
    }
    if (action === "delete_ad_account") {
      const id = String(body.id || "");
      const { error } = await sb.from("ad_accounts").delete().eq("id", id);
      if (error) throw error;
      return json({ ok: true });
    }
    if (action === "sync_ad_spend") {
      const days = Number(body.days || 3);
      const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ad-spend-sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        },
        body: JSON.stringify({ days }),
      });
      const out = await r.json().catch(() => ({}));
      return json(out, r.ok ? 200 : 500);
    }



    // ==== Summary ====
    if (action === "summary") {
      const from = String(body.from || "");
      const to = String(body.to || "");
      const granularity = (body.granularity as "day" | "week" | "month") || "day";
      if (!from || !to) return json({ error: "from e to obrigatórios" }, 400);

      const fromDate = new Date(from + "T00:00:00Z");
      const toDate = new Date(to + "T23:59:59Z");

      // BR (UTC-3) day windows for today/yesterday, independent of range
      const nowShifted = shiftToTz(new Date());
      const brYear = nowShifted.getUTCFullYear();
      const brMonth = nowShifted.getUTCMonth();
      const brDay = nowShifted.getUTCDate();
      // Start of BR-today in UTC = BR midnight = 03:00Z of that date
      const todayStartUtc = new Date(Date.UTC(brYear, brMonth, brDay, 3, 0, 0));
      const todayEndUtc = new Date(todayStartUtc.getTime() + 86_400_000);
      const yesterdayStartUtc = new Date(todayStartUtc.getTime() - 86_400_000);
      const yesterdayEndUtc = todayStartUtc;

      // Fetch from earliest boundary (range start or yesterday), whichever earlier
      const earliest = fromDate < yesterdayStartUtc ? fromDate : yesterdayStartUtc;
      const sinceIso = new Date(earliest.getTime() - 86_400_000).toISOString();

      const stores = await listStores();
      const adminVariantMap = await loadAdminVariantMap(sb);
      const storeSummaries: any[] = [];
      const errors: any[] = [];

      // Load costs — indexado por product_id (preferido) e sku (fallback legado)
      const { data: costRows } = await sb.from("product_costs").select("sku,cost,name,product_id,product_title");
      const costByProductId = new Map<string, { cost: number; title: string | null }>();
      const costBySku = new Map<string, { cost: number; title: string | null }>();
      for (const c of costRows || []) {
        const cost = Number(c.cost || 0);
        const title = (c.product_title as string) || (c.name as string) || null;
        if (c.product_id) costByProductId.set(String(c.product_id), { cost, title });
        if (c.sku && !String(c.sku).startsWith("product-")) costBySku.set(String(c.sku), { cost, title });
      }
      const lookupUnitCost = (productId: string | null, sku: string | null): number => {
        if (productId && costByProductId.has(productId)) return costByProductId.get(productId)!.cost;
        if (sku && costBySku.has(sku)) return costBySku.get(sku)!.cost;
        return 0;
      };

      // Load ad spend que se sobrepõe ao range OU aos dias hoje/ontem
      const yKey = ymd(yesterdayStartUtc);
      const tKey = ymd(todayStartUtc);
      const minKey = from < yKey ? from : yKey;
      const maxKey = to > tKey ? to : tKey;
      const { data: adRows } = await sb
        .from("ad_spend")
        .select("*")
        .lte("date", maxKey)
        .gte("end_date", minKey);

      const buckets = new Map<string, {
        revenue: number; orders: number; cogs: number;
        byStore: Record<string, { rev: number; ord: number }>;
      }>();
      // Aggregate por produto (product_id preferencial; senão fallback pra sku/título)
      const productTotals = new Map<string, { title: string; product_id: string | null; sku: string | null; qty: number; revenue: number; cost: number }>();
      const storeTotals = new Map<string, {
        store_id: string; label: string; revenue: number; orders: number;
        cogs: number;
        today_revenue: number; today_orders: number; today_cogs: number;
        yesterday_revenue: number; yesterday_orders: number; yesterday_cogs: number;
      }>();

      for (const store of stores) {
        storeTotals.set(store.id, {
          store_id: store.id, label: store.label, revenue: 0, orders: 0, cogs: 0,
          today_revenue: 0, today_orders: 0, today_cogs: 0,
          yesterday_revenue: 0, yesterday_orders: 0, yesterday_cogs: 0,
        });
        try {
          const orders = await fetchAllOrders(store, sinceIso);
          for (const o of orders) {
            if (o.cancelled_at) continue;
            const created = new Date(o.created_at);
            const revenue = Number(o.total_price || 0);
            let orderCogs = 0;
            for (const li of o.line_items || []) {
              const sku = li.sku ? String(li.sku) : null;
              const productId = accountingProductId(li, adminVariantMap);
              const qty = Number(li.quantity || 0);
              orderCogs += lookupUnitCost(productId, sku) * qty;
            }

            const st = storeTotals.get(store.id);
            if (!st) continue;
            const storeToday = storeDayKey(new Date(), store.timeZone);
            const storeYesterday = new Date(storeToday + "T12:00:00Z");
            storeYesterday.setUTCDate(storeYesterday.getUTCDate() - 1);
            const inToday = ymd(created) === storeToday;
            const inYesterday = ymd(created) === storeYesterday.toISOString().slice(0, 10);
            if (inToday) { st.today_revenue += revenue; st.today_orders += 1; st.today_cogs += orderCogs; }
            if (inYesterday) { st.yesterday_revenue += revenue; st.yesterday_orders += 1; st.yesterday_cogs += orderCogs; }

            // Filtra período usando dia BR (mesmo critério da aba Pedidos)
            const brDayKey = ymd(created);
            const inRange = brDayKey >= from && brDayKey <= to;
            if (!inRange) continue;

            // Range-scoped aggregation — agrupa por product_id (fallback: sku/título)
            for (const li of o.line_items || []) {
              const sku = li.sku ? String(li.sku) : null;
              const productId = accountingProductId(li, adminVariantMap);
              const qty = Number(li.quantity || 0);
              const unitCost = lookupUnitCost(productId, sku);
              const price = Number(li.price || 0) * qty;
              const title = accountingProductTitle(li, adminVariantMap);
              const key = productId ? `pid:${productId}` : (sku ? `sku:${sku}` : `title:${title || "sem-título"}`);
              const p = productTotals.get(key) || { title, product_id: productId, sku, qty: 0, revenue: 0, cost: 0 };
              // preserva melhor título disponível
              if (!p.title && title) p.title = title;
              p.qty += qty; p.revenue += price; p.cost += unitCost * qty;
              productTotals.set(key, p);
            }

            st.revenue += revenue; st.orders += 1; st.cogs += orderCogs;

            const bk = bucketKey(o.created_at, granularity);
            const b = buckets.get(bk) || { revenue: 0, orders: 0, cogs: 0, byStore: {} };
            b.revenue += revenue; b.orders += 1; b.cogs += orderCogs;
            b.byStore[store.id] = b.byStore[store.id] || { rev: 0, ord: 0 };
            b.byStore[store.id].rev += revenue;
            b.byStore[store.id].ord += 1;
            buckets.set(bk, b);
          }
        } catch (e) {
          errors.push({ store: store.id, error: String((e as Error).message) });
        }
        storeSummaries.push(storeTotals.get(store.id));
      }

      // Distribui ad spend pelos dias do range [start_date, end_date]
      const adByStore = new Map<string, number>();
      const adTodayByStore = new Map<string, number>();
      const adYesterdayByStore = new Map<string, number>();
      let totalAds = 0;
      let todayAdsTotal = 0;
      let yesterdayAdsTotal = 0;
      const dayDiff = (a: string, b: string) => {
        const da = new Date(a + "T00:00:00Z").getTime();
        const db = new Date(b + "T00:00:00Z").getTime();
        return Math.round((db - da) / 86_400_000);
      };
      const eachDay = (start: string, end: string): string[] => {
        const days: string[] = [];
        const total = dayDiff(start, end);
        for (let i = 0; i <= total; i++) {
          const d = new Date(start + "T00:00:00Z");
          d.setUTCDate(d.getUTCDate() + i);
          days.push(d.toISOString().slice(0, 10));
        }
        return days;
      };
      for (const a of adRows || []) {
        const startD = String(a.date);
        const endD = String(a.end_date || a.date);
        const days = eachDay(startD, endD);
        const perDay = days.length > 0 ? Number(a.amount || 0) / days.length : 0;
        for (const d of days) {
          if (d >= from && d <= to) {
            totalAds += perDay;
            adByStore.set(a.store_id, (adByStore.get(a.store_id) || 0) + perDay);
            const bk = bucketKey(d + "T12:00:00Z", granularity);
            const b = buckets.get(bk) || { revenue: 0, orders: 0, cogs: 0, byStore: {} };
            (b as any).ads = ((b as any).ads || 0) + perDay;
            buckets.set(bk, b);
          }
          if (d === tKey) {
            todayAdsTotal += perDay;
            adTodayByStore.set(a.store_id, (adTodayByStore.get(a.store_id) || 0) + perDay);
          }
          if (d === yKey) {
            yesterdayAdsTotal += perDay;
            adYesterdayByStore.set(a.store_id, (adYesterdayByStore.get(a.store_id) || 0) + perDay);
          }
        }
      }

      const series = Array.from(buckets.entries())
        .map(([bucket, v]) => ({
          bucket,
          revenue: +v.revenue.toFixed(2),
          orders: v.orders,
          cogs: +v.cogs.toFixed(2),
          ads: +(((v as any).ads || 0) as number).toFixed(2),
          profit: +(v.revenue - v.cogs - ((v as any).ads || 0)).toFixed(2),
          by_store: v.byStore,
        }))
        .sort((a, b) => a.bucket.localeCompare(b.bucket));

      const totalRevenue = Array.from(storeTotals.values()).reduce((n, s) => n + s.revenue, 0);
      const totalOrders = Array.from(storeTotals.values()).reduce((n, s) => n + s.orders, 0);
      const totalCogs = Array.from(storeTotals.values()).reduce((n, s) => n + s.cogs, 0);
      const profit = totalRevenue - totalCogs - totalAds;

      const todayRevenue = Array.from(storeTotals.values()).reduce((n, s) => n + s.today_revenue, 0);
      const todayOrders = Array.from(storeTotals.values()).reduce((n, s) => n + s.today_orders, 0);
      const todayCogs = Array.from(storeTotals.values()).reduce((n, s) => n + s.today_cogs, 0);
      const yesterdayRevenue = Array.from(storeTotals.values()).reduce((n, s) => n + s.yesterday_revenue, 0);
      const yesterdayOrders = Array.from(storeTotals.values()).reduce((n, s) => n + s.yesterday_orders, 0);
      const yesterdayCogs = Array.from(storeTotals.values()).reduce((n, s) => n + s.yesterday_cogs, 0);

      const dayBlock = (rev: number, ord: number, cogs: number, ads: number) => ({
        revenue: +rev.toFixed(2), orders: ord, cogs: +cogs.toFixed(2), ads: +ads.toFixed(2),
        profit: +(rev - cogs - ads).toFixed(2),
        margin: rev > 0 ? +(((rev - cogs - ads) / rev) * 100).toFixed(2) : 0,
        roas: ads > 0 ? +(rev / ads).toFixed(2) : null,
      });

      for (const s of storeSummaries) {
        s.ads = +(adByStore.get(s.store_id) || 0).toFixed(2);
        s.profit = +(s.revenue - s.cogs - s.ads).toFixed(2);
        s.roas = s.ads > 0 ? +(s.revenue / s.ads).toFixed(2) : null;
        s.cpa = s.orders > 0 && s.ads > 0 ? +(s.ads / s.orders).toFixed(2) : null;
        s.revenue = +s.revenue.toFixed(2);
        s.cogs = +s.cogs.toFixed(2);
        const tAds = adTodayByStore.get(s.store_id) || 0;
        const yAds = adYesterdayByStore.get(s.store_id) || 0;
        s.today = dayBlock(s.today_revenue, s.today_orders, s.today_cogs, tAds);
        s.yesterday = dayBlock(s.yesterday_revenue, s.yesterday_orders, s.yesterday_cogs, yAds);
        s.today_revenue = +s.today_revenue.toFixed(2);
        s.yesterday_revenue = +s.yesterday_revenue.toFixed(2);
      }

      const topProducts = Array.from(productTotals.values())
        .map((p) => ({
          product_id: p.product_id,
          sku: p.sku,
          title: p.title || (p.sku ? `SKU ${p.sku}` : "Sem título"),
          qty: p.qty,
          revenue: +p.revenue.toFixed(2),
          cost: +p.cost.toFixed(2),
          profit: +(p.revenue - p.cost).toFixed(2),
          has_cost: p.product_id ? costByProductId.has(p.product_id) : (p.sku ? costBySku.has(p.sku) : false),
        }))
        .sort((a, b) => b.revenue - a.revenue).slice(0, 30);

      return json({
        ok: true,
        totals: {
          revenue: +totalRevenue.toFixed(2), orders: totalOrders,
          cogs: +totalCogs.toFixed(2), ads: +totalAds.toFixed(2),
          profit: +profit.toFixed(2),
          margin: totalRevenue > 0 ? +((profit / totalRevenue) * 100).toFixed(2) : 0,
          roas: totalAds > 0 ? +(totalRevenue / totalAds).toFixed(2) : null,
          cpa: totalOrders > 0 && totalAds > 0 ? +(totalAds / totalOrders).toFixed(2) : null,
          aov: totalOrders > 0 ? +(totalRevenue / totalOrders).toFixed(2) : 0,
        },
        today: dayBlock(todayRevenue, todayOrders, todayCogs, todayAdsTotal),
        yesterday: dayBlock(yesterdayRevenue, yesterdayOrders, yesterdayCogs, yesterdayAdsTotal),
        series, stores: storeSummaries, top_products: topProducts, errors,
        tz: "America/Sao_Paulo (UTC-3)",
      });
    }

    // ==== Live View: visitantes ativos, eventos recentes e localizações ====
    if (action === "live") {
      const sinceIso = new Date(Date.now() - 30 * 60_000).toISOString();
      const { data: rows, error } = await sb
        .from("live_events")
        .select("session_id,event,path,product,value,currency,country,city,lat,lng,created_at")
        .gte("created_at", sinceIso)
        .order("created_at", { ascending: false })
        .limit(2000);
      if (error) return json({ error: error.message }, 500);

      const now = Date.now();
      const all = rows || [];
      const within = (mins: number) => all.filter((r) => now - new Date(r.created_at).getTime() <= mins * 60_000);
      const last5 = within(5);
      const last10 = within(10);

      const activeSessions = new Set(last5.map((r) => r.session_id));
      const locMap = new Map<string, { city: string; country: string; lat: number; lng: number; sessions: Set<string> }>();
      for (const r of last5) {
        if (r.lat == null || r.lng == null) continue;
        const key = `${r.city}|${r.country}`;
        const l = locMap.get(key) || { city: r.city || "?", country: r.country || "?", lat: Number(r.lat), lng: Number(r.lng), sessions: new Set<string>() };
        l.sessions.add(r.session_id);
        locMap.set(key, l);
      }
      const locations = [...locMap.values()]
        .map((l) => ({ city: l.city, country: l.country, lat: l.lat, lng: l.lng, visitors: l.sessions.size }))
        .sort((a, b) => b.visitors - a.visitors);

      const count = (ev: string, list: typeof all) => list.filter((r) => r.event === ev).length;
      const purchases10 = last10.filter((r) => r.event === "purchase");

      return json({
        ok: true,
        visitors_now: activeSessions.size,
        last_10min: {
          page_views: count("page_view", last10),
          product_views: count("view_content", last10),
          add_to_cart: count("add_to_cart", last10),
          checkouts: count("initiate_checkout", last10),
          purchases: purchases10.length,
          revenue: +purchases10.reduce((s, r) => s + Number(r.value || 0), 0).toFixed(2),
        },
        locations,
        feed: all.slice(0, 40).map((r) => ({
          event: r.event, path: r.path, product: r.product,
          value: Number(r.value || 0), currency: r.currency,
          city: r.city, country: r.country, lat: r.lat, lng: r.lng,
          created_at: r.created_at,
        })),
      });
    }

    // ==== Ranking de acessos por produto (fuso administrativo UTC-3) ====
    if (action === "product_stats") {
      const nowShifted = shiftToTz(new Date());
      const todayStartUtc = new Date(Date.UTC(
        nowShifted.getUTCFullYear(), nowShifted.getUTCMonth(), nowShifted.getUTCDate(), 3, 0, 0,
      ));
      const startByPeriod = {
        today: todayStartUtc.getTime(),
        "3d": todayStartUtc.getTime() - 2 * 86_400_000,
        "7d": todayStartUtc.getTime() - 6 * 86_400_000,
        "30d": todayStartUtc.getTime() - 29 * 86_400_000,
      } as const;

      type ProductView = {
        session_id: string;
        path: string | null;
        product: string | null;
        created_at: string;
      };
      const views: ProductView[] = [];
      const pageSize = 1000;
      for (let from = 0; from < 20_000; from += pageSize) {
        const { data, error } = await sb
          .from("live_events")
          .select("session_id,path,product,created_at")
          .eq("event", "view_content")
          .gte("created_at", new Date(startByPeriod["30d"]).toISOString())
          .order("created_at", { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) return json({ error: error.message }, 500);
        const page = (data || []) as ProductView[];
        views.push(...page);
        if (page.length < pageSize) break;
      }

      const periods = Object.entries(startByPeriod).map(([key, start]) => {
        const totals = new Map<string, {
          product: string;
          path: string | null;
          views: number;
          sessions: Set<string>;
        }>();
        for (const view of views) {
          if (new Date(view.created_at).getTime() < start) continue;
          const product = String(view.product || view.path || "Produto sem nome").trim();
          const mapKey = product.toLocaleLowerCase();
          const current = totals.get(mapKey) || {
            product,
            path: view.path,
            views: 0,
            sessions: new Set<string>(),
          };
          current.views += 1;
          current.sessions.add(view.session_id);
          if (!current.path && view.path) current.path = view.path;
          totals.set(mapKey, current);
        }
        return {
          key,
          products: [...totals.values()]
            .map((item) => ({
              product: item.product,
              path: item.path,
              views: item.views,
              visitors: item.sessions.size,
            }))
            .sort((a, b) => b.views - a.views || b.visitors - a.visitors)
            .slice(0, 20),
        };
      });

      return json({ ok: true, periods, time_zone: "America/Sao_Paulo", capped: views.length >= 20_000 });
    }

    // ==== Faturamento e lucro por período (ontem, 3, 7, 15, 30 dias) ====
    if (action === "periods") {
      const nowShifted = shiftToTz(new Date());
      const todayStartUtc = new Date(Date.UTC(
        nowShifted.getUTCFullYear(), nowShifted.getUTCMonth(), nowShifted.getUTCDate(), 3, 0, 0,
      ));
      const dayStart = (offset: number) => new Date(todayStartUtc.getTime() - offset * 86_400_000);
      const sinceIso = dayStart(30).toISOString();

      const stores = await listStores();
      const adminVariantMap = await loadAdminVariantMap(sb);
      const { data: costRows } = await sb.from("product_costs").select("sku,cost,product_id");
      const costByProductId = new Map<string, number>();
      const costBySku = new Map<string, number>();
      for (const c of costRows || []) {
        if (c.product_id) costByProductId.set(String(c.product_id), Number(c.cost || 0));
        if (c.sku && !String(c.sku).startsWith("product-")) costBySku.set(String(c.sku), Number(c.cost || 0));
      }

      type Row = { ts: number; revenue: number; cogs: number };
      const rows: Row[] = [];
      const errors: unknown[] = [];
      for (const store of stores) {
        try {
          const orders = await fetchAllOrders(store, sinceIso);
          for (const o of orders) {
            if (o.cancelled_at) continue;
            let cogs = 0;
            for (const li of o.line_items || []) {
              const sku = li.sku ? String(li.sku) : null;
              const pid = accountingProductId(li, adminVariantMap);
              const qty = Number(li.quantity || 0);
              const unit = (pid && costByProductId.get(pid)) ?? (sku && costBySku.get(sku)) ?? 0;
              cogs += Number(unit) * qty;
            }
            rows.push({ ts: new Date(o.created_at).getTime(), revenue: Number(o.total_price || 0), cogs });
          }
        } catch (e) {
          errors.push({ store: store.id, error: String((e as Error).message) });
        }
      }

      const { data: adRows } = await sb.from("ad_spend").select("date,end_date,amount");
      const adsBetween = (startMs: number, endMs: number) => {
        let total = 0;
        for (const a of adRows || []) {
          const s = new Date(String(a.date) + "T03:00:00Z").getTime();
          const e = new Date(String(a.end_date || a.date) + "T03:00:00Z").getTime();
          const days = Math.round((e - s) / 86_400_000) + 1;
          const perDay = days > 0 ? Number(a.amount || 0) / days : 0;
          for (let i = 0; i < days; i++) {
            const d = s + i * 86_400_000;
            if (d >= startMs && d < endMs) total += perDay;
          }
        }
        return total;
      };

      const block = (label: string, startMs: number, endMs: number) => {
        const list = rows.filter((r) => r.ts >= startMs && r.ts < endMs);
        const revenue = list.reduce((s, r) => s + r.revenue, 0);
        const cogs = list.reduce((s, r) => s + r.cogs, 0);
        const ads = adsBetween(startMs, endMs);
        const profit = revenue - cogs - ads;
        return {
          key: label,
          revenue: +revenue.toFixed(2),
          orders: list.length,
          cogs: +cogs.toFixed(2),
          ads: +ads.toFixed(2),
          profit: +profit.toFixed(2),
          margin: revenue > 0 ? +((profit / revenue) * 100).toFixed(1) : 0,
          roas: ads > 0 ? +(revenue / ads).toFixed(2) : null,
        };
      };

      const nowMs = Date.now();
      const t0 = todayStartUtc.getTime();
      return json({
        ok: true,
        periods: [
          block("today", t0, nowMs),
          block("yesterday", t0 - 86_400_000, t0),
          block("3d", t0 - 2 * 86_400_000, nowMs),
          block("7d", t0 - 6 * 86_400_000, nowMs),
          block("15d", t0 - 14 * 86_400_000, nowMs),
          block("30d", t0 - 29 * 86_400_000, nowMs),
        ],
        errors,
      });
    }

    return json({ error: "unknown action" }, 400);

  } catch (e) {
    console.error("[accounting-admin] error", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
