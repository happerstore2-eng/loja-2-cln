// Temporário: inspeção da Quickdrop. Remover após o diagnóstico.
import { quickdropCall } from "../_shared/quickdrop.ts";

Deno.serve(async (req) => {
  const body = await req.json().catch(() => ({}));
  if (String(body.token || "") !== (Deno.env.get("WHOP_SYNC_KEY") || "__none__")) {
    return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
  }
  const res = await quickdropCall(String(body.path || ""), (body.payload || {}) as Record<string, unknown>);
  return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
});
