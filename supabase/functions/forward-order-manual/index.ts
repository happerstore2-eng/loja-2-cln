import { corsHeaders as baseCors } from 'npm:@supabase/supabase-js@2/cors';
const corsHeaders = { ...baseCors, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-password" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const providedPwd = req.headers.get("x-admin-password") || "";
    if (!adminPwd || providedPwd !== adminPwd) {
      return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supaUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supaUrl || !serviceKey) {
      return new Response(JSON.stringify({ ok: false, error: "Backend não configurado para envio manual" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload = await req.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return new Response(JSON.stringify({ ok: false, error: "Payload inválido" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Structural validation: require the core order envelope
    const p = payload as Record<string, unknown>;
    if (!p.identificador || typeof p.identificador !== "string" ||
        !p.customer || typeof p.customer !== "object" ||
        !p.shipping || typeof p.shipping !== "object") {
      return new Response(JSON.stringify({ ok: false, error: "Payload incompleto" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch(`${supaUrl}/functions/v1/mastershop-forward-order`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let parsed: unknown = text;
    try { parsed = JSON.parse(text); } catch { /* keep text */ }

    return new Response(JSON.stringify({
      ok: res.ok,
      status: res.status,
      response: parsed,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
