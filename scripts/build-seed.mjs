/**
 * Rebuilds db/seed.json from source and SQL already in this repo.
 * Does not contact Supabase.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === "dist" || ent.name === ".git") continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|sql)$/.test(ent.name)) out.push(p);
  }
  return out;
}

const files = walk(root);
const variants = {};
const sharedPlaceholder = "59638507339857";

for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/key:\s*['"]([a-z0-9:_-]+)['"][\s\S]{0,280}?variantId:\s*['"](\d+)['"]/g)) {
    if (/[a-z]/.test(match[1])) variants[match[1]] = match[2];
  }
  for (const block of text.matchAll(/jsonb_build_object\(([\s\S]*?)\)/g)) {
    for (const pair of block[1].matchAll(/'([a-z0-9:_-]+)',\s*'(\d+)'/g)) {
      if (/[a-z]/.test(pair[1])) variants[pair[1]] = pair[2];
    }
  }
}

// Unique fallback ids from luxuryCheckout (skip the shared display-store placeholder).
const luxury = fs.readFileSync(path.join(root, "src/lib/luxuryCheckout.ts"), "utf8");
const fallbackBlock = luxury.slice(luxury.indexOf("const FALLBACK"), luxury.indexOf("let cache"));
for (const match of fallbackBlock.matchAll(/'([a-z0-9:_-]+)':\s*'(\d+)'/g)) {
  if (match[2] !== sharedPlaceholder) variants[match[1]] = match[2];
}
for (const match of fallbackBlock.matchAll(/\[BLUE_HALO_BIRD_WATCH_OFFER\.key\]:\s*BLUE_HALO_BIRD_WATCH_OFFER\.variantId/g)) {
  variants["blue-halo-bird-watch-br-129"] = "55039149768888";
}
for (const key of Object.keys(variants)) {
  if (!/[a-z]/.test(key) || !/^\d{8,}$/.test(variants[key]) || variants[key] === sharedPlaceholder) {
    delete variants[key];
  }
}

const products = [];
function addProduct(row) {
  if (!row.handle || products.some((p) => p.handle === row.handle)) return;
  products.push({
    id: row.id || `seed-${row.handle}`,
    handle: row.handle,
    title: row.title,
    vendor: row.vendor || "",
    description: row.description || "",
    price: Number(row.price || 0),
    compare_at: row.compare_at == null || row.compare_at === "NULL" ? null : Number(row.compare_at),
    images: row.images || [],
    cost: null,
    review_slot_key: row.review_slot_key || null,
    show_on_home: row.show_on_home !== false,
    sort_order: Number(row.sort_order || 0),
    created_at: "2026-11-30T00:00:00.000Z",
    updated_at: "2026-11-30T00:00:00.000Z",
  });
}

for (const file of files.filter((f) => f.endsWith(".sql"))) {
  const text = fs.readFileSync(file, "utf8");
  for (const block of text.matchAll(/INSERT INTO public\.admin_products[\s\S]*?VALUES \(([\s\S]*?)\)\s*(?:ON CONFLICT|WHERE|;)/g)) {
    const body = block[1];
    const images = [...body.matchAll(/'([^']*\/assets\/[^']+)'/g)].map((m) => m[1]);
    const strings = [...body.matchAll(/'((?:\\'|[^'])*)'/g)].map((m) => m[1]);
    const nums = [...body.matchAll(/\b(\d+\.\d+|\d+)\b/g)].map((m) => Number(m[1]));
    const handle = strings.find((s) => !s.startsWith("/") && !s.includes(" ")) || strings[0];
    const title = strings.find((s) => s !== handle && s.length > 3 && !s.startsWith("/")) || handle;
    const description = strings.find((s) => s.length > 80) || "";
    const price = nums.find((n) => n > 1 && n < 10000) ?? 0;
    const compare = nums.find((n) => n > price) ?? null;
    const showOnHome = !/false/i.test(body);
    if (handle) {
      addProduct({
        handle,
        title,
        description,
        price,
        compare_at: compare,
        images,
        show_on_home: showOnHome,
        review_slot_key: null,
      });
    }
  }
}

const whop = fs.readFileSync(path.join(root, "src/lib/whopBags.ts"), "utf8");
const bagChunks = whop.split(/catalogKey:\s*"/).slice(1);
for (const chunk of bagChunks) {
  const handle = chunk.slice(0, chunk.indexOf('"'));
  const name = chunk.match(/name:\s*"([^"]+)"/)?.[1] || handle;
  const description = chunk.match(/description:\s*"([^"]+)"/)?.[1] || "";
  const price = Number(chunk.match(/price:\s*(\d+(?:\.\d+)?)/)?.[1] || 0);
  const compare = Number(chunk.match(/compare:\s*(\d+(?:\.\d+)?)/)?.[1] || 0);
  const knownHome = new Set([
    "celine-classique-triomphe-bag-in-natural-calfskin-leather",
    "louis-vuitton-pochette-felicie",
    "louis-vuitton-alma-bb-bag",
  ]);
  if (!knownHome.has(handle) && !handle.startsWith("lv-bb-ttk")) continue;
  const images = {
    "celine-classique-triomphe-bag-in-natural-calfskin-leather": ["/assets/celine-classique-triomphe.jpg"],
    "louis-vuitton-pochette-felicie": ["/assets/lv-pochette-felicie-front.png"],
    "louis-vuitton-alma-bb-bag": ["/assets/alma-bb-main.jpg", "/assets/alma-bb-front-view.png"],
  }[handle] || [];
  addProduct({
    handle,
    title: handle.startsWith("lv-bb-ttk") ? "Louis Vuitton Alma BB Bag" : name,
    description,
    price: handle.startsWith("lv-bb") || handle === "louis-vuitton-alma-bb-bag" ? 229 : price,
    compare_at: compare || null,
    images,
    show_on_home: !handle.startsWith("lv-bb-ttk"),
  });
}
const titleOverrides = {
  "louis-vuitton-alma-bb-bag": "Louis Vuitton Alma BB Bag",
  "lv-bb-ttk-1": "Louis Vuitton Alma BB Bag",
  "lv-bb-ttk-2": "Louis Vuitton Alma BB Bag",
  "lv-bb-ttk-3": "Louis Vuitton Alma BB Bag",
  "lv-bb-ttk-4": "Louis Vuitton Alma BB Bag",
  "lv-bb-ttk-5": "Louis Vuitton Alma BB Bag",
};
for (const product of products) {
  if (titleOverrides[product.handle]) product.title = titleOverrides[product.handle];
}
for (const handle of ["lv-bb-ttk-1", "lv-bb-ttk-2", "lv-bb-ttk-3", "lv-bb-ttk-4", "lv-bb-ttk-5"]) {
  addProduct({
    handle,
    title: "Louis Vuitton Alma BB Bag",
    description: "",
    price: 229,
    compare_at: null,
    images: [],
    show_on_home: false,
  });
}
addProduct({
  handle: "kids-clear-bubble-umbrella",
  title: "Kids Clear Bubble Umbrella",
  description: "",
  price: 0,
  compare_at: null,
  images: [],
  show_on_home: false,
});

const priceKey = new Map();
for (const file of files.filter((f) => f.endsWith(".sql")).sort()) {
  const text = fs.readFileSync(file, "utf8");
  if (!text.includes("checkout_prices")) continue;
  const variantIds = [...text.matchAll(/'\s*(\d{11,})\s*'/g)].map((m) => m[1]);
  const markets = [...text.matchAll(/\('([A-Z]{2})',\s*'([A-Z]{3})',\s*(\d+(?:\.\d+)?)\)/g)];
  const domain = text.includes("checkout.luxbagfinds.com") ? "checkout.luxbagfinds.com" : null;
  if (!domain || !variantIds.length || !markets.length) continue;
  for (const id of new Set(variantIds)) {
    for (const market of markets) {
      const row = {
        variant_id: id,
        country: market[1],
        currency: market[2],
        amount: Number(market[3]),
        domain,
        measured_at: "2026-11-30T00:00:00.000Z",
      };
      priceKey.set(`${id}|${market[1]}`, row);
    }
  }
}

const seed = {
  note: "Rebuilt from repository source and SQL. The original Supabase project hostname does not resolve, so rows that existed only in that database are absent.",
  checkout: {
    id: "sp3-smith",
    name: "SP 3 - SMITH",
    domain: "checkout.luxbagfinds.com",
    is_active: true,
    variants,
    created_at: "2026-11-30T00:00:00.000Z",
    updated_at: "2026-11-30T00:00:00.000Z",
  },
  products,
  prices: [...priceKey.values()],
  pixels: [
    { id: "pixel-facebook-principal", platform: "facebook", pixel_id: "2045382523038174", label: "Facebook Principal", pages: ["*"], enabled: true, api_token: null },
    { id: "pixel-tiktok-principal", platform: "tiktok", pixel_id: "CSGN1KJC77U2A12HQ7HG", label: "TikTok Principal", pages: ["*"], enabled: true, api_token: null },
  ],
  settings: { cloaker_enabled: true },
};

const out = path.join(root, "db/seed.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(seed, null, 2));
console.log(`variants ${Object.keys(variants).length} products ${products.length} prices ${priceKey.size}`);
