import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

/**
 * Public webhook endpoint for Mastershop events (order status updates, etc.).
 * Configure this URL in the Mastershop panel:
 *   https://<project-ref>.supabase.co/functions/v1/mastershop-webhook
 *
 * Accepts POST with any JSON body from Mastershop, logs it, and returns 200.
 * TODO: once the exact event schema is known, persist status changes to the
 * orders table so DashboardCodPage can show them.
 */

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405, headers: corsHeaders });
  }

  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    // Some webhooks send form-encoded; try text
    body = await req.text().catch(() => null);
  }

  const eventType =
    (body as any)?.event ||
    (body as any)?.type ||
    (body as any)?.event_type ||
    "unknown";

  console.log("[mastershop-webhook] event:", eventType);
  console.log("[mastershop-webhook] payload:", JSON.stringify(body).slice(0, 2000));

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
