import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import seed from "../../db/seed.json" with { type: "json" };

const JSON_COLUMNS = {
  checkout_configs: new Set(["variants"]),
  admin_products: new Set(["images"]),
  site_settings: new Set(["value"]),
  whop_orders: new Set(["shipping_address"]),
  email_send_log: new Set(["metadata"]),
  cod_orders: new Set(["row"]),
};

const ARRAY_COLUMNS = {
  pixel_configs: new Set(["pages"]),
  refund_requests: new Set(["photo_types"]),
};

const TABLES = new Set([
  "checkout_configs", "admin_products", "checkout_prices", "checkout_rates",
  "product_costs", "live_events", "refund_requests", "review_image_overrides",
  "pixel_configs", "site_settings", "shopify_stores", "pushcut_sent",
  "ad_accounts", "ad_spend", "whop_orders", "email_send_log", "cod_orders",
  "app_users", "app_sessions",
]);

let sqlClient;
let ready;

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function newId() {
  return randomUUID();
}

function client() {
  if (!process.env.DATABASE_URL) return null;
  if (!sqlClient) {
    sqlClient = postgres(process.env.DATABASE_URL, {
      ssl: "require",
      max: 1,
      idle_timeout: 20,
      connect_timeout: 15,
    });
  }
  return sqlClient;
}

function seedRows(table) {
  if (table === "checkout_configs") return [{ ...seed.checkout }];
  if (table === "admin_products") return seed.products.map((row) => ({ ...row }));
  if (table === "checkout_prices") return seed.prices.map((row) => ({ ...row }));
  if (table === "pixel_configs") return seed.pixels.map((row) => ({ ...row }));
  if (table === "site_settings") {
    return Object.entries(seed.settings || {}).map(([key, value]) => ({ key, value }));
  }
  return [];
}

function prepare(table, row) {
  const out = { ...row };
  for (const key of JSON_COLUMNS[table] || []) {
    if (key in out && out[key] !== null && typeof out[key] !== "string") out[key] = sqlClient.json(out[key]);
  }
  return out;
}

export async function readyDb() {
  const sql = client();
  if (!sql) return null;
  if (!ready) {
    ready = (async () => {
      const schema = readFileSync(new URL("../../db/schema.sql", import.meta.url), "utf8");
      await sql.unsafe(schema);
      const [{ n }] = await sql`select count(*)::int as n from checkout_configs`;
      if (n === 0) {
        for (const table of ["checkout_configs", "admin_products", "checkout_prices", "pixel_configs", "site_settings"]) {
          for (const row of seedRows(table)) await sql`insert into ${sql(table)} ${sql(prepare(table, row))} on conflict do nothing`;
        }
      }
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
  return sql;
}

export class DatabaseRequired extends Error {
  constructor() {
    super("DATABASE_URL is not configured. Create a Vercel Postgres (Neon) database and set DATABASE_URL.");
    this.status = 503;
  }
}

export async function rows(table, where = null) {
  if (!TABLES.has(table)) throw new Error("unknown table");
  const sql = await readyDb();
  if (!sql) {
    let list = seedRows(table);
    if (where) list = list.filter((row) => Object.entries(where).every(([k, v]) => row[k] === v));
    return list;
  }
  if (!where || !Object.keys(where).length) return sql`select * from ${sql(table)}`;
  const parts = Object.entries(where);
  let query = sql`select * from ${sql(table)} where ${sql(parts[0][0])} = ${parts[0][1]}`;
  for (const [key, value] of parts.slice(1)) query = sql`${query} and ${sql(key)} = ${value}`;
  return query;
}

export async function insert(table, row) {
  const sql = await readyDb();
  if (!sql) throw new DatabaseRequired();
  const data = { id: newId(), ...row };
  if (table === "checkout_prices" || table === "checkout_rates" || table === "product_costs" || table === "pushcut_sent" || table === "site_settings" || table === "app_sessions") {
    delete data.id;
  }
  const inserted = await sql`insert into ${sql(table)} ${sql(prepare(table, data))} returning *`;
  return inserted[0];
}

export async function update(table, where, patch) {
  const sql = await readyDb();
  if (!sql) throw new DatabaseRequired();
  const [key, value] = Object.entries(where)[0];
  const updated = await sql`update ${sql(table)} set ${sql(prepare(table, patch))} where ${sql(key)} = ${value} returning *`;
  return updated;
}

export async function remove(table, where) {
  const sql = await readyDb();
  if (!sql) throw new DatabaseRequired();
  const [key, value] = Object.entries(where)[0];
  await sql`delete from ${sql(table)} where ${sql(key)} = ${value}`;
}

export async function upsert(table, row, conflict) {
  const sql = await readyDb();
  if (!sql) throw new DatabaseRequired();
  const keys = Array.isArray(conflict) ? conflict : [conflict];
  const patch = { ...row };
  for (const key of keys) delete patch[key];
  const inserted = await sql`
    insert into ${sql(table)} ${sql(prepare(table, row))}
    on conflict (${sql(keys)}) do update set ${sql(prepare(table, patch))}
    returning *
  `;
  return inserted[0];
}
