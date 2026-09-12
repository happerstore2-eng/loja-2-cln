import { quickdropCall } from "../_shared/quickdrop.ts";

Deno.serve(async (req) => {
  const body = await req.json().catch(() => ({}));
  const payload = { ShopId: Deno.env.get("QUICKDROP_SHOP_ID"), ...(body.payload || {}) } as Record<string, unknown>;
  const res = await quickdropCall(String(body.path || "/customopen/queryorder"), payload);
  return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
});
