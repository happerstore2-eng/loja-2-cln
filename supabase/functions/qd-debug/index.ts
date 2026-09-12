import { quickdropCall } from "../_shared/quickdrop.ts";

Deno.serve(async (req) => {
  const body = await req.json().catch(() => ({}));
  const res = await quickdropCall(String(body.path || "/customopen/queryorder"), (body.payload || {}) as Record<string, unknown>);
  return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
});
