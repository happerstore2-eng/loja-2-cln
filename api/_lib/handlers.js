import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { DatabaseRequired, insert, newId, remove, rows, update, upsert } from "./db.js";

const NOT_PORTED = {
  "auth-email-hook": "Supabase Auth email hooks depended on Lovable Email and are not used. Account passwords are stored in Postgres.",
  "handle-email-events": "Lovable email webhooks are not used.",
  "preview-transactional-email": "Lovable email preview is not used.",
  "ad-spend-sync": "Ad platform sync needs the ad account tokens re-entered in /admin. Historical Supabase spend was not readable.",
  "fb-conversions": "Legacy single-pixel Facebook route. Live events use /api/fn/pixel-events.",
  "fb-conversions-zoomx": "Legacy Zoomx Facebook route was not copied.",
  "tiktok-events": "Legacy TikTok route. Live events use /api/fn/pixel-events.",
  "tiktok-events-zoomx": "Legacy Zoomx TikTok route was not copied.",
  "pinterest-events": "Pinterest event forwarding was not copied.",
  "orders-admin": "The old multi-store orders dashboard read Shopify through Supabase and was not copied. Re-add stores in /admin/stores.",
  "whop-checkout": "Whop checkout creation was retired on the storefront. Purchases use the configured Shopify checkout.",
  "whop-purchase-sync": "Historical Whop purchases lived in Supabase, which no longer resolves.",
  "whop-webhook": "Whop webhooks can be pointed at this route after WHOP_WEBHOOK_SECRET is set; the previous order history was not readable.",
  "mastershop-proxy": "Set MASTERSHOP_API_KEY. The Lovable-hosted proxy was not copied.",
  "mastershop-forward-order": "Mastershop forwarding was not copied.",
  "mastershop-webhook": "Point Mastershop at /api/fn/mastershop-webhook after MASTERSHOP_API_KEY is set.",
  "setup-cloud6-tab": "Google Sheets setup used the Lovable connector.",
  "forward-order-manual": "Manual sheet forwarding used the Lovable Google Sheets connector.",
};

function statusError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function admin(headers) {
  const expected = process.env.CHECKOUT_ADMIN_PASSWORD || "";
  const provided = headers["x-admin-password"] || headers["X-Admin-Password"] || "";
  if (!expected || provided !== expected) throw statusError("unauthorized", 401);
}

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

async function activeCheckout() {
  const configs = await rows("checkout_configs");
  return configs.find((row) => row.is_active) || configs[0] || null;
}

export async function handleRpc(body, headers) {
  const name = String(body?.name || "");
  const args = body?.args || {};
  if (name === "get_active_checkout_config") {
    const row = await activeCheckout();
    return row ? [{ id: row.id, name: row.name, domain: row.domain, variants: row.variants || {} }] : [];
  }
  if (name === "get_checkout_config_for_variant") {
    const key = String(args._key || "");
    const configs = await rows("checkout_configs");
    const matches = configs.filter((row) => String(row.variants?.[key] || "").trim());
    matches.sort((a, b) => Number(b.is_active) - Number(a.is_active));
    const row = matches[0];
    return row ? [{ id: row.id, name: row.name, domain: row.domain, variants: row.variants || {} }] : [];
  }
  if (name === "list_public_admin_products") {
    const products = await rows("admin_products");
    return products
      .map(({ cost, ...row }) => row)
      .sort((a, b) => a.sort_order - b.sort_order || String(b.created_at).localeCompare(String(a.created_at)));
  }
  if (name === "get_checkout_prices") {
    const country = String(args._country || "").toUpperCase();
    const list = await rows("checkout_prices");
    return list
      .filter((row) => row.country === country)
      .map((row) => ({ variant_id: row.variant_id, currency: row.currency, amount: num(row.amount) }));
  }
  if (name === "get_checkout_rates") {
    const list = await rows("checkout_rates");
    return list.map((row) => ({ country: row.country, currency: row.currency, rate: num(row.rate) }));
  }
  if (name === "get_setting") {
    const list = await rows("site_settings", { key: String(args._key || "") });
    return list[0]?.value ?? null;
  }
  if (name === "get_review_overrides") {
    const list = await rows("review_image_overrides");
    return list
      .filter((row) => row.product_key === args._product_key)
      .map((row) => ({ image_url: row.image_url, slot_index: row.slot_index }));
  }
  if (name === "list_active_pixels") {
    const list = await rows("pixel_configs");
    return list
      .filter((row) => row.enabled)
      .map((row) => ({ id: row.id, platform: row.platform, pixel_id: row.pixel_id, pages: row.pages || ["*"] }));
  }
  if (name === "get_whop_tracking") {
    const code = String(args.code || "").trim().toLowerCase();
    const list = await rows("whop_orders");
    const hit = list.find((row) => [row.tracking_code, row.order_number, row.payment_id, row.email]
      .some((value) => String(value || "").toLowerCase() === code));
    return hit ? [hit] : [];
  }
  if (name === "get_my_whop_orders") {
    const token = String(headers.authorization || "").replace(/^Bearer\s+/i, "");
    const sessions = token ? await rows("app_sessions", { token }) : [];
    const user = sessions[0] ? (await rows("app_users", { id: sessions[0].user_id }))[0] : null;
    if (!user) return [];
    const list = await rows("whop_orders");
    return list.filter((row) => String(row.email || row.user_email || "").toLowerCase() === user.email.toLowerCase());
  }
  throw statusError("unknown rpc", 404);
}

async function checkoutAdmin(body) {
  const action = String(body.action || "");
  if (action === "verify") return { ok: true };
  if (action === "list") {
    const configs = await rows("checkout_configs");
    configs.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    return { configs };
  }
  if (action === "save") {
    const name = String(body.name || "").trim();
    const domain = String(body.domain || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
    if (!name || !domain) throw statusError("name and domain required", 400);
    const payload = { name, domain, variants: body.variants || {}, updated_at: new Date().toISOString() };
    if (body.id) {
      const updated = await update("checkout_configs", { id: body.id }, payload);
      return { config: updated[0] };
    }
    return { config: await insert("checkout_configs", { ...payload, is_active: false }) };
  }
  if (action === "delete") {
    if (!body.id) throw statusError("id required", 400);
    await remove("checkout_configs", { id: body.id });
    return { ok: true };
  }
  if (action === "activate") {
    if (!body.id) throw statusError("id required", 400);
    const configs = await rows("checkout_configs");
    for (const row of configs.filter((item) => item.is_active)) {
      await update("checkout_configs", { id: row.id }, { is_active: false });
    }
    const updated = await update("checkout_configs", { id: body.id }, { is_active: true, updated_at: new Date().toISOString() });
    return { config: updated[0] };
  }
  throw statusError("unknown action", 400);
}

async function syncProductCost(handle, title, cost) {
  const productId = `admin:${handle}`;
  const existing = (await rows("product_costs")).find((row) => row.product_id === productId);
  if (cost == null || !Number.isFinite(cost)) {
    if (existing) await remove("product_costs", { sku: existing.sku });
    return;
  }
  if (existing) {
    await update("product_costs", { sku: existing.sku }, {
      product_title: title, name: title, cost, updated_at: new Date().toISOString(),
    });
    return;
  }
  await insert("product_costs", { sku: `product-${productId}`, product_id: productId, product_title: title, name: title, cost });
}

async function adminProducts(body) {
  const action = String(body.action || "");
  if (action === "verify") return { ok: true };
  if (action === "list") {
    const products = await rows("admin_products");
    products.sort((a, b) => a.sort_order - b.sort_order || String(b.created_at).localeCompare(String(a.created_at)));
    return { products };
  }
  if (action === "upsert") {
    const p = body.product || {};
    const title = String(p.title || "").trim();
    if (!title) throw statusError("title required", 400);
    const handle = String(p.handle || "").trim() || slugify(title);
    const cost = p.cost === "" || p.cost == null ? null : num(p.cost);
    const row = {
      handle,
      title,
      vendor: String(p.vendor || ""),
      description: String(p.description || ""),
      price: num(p.price),
      compare_at: p.compare_at === "" || p.compare_at == null ? null : num(p.compare_at),
      images: Array.isArray(p.images) ? p.images.filter((item) => typeof item === "string" && item) : [],
      cost,
      review_slot_key: p.review_slot_key ? String(p.review_slot_key) : handle,
      show_on_home: p.show_on_home !== false,
      sort_order: Number.isFinite(Number(p.sort_order)) ? Number(p.sort_order) : 0,
      updated_at: new Date().toISOString(),
    };
    let saved;
    if (p.id) {
      const before = (await rows("admin_products")).find((item) => item.id === p.id);
      saved = (await update("admin_products", { id: p.id }, row))[0];
      if (before?.handle && before.handle !== handle) {
        const old = (await rows("product_costs")).find((item) => item.product_id === `admin:${before.handle}`);
        if (old) await remove("product_costs", { sku: old.sku });
      }
    } else {
      saved = await insert("admin_products", row);
    }
    await syncProductCost(handle, title, cost);
    return { product: saved };
  }
  if (action === "delete") {
    if (!body.id) throw statusError("id required", 400);
    const existing = (await rows("admin_products")).find((item) => item.id === body.id);
    await remove("admin_products", { id: body.id });
    if (existing?.handle) {
      const cost = (await rows("product_costs")).find((item) => item.product_id === `admin:${existing.handle}`);
      if (cost) await remove("product_costs", { sku: cost.sku });
    }
    return { ok: true };
  }
  throw statusError("unknown action", 400);
}

async function siteAdmin(body) {
  const action = String(body.action || "");
  if (action === "set_setting") {
    const key = String(body.key || "").trim();
    if (!key || key.length > 100) throw statusError("invalid key", 400);
    await upsert("site_settings", { key, value: body.value ?? null, updated_at: new Date().toISOString() }, "key");
    return { ok: true };
  }
  if (action === "list_pixels") {
    const data = (await rows("pixel_configs")).map((row) => ({
      ...row,
      has_token: Boolean(row.api_token),
      api_token: undefined,
    }));
    return { ok: true, data };
  }
  if (action === "upsert_pixel") {
    const platform = String(body.platform || "");
    if (!["facebook", "tiktok"].includes(platform)) throw statusError("invalid platform", 400);
    const pixelId = String(body.pixel_id || "").trim();
    if (!pixelId) throw statusError("invalid pixel_id", 400);
    const id = body.id || newId();
    const row = {
      id,
      platform,
      pixel_id: pixelId,
      label: String(body.label || "").slice(0, 120),
      pages: ["*"],
      enabled: body.enabled !== false,
      updated_at: new Date().toISOString(),
    };
    if (body.id) await update("pixel_configs", { id }, row);
    else await insert("pixel_configs", row);
    return { ok: true, data: id };
  }
  if (action === "set_pixel_token") {
    if (!body.id) throw statusError("id required", 400);
    await update("pixel_configs", { id: body.id }, { api_token: String(body.token || "").slice(0, 500) || null });
    return { ok: true };
  }
  if (action === "delete_pixel") {
    if (!body.id) throw statusError("id required", 400);
    await remove("pixel_configs", { id: body.id });
    return { ok: true };
  }
  throw statusError("unknown action", 400);
}

async function reviewsAdmin(body) {
  const action = String(body.action || "");
  if (action === "verify") return { ok: true };
  if (action === "list") {
    const overrides = await rows("review_image_overrides");
    overrides.sort((a, b) => String(a.product_key).localeCompare(String(b.product_key)) || a.slot_index - b.slot_index);
    return { overrides };
  }
  if (action === "upsert") {
    const productKey = String(body.product_key || "").trim();
    const slotIndex = Number(body.slot_index);
    const dataUrl = String(body.image_data_url || "");
    if (!productKey || !Number.isFinite(slotIndex) || !dataUrl.startsWith("data:image/")) {
      throw statusError("missing fields", 400);
    }
    if (dataUrl.length > 8 * 1024 * 1024) throw statusError("image too large (max 8MB)", 400);
    const existing = (await rows("review_image_overrides")).find((row) => row.product_key === productKey && row.slot_index === slotIndex);
    const payload = { product_key: productKey, slot_index: slotIndex, image_url: dataUrl, storage_path: null, updated_at: new Date().toISOString() };
    if (existing) await update("review_image_overrides", { id: existing.id }, payload);
    else await insert("review_image_overrides", payload);
    return { ok: true, image_url: dataUrl };
  }
  if (action === "delete") {
    const existing = (await rows("review_image_overrides")).find((row) => row.product_key === body.product_key && row.slot_index === Number(body.slot_index));
    if (existing) await remove("review_image_overrides", { id: existing.id });
    return { ok: true };
  }
  throw statusError("unknown action", 400);
}

function cleanDomain(value) {
  return String(value || "").trim().replace(/^https?:?\/\//i, "").replace(/\/+$/, "");
}

async function storesAdmin(body) {
  const action = String(body.action || "");
  if (action === "list") {
    const stores = (await rows("shopify_stores")).map(({ access_token, ...row }) => ({ ...row, source: "db" }));
    return { stores, env_stores: [] };
  }
  if (action === "reveal") {
    const row = (await rows("shopify_stores")).find((item) => item.id === body.id);
    if (!row) throw statusError("loja não encontrada", 404);
    return { access_token: row.access_token };
  }
  if (action === "upsert") {
    const label = String(body.label || "").trim();
    const domain = cleanDomain(body.domain);
    const accessToken = String(body.access_token || "").trim();
    if (!label) throw statusError("label obrigatório", 400);
    if (!domain.endsWith(".myshopify.com")) throw statusError("domain deve ser xxx.myshopify.com", 400);
    if (body.id) {
      const patch = { label, domain, enabled: body.enabled !== false, updated_at: new Date().toISOString() };
      if (accessToken) patch.access_token = accessToken;
      await update("shopify_stores", { id: body.id }, patch);
      return { ok: true, id: body.id };
    }
    if (!accessToken) throw statusError("access_token obrigatório", 400);
    const saved = await insert("shopify_stores", { label, domain, access_token: accessToken, enabled: body.enabled !== false });
    const existing = (await rows("checkout_configs")).find((row) => row.domain === domain);
    if (!existing) await insert("checkout_configs", { name: label, domain, variants: {}, is_active: false });
    return { ok: true, id: saved.id };
  }
  if (action === "delete") {
    await remove("shopify_stores", { id: body.id });
    return { ok: true };
  }
  if (action === "toggle") {
    await update("shopify_stores", { id: body.id }, { enabled: !!body.enabled });
    return { ok: true };
  }
  if (action === "pushcut") {
    const url = String(body.pushcut_url || "").trim();
    if (url && !url.startsWith("https://api.pushcut.io/")) throw statusError("Link deve começar com https://api.pushcut.io/", 400);
    await update("shopify_stores", { id: body.id }, {
      pushcut_url: url || null,
      pushcut_name: String(body.pushcut_name || "").trim() || null,
      pushcut_since: url ? new Date().toISOString() : null,
    });
    return { ok: true };
  }
  if (action === "test") {
    let domain = cleanDomain(body.domain);
    let token = String(body.access_token || "").trim();
    if (body.id) {
      const row = (await rows("shopify_stores")).find((item) => item.id === body.id);
      if (!row) throw statusError("not found", 404);
      domain = row.domain;
      token = row.access_token;
    }
    const res = await fetch(`https://${domain}/admin/api/2024-10/shop.json`, { headers: { "X-Shopify-Access-Token": token } });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = await res.json();
    return { ok: true, shop_name: data?.shop?.name };
  }
  throw statusError("unknown action", 400);
}

async function accounting(body) {
  const action = String(body.action || "");
  if (action === "verify") return { ok: true };
  if (action === "list_stores") {
    const stores = (await rows("shopify_stores")).filter((row) => row.enabled).map(({ access_token, ...row }) => row);
    return { stores };
  }
  if (action === "list_costs") {
    const costs = await rows("product_costs");
    costs.sort((a, b) => String(a.product_title || "").localeCompare(String(b.product_title || "")));
    return { costs };
  }
  if (action === "upsert_cost") {
    const productId = body.product_id ? String(body.product_id) : null;
    const title = String(body.product_title || body.name || "");
    const cost = num(body.cost);
    if (productId) {
      const existing = (await rows("product_costs")).find((row) => row.product_id === productId);
      if (existing) await update("product_costs", { sku: existing.sku }, { product_title: title, name: title, cost, updated_at: new Date().toISOString() });
      else await insert("product_costs", { sku: `product-${productId}`, product_id: productId, product_title: title, name: title, cost });
    } else {
      const sku = String(body.sku || slugify(title) || newId());
      await upsert("product_costs", { sku, name: title, product_title: title, cost }, "sku");
    }
    return { ok: true };
  }
  if (action === "delete_cost") {
    const existing = (await rows("product_costs")).find((row) => (body.product_id ? row.product_id === body.product_id : row.sku === body.sku));
    if (existing) await remove("product_costs", { sku: existing.sku });
    return { ok: true };
  }
  if (action === "list_ad_spend") {
    const from = body.from ? String(body.from) : null;
    let spend = await rows("ad_spend");
    if (from) spend = spend.filter((row) => String(row.end_date || row.date || "") >= from);
    return { ad_spend: spend };
  }
  if (action === "upsert_ad_spend") {
    const row = {
      id: body.id || newId(),
      store_id: body.store_id || null,
      platform: body.platform || null,
      date: body.date || null,
      end_date: body.end_date || body.date || null,
      amount: num(body.amount),
      notes: body.notes || null,
      updated_at: new Date().toISOString(),
    };
    if (body.id) await update("ad_spend", { id: body.id }, row);
    else await insert("ad_spend", row);
    return { ok: true };
  }
  if (action === "delete_ad_spend") {
    await remove("ad_spend", { id: body.id });
    return { ok: true };
  }
  if (action === "list_ad_accounts") return { accounts: await rows("ad_accounts") };
  if (action === "upsert_ad_account") {
    const row = {
      id: body.id || newId(),
      platform: String(body.platform || ""),
      label: body.label || "",
      account_id: body.account_id || "",
      currency: body.currency || "USD",
      store_id: body.store_id || null,
      enabled: body.enabled !== false,
      access_token: body.access_token || null,
    };
    if (body.id) await update("ad_accounts", { id: body.id }, row);
    else await insert("ad_accounts", row);
    return { ok: true };
  }
  if (action === "delete_ad_account") {
    await remove("ad_accounts", { id: body.id });
    return { ok: true };
  }
  if (action === "live") return liveView();
  if (action === "product_stats") return productStats();
  if (action === "periods") {
    return {
      periods: ["today", "yesterday", "3d", "7d", "15d", "30d"].map((key) => ({
        key, revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null,
      })),
    };
  }
  if (action === "summary" || action === "list_orders") {
    return {
      ok: true,
      totals: { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null, cpa: null, aov: 0 },
      today: { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null },
      yesterday: { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null },
      series: [],
      stores: [],
      top_products: [],
      orders: [],
      errors: [{ store: "history", error: "Shopify order history was stored in Supabase and could not be read. New orders can be recorded after stores are reconnected." }],
      tz: "America/Sao_Paulo (UTC-3)",
    };
  }
  if (action.startsWith("sync_")) {
    throw statusError("This sync reads provider history that was not available from the old database. Reconnect the store or ad account first.", 501);
  }
  throw statusError("unknown action", 400);
}

async function liveView() {
  const since = Date.now() - 30 * 60_000;
  const all = (await rows("live_events"))
    .filter((row) => new Date(row.created_at).getTime() >= since)
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const within = (mins) => all.filter((row) => Date.now() - new Date(row.created_at).getTime() <= mins * 60_000);
  const last5 = within(5);
  const last10 = within(10);
  const locations = [];
  const map = new Map();
  for (const row of last5) {
    if (row.lat == null || row.lng == null) continue;
    const key = `${row.city}|${row.country}`;
    const item = map.get(key) || { city: row.city || "?", country: row.country || "?", lat: Number(row.lat), lng: Number(row.lng), sessions: new Set() };
    item.sessions.add(row.session_id);
    map.set(key, item);
  }
  for (const item of map.values()) locations.push({ city: item.city, country: item.country, lat: item.lat, lng: item.lng, visitors: item.sessions.size });
  const count = (event, list) => list.filter((row) => row.event === event).length;
  const purchases = last10.filter((row) => row.event === "purchase");
  return {
    ok: true,
    visitors_now: new Set(last5.map((row) => row.session_id)).size,
    last_10min: {
      page_views: count("page_view", last10),
      product_views: count("view_content", last10),
      add_to_cart: count("add_to_cart", last10),
      checkouts: count("initiate_checkout", last10),
      purchases: purchases.length,
      revenue: Number(purchases.reduce((sum, row) => sum + num(row.value), 0).toFixed(2)),
    },
    locations: locations.sort((a, b) => b.visitors - a.visitors),
    feed: all.slice(0, 40),
  };
}

async function productStats() {
  const now = new Date(Date.now() - 3 * 60 * 60 * 1000);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 3, 0, 0);
  const starts = { today, "3d": today - 2 * 86400000, "7d": today - 6 * 86400000, "30d": today - 29 * 86400000 };
  const views = (await rows("live_events")).filter((row) => row.event === "view_content" && new Date(row.created_at).getTime() >= starts["30d"]);
  const periods = Object.entries(starts).map(([key, start]) => {
    const totals = new Map();
    for (const view of views) {
      if (new Date(view.created_at).getTime() < start) continue;
      const product = String(view.product || view.path || "Produto sem nome").trim();
      const current = totals.get(product.toLowerCase()) || { product, path: view.path, views: 0, sessions: new Set() };
      current.views += 1;
      current.sessions.add(view.session_id);
      totals.set(product.toLowerCase(), current);
    }
    return {
      key,
      products: [...totals.values()].map((item) => ({ product: item.product, path: item.path, views: item.views, visitors: item.sessions.size }))
        .sort((a, b) => b.views - a.views).slice(0, 20),
    };
  });
  return { ok: true, periods, time_zone: "America/Sao_Paulo" };
}

const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1";

async function measureCart(domain, variantId, country) {
  const jar = new Map();
  let url = `https://${domain}/cart/${variantId}:1?country=${country}`;
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { redirect: "manual", headers: { "User-Agent": UA, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } });
    for (const raw of res.headers.getSetCookie?.() || []) {
      const pair = raw.split(";")[0];
      const idx = pair.indexOf("=");
      if (idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    }
    const loc = res.headers.get("location");
    await res.body?.cancel();
    if (!loc) break;
    url = loc.startsWith("http") ? loc : new URL(loc, `https://${domain}`).toString();
  }
  const cartRes = await fetch(`https://${domain}/cart.js`, { headers: { "User-Agent": UA, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } });
  if (!cartRes.ok) return null;
  const cart = await cartRes.json();
  if (!cart?.currency || typeof cart.total_price !== "number" || cart.total_price <= 0) return null;
  return { currency: String(cart.currency), amount: cart.total_price / 100 };
}

async function syncPrices(body) {
  const country = String(body?.country || "US").toUpperCase().slice(0, 2);
  if (!/^[A-Z]{2}$/.test(country)) throw statusError("invalid country", 400);
  const cfg = await activeCheckout();
  if (!cfg?.domain) throw statusError("no active checkout store", 400);
  const domain = cleanDomain(cfg.domain);
  const variantIds = [...new Set(Object.values(cfg.variants || {}).map(String).filter((id) => /^\d+$/.test(id)))];
  const cached = (await rows("checkout_prices")).filter((row) => row.country === country && Date.now() - new Date(row.measured_at).getTime() < 24 * 60 * 60 * 1000);
  if (!body?.force && cached.length >= variantIds.length && variantIds.length) {
    return { country, currency: cached[0].currency, cached: true, prices: Object.fromEntries(cached.map((row) => [row.variant_id, num(row.amount)])) };
  }
  const prices = {};
  let currency = null;
  for (const variantId of variantIds) {
    const measured = await measureCart(domain, variantId, country);
    if (!measured) continue;
    currency = measured.currency;
    prices[variantId] = measured.amount;
    await upsert("checkout_prices", { variant_id: variantId, country, currency: measured.currency, amount: measured.amount, domain, measured_at: new Date().toISOString() }, ["variant_id", "country"]);
  }
  return { country, currency, cached: false, prices };
}

async function syncRates(body) {
  const cfg = await activeCheckout();
  if (!cfg?.domain) throw statusError("no active checkout store", 400);
  const domain = cleanDomain(cfg.domain);
  const variantId = Object.values(cfg.variants || {}).find((id) => /^\d+$/.test(String(id)));
  if (!variantId) throw statusError("no variant registered", 400);
  const base = await measureCart(domain, variantId, "US");
  if (!base || base.currency !== "USD") throw statusError("could not read USD base price", 502);
  const wanted = Array.isArray(body?.countries) && body.countries.length
    ? body.countries.map((item) => String(item).toUpperCase()).filter((item) => /^[A-Z]{2}$/.test(item))
    : ["US", "GB", "DE", "FR", "CA", "AU", "JP", "BR"];
  const rowsOut = [];
  for (const country of wanted) {
    const measured = country === "US" ? base : await measureCart(domain, variantId, country);
    if (!measured) continue;
    const row = { country, currency: measured.currency, rate: measured.amount / base.amount, usd_base: base.amount, domain, measured_at: new Date().toISOString() };
    await upsert("checkout_rates", row, "country");
    rowsOut.push(row);
  }
  return { measured: rowsOut.length, usd_base: base.amount, rows: rowsOut };
}

async function pixelEvents(body) {
  const { pixel_id, platform, event_name, event_id, event_source_url, user_data, custom_data, test_event_code } = body || {};
  if (!pixel_id || !platform || !event_name) throw statusError("pixel_id, platform, event_name required", 400);
  const row = (await rows("pixel_configs")).find((item) => item.pixel_id === pixel_id && item.platform === platform);
  if (!row?.enabled) return { skipped: "pixel disabled or not found" };
  if (!row.api_token) return { skipped: "no api token configured" };
  if (platform === "facebook") {
    const res = await fetch(`https://graph.facebook.com/v18.0/${pixel_id}/events?access_token=${encodeURIComponent(row.api_token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [{ event_name, event_time: Math.floor(Date.now() / 1000), event_id, event_source_url, action_source: "website", user_data: user_data || {}, custom_data: custom_data || {} }], test_event_code }),
    });
    return { status: res.status, response: await res.json().catch(() => null) };
  }
  if (platform === "tiktok") {
    const res = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Access-Token": row.api_token },
      body: JSON.stringify({ event_source: "web", event_source_id: pixel_id, data: [{ event: event_name, event_time: Math.floor(Date.now() / 1000), event_id, user: user_data || {}, properties: custom_data || {}, page: event_source_url ? { url: event_source_url } : undefined }] }),
    });
    return { status: res.status, response: await res.json().catch(() => null) };
  }
  throw statusError("unknown platform", 400);
}

async function pushcutNotify() {
  const stores = (await rows("shopify_stores")).filter((row) => row.enabled && row.pushcut_url);
  let sent = 0;
  for (const store of stores) {
    const since = store.pushcut_since || new Date(Date.now() - 10 * 60_000).toISOString();
    const res = await fetch(`https://${store.domain}/admin/api/2024-10/orders.json?status=any&limit=50&created_at_min=${encodeURIComponent(since)}`, {
      headers: { "X-Shopify-Access-Token": store.access_token },
    }).catch(() => null);
    if (!res?.ok) continue;
    const orders = (await res.json())?.orders || [];
    for (const order of orders) {
      const key = `${store.id}:${order.id}`;
      const seen = (await rows("pushcut_sent")).some((row) => row.order_key === key);
      if (seen) continue;
      const items = (order.line_items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      const amount = num(order.total_price);
      const message = { title: "New order", text: `[${store.pushcut_name || store.label}] You have a new order for ${items} ${items === 1 ? "item" : "items"} totaling $${amount.toFixed(2)}.` };
      const notified = await fetch(store.pushcut_url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message) }).catch(() => null);
      if (!notified?.ok) continue;
      await insert("pushcut_sent", { order_key: key });
      sent += 1;
    }
  }
  return { ok: true, sent };
}

async function shopifyWebhook(rawBody, headers) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET || "";
  if (!secret) throw statusError("Webhook secret not configured", 500);
  const hmacHeader = headers["x-shopify-hmac-sha256"] || "";
  if (!hmacHeader) throw statusError("Missing HMAC", 401);
  const computed = createHmac("sha256", secret).update(rawBody).digest("base64");
  const a = Buffer.from(computed);
  const b = Buffer.from(hmacHeader);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw statusError("Invalid HMAC", 401);
  const topic = headers["x-shopify-topic"] || "";
  const templates = { "orders/create": "order-confirmation", "orders/fulfilled": "order-shipped", "orders/updated": "order-processing" };
  const template = templates[topic];
  if (!template) return { ok: true, skipped: true };
  const payload = JSON.parse(rawBody);
  const email = payload.email || payload.contact_email;
  if (!email) throw statusError("No customer email", 400);
  await insert("email_send_log", {
    template_name: template,
    recipient_email: email,
    status: process.env.RESEND_API_KEY ? "queued" : "suppressed",
    error_message: process.env.RESEND_API_KEY ? null : "RESEND_API_KEY is not set; Lovable email was removed",
    metadata: { order: payload.name || payload.order_number || null, topic },
  });
  if (process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "orders@panthari-oficial.com",
        to: email,
        subject: `${template} ${payload.name || ""}`.trim(),
        text: `Order ${payload.name || ""}`,
      }),
    });
  }
  return { ok: true, template };
}

async function saveCod(prefix, body, columns) {
  const identificador = `${prefix}_${Date.now()}`;
  await insert("cod_orders", { identificador, row: { identificador, columns, body } });
  return { ok: true, orderId: identificador, identificador };
}

async function codDashboard() {
  const orders = (await rows("cod_orders")).map((item, idx) => {
    const columns = item.row?.columns || [];
    const cantidad = num(columns[10]);
    const unitPrice = num(columns[11]);
    return {
      idx,
      identificador: item.identificador,
      fecha: item.identificador,
      nombres: columns[1] || "",
      apellidos: columns[2] || "",
      nombre: `${columns[1] || ""} ${columns[2] || ""}`.trim(),
      telefono: columns[4] || "",
      direccion: columns[5] || "",
      departamento: columns[6] || "",
      ciudad: columns[7] || "",
      productId: columns[8] || "",
      variantId: columns[9] || "",
      cantidad,
      unitPrice,
      total: cantidad * unitPrice,
      confirmado: columns[14] || "",
      nota: columns[15] || "",
      email: columns[16] || "",
      color: "",
      talla: "",
    };
  });
  return { orders, source: "vercel-postgres" };
}

async function whopOrders(body) {
  const action = String(body.action || "");
  if (action === "list") {
    const orders = await rows("whop_orders");
    orders.sort((a, b) => String(b.paid_at || "").localeCompare(String(a.paid_at || "")));
    return { orders: orders.slice(0, 300) };
  }
  if (action === "upload_tracking" || action === "send_tracking") {
    const lines = action === "send_tracking"
      ? [`${body.payment_id},${body.tracking_code}`]
      : String(body.text || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const results = [];
    for (const line of lines) {
      const [key, code] = line.split(/[,;\t]+/).map((part) => part.trim());
      const order = (await rows("whop_orders")).find((item) => [item.payment_id, item.order_number, item.email, item.customer_name].some((value) => String(value || "").toLowerCase() === String(key || "").toLowerCase()));
      if (!order || !code) {
        results.push({ line, ok: false, reason: order ? "formato inválido" : "pedido não encontrado" });
        continue;
      }
      await update("whop_orders", { payment_id: order.payment_id }, {
        tracking_code: code,
        shipped_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      results.push({ line, ok: true, emailed: false, reason: "tracking saved; Lovable shipping email is not sent" });
    }
    return action === "send_tracking" ? results[0] || { ok: false } : { results };
  }
  throw statusError("unknown action", 400);
}

async function translateBatch(body) {
  const texts = Array.isArray(body?.texts) ? body.texts.map(String) : null;
  const target = String(body?.target || "");
  if (!texts || !target) throw statusError("texts[] and target required", 400);
  if (target === "en" || !process.env.AI_API_KEY) return { translations: texts, source: process.env.AI_API_KEY ? "model" : "original" };
  const res = await fetch(process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.AI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: `Translate each line to ${target}. Return only a JSON array of strings.` },
        { role: "user", content: texts.map((text, i) => `${i + 1}. ${text}`).join("\n") },
      ],
    }),
  });
  if (!res.ok) return { translations: texts };
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "[]";
  try {
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed.translations;
    if (Array.isArray(list)) return { translations: texts.map((text, i) => list[i] || text) };
  } catch { /* keep originals */ }
  return { translations: texts };
}

const PUBLIC_FUNCTIONS = new Set([
  "sync-checkout-prices", "sync-checkout-rates", "pixel-events", "pushcut-notify",
  "shopify-webhook", "translate-batch", "submit-luxe-bag-order", "submit-proyector-co-order",
  "submit-tenis-blanco-co-order", "submit-vomero-co-order", "submit-cloud6-co-order",
  "shopify-order-tracking",
]);

export async function handleFunction(name, req) {
  const headers = req.headers || {};
  const body = req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body) ? req.body : {};
  try {
    if (NOT_PORTED[name]) return { status: 501, body: { error: NOT_PORTED[name] } };
    if (name === "shopify-webhook") {
      const raw = typeof req.rawBody === "string" ? req.rawBody : JSON.stringify(body);
      return { status: 200, body: await shopifyWebhook(raw, headers) };
    }
    if (!PUBLIC_FUNCTIONS.has(name)) admin(headers);
    if (name === "checkout-admin") return { status: 200, body: await checkoutAdmin(body) };
    if (name === "admin-products") return { status: 200, body: await adminProducts(body) };
    if (name === "site-admin") return { status: 200, body: await siteAdmin(body) };
    if (name === "reviews-admin") return { status: 200, body: await reviewsAdmin(body) };
    if (name === "stores-admin") return { status: 200, body: await storesAdmin(body) };
    if (name === "accounting-admin") return { status: 200, body: await accounting(body) };
    if (name === "sync-checkout-prices") return { status: 200, body: await syncPrices(body) };
    if (name === "sync-checkout-rates") return { status: 200, body: await syncRates(body) };
    if (name === "pixel-events") return { status: 200, body: await pixelEvents(body) };
    if (name === "pushcut-notify") return { status: 200, body: await pushcutNotify() };
    if (name === "translate-batch") return { status: 200, body: await translateBatch(body) };
    if (name === "whop-orders-admin") return { status: 200, body: await whopOrders(body) };
    if (name === "cod-dashboard-orders") return { status: 200, body: await codDashboard() };
    if (name === "submit-luxe-bag-order") {
      return { status: 200, body: await saveCod("LB", body, [null, body.firstName, body.lastName, body.email, body.phone, body.address, body.state, body.city, "LB001", body.color, body.quantity, 49.9]) };
    }
    if (name.startsWith("submit-")) {
      return { status: 200, body: await saveCod(name.slice(7, 10).toUpperCase(), body, [null, body.firstName || body.nombres, body.lastName || body.apellidos, body.email, body.phone || body.telefono, body.address || body.direccion, body.state || body.departamento, body.city || body.ciudad, body.productId || "", body.color || "", body.quantity || 1, body.unitPrice || 0, "", "", "NO", body.nota || "", body.email]) };
    }
    if (name === "shopify-order-tracking") return { status: 200, body: { found: false } };
    return { status: 404, body: { error: "unknown function" } };
  } catch (error) {
    const status = error instanceof DatabaseRequired ? 503 : error.status || 500;
    return { status, body: { error: error.message || "request failed" } };
  }
}

export async function handleTable(body) {
  const table = String(body?.table || "");
  if (table !== "live_events" && table !== "refund_requests") throw statusError("table not writable", 403);
  const row = { ...(body.row || {}) };
  delete row.id;
  const saved = await insert(table, row);
  return saved;
}

function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const next = scryptSync(password, salt, 32);
  const prev = Buffer.from(hash, "hex");
  return prev.length === next.length && timingSafeEqual(prev, next);
}

export async function handleAuth(action, body) {
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (action === "sign-up" || action === "sign-in") {
    if (!email || password.length < 6) throw statusError("Email and a password of at least 6 characters are required.", 400);
    let user = (await rows("app_users")).find((item) => item.email === email);
    if (action === "sign-up") {
      if (user) throw statusError("An account with this email already exists.", 409);
      user = await insert("app_users", { email, password_hash: hashPassword(password), full_name: body.full_name || null });
    } else if (!user || !verifyPassword(password, user.password_hash)) {
      throw statusError("Invalid email or password.", 401);
    }
    const token = randomBytes(24).toString("hex");
    await insert("app_sessions", { token, user_id: user.id });
    return { token, user: { id: user.id, email: user.email } };
  }
  if (action === "sign-out") {
    if (body.token) await remove("app_sessions", { token: body.token }).catch(() => {});
    return { ok: true };
  }
  if (action === "update-password") {
    const sessions = body.token ? await rows("app_sessions", { token: body.token }) : [];
    const user = sessions[0] ? (await rows("app_users", { id: sessions[0].user_id }))[0] : null;
    if (!user) throw statusError("Sign in again before changing the password.", 401);
    await update("app_users", { id: user.id }, { password_hash: hashPassword(password) });
    return { ok: true };
  }
  if (action === "reset") {
    throw statusError("Password reset email is not available. Lovable email was removed; set a new password while signed in, or ask for a manual reset.", 501);
  }
  throw statusError("unknown auth action", 404);
}
