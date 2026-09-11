// Temporary debug helper for the Quickdrop integration. Guarded by a random token.
import { quickdropCall } from "../_shared/quickdrop.ts";

const TOKEN = "b71f4d2c9a3e40f7ab52d6c1e8093f5d";

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (url.searchParams.get("t") !== TOKEN) {
    return new Response("no", { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const path = String((body as Record<string, unknown>).path || "/customopen/queryorder");
  const payload = ((body as Record<string, unknown>).payload || {}) as Record<string, unknown>;
  if (!payload.ShopId) payload.ShopId = Deno.env.get("QUICKDROP_SHOP_ID") || "";
  const res = await quickdropCall(path, payload);
  return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
});
