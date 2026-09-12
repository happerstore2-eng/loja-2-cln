// Temporário: inspeção da Quickdrop. Remover após o diagnóstico.
import { quickdropCall } from "../_shared/quickdrop.ts";

const TOKEN = "qd-diag-9f2c4b7e-1a55-4d31-8f0e-77ab21c9de40";

Deno.serve(async (req) => {
  const body = await req.json().catch(() => ({}));
  if (String(body.token || "") !== TOKEN) {
    return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
  }
  const res = await quickdropCall(String(body.path || ""), (body.payload || {}) as Record<string, unknown>);
  return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
});
