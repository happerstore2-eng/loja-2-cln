import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SPREADSHEET_ID = "14obDtqIzVRMebd3leIyxKZ67KR1oMpeAnbwnUVVpOsg";
const SHEET_NAME = "Pedidos";
const DEFAULT_PRICE = 49.9;
const PRODUCT_ID = "LB001";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const required = ["firstName", "lastName", "email", "phone", "country", "city", "address", "color"];
    for (const k of required) {
      if (!body?.[k] || String(body[k]).trim().length === 0) {
        return new Response(JSON.stringify({ error: `Required field: ${k}` }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const quantity = Math.max(1, Math.min(10, parseInt(body.quantity ?? "1", 10) || 1));
    // Price is server-authoritative: never trust a client-supplied unitPrice.
    const unitPrice = DEFAULT_PRICE;

    const now = new Date();
    const fecha = now.toISOString();
    const identificador = `LB_${Date.now()}`;
    const nota = `Luxe Shoulder Bag · Color: ${String(body.color)}`;

    const row = [
      identificador,
      String(body.firstName).trim().slice(0, 100),
      String(body.lastName).trim().slice(0, 100),
      String(body.email).slice(0, 160),
      String(body.phone).slice(0, 40),
      String(body.address).slice(0, 300),
      String(body.state ?? "").slice(0, 80),
      String(body.city).slice(0, 80),
      PRODUCT_ID,
      String(body.color).slice(0, 60),
      quantity,
      unitPrice,
      String(body.zip ?? ""),
      String(body.country).slice(0, 80),
      "NO",
      nota.slice(0, 300),
      String(body.email ?? "").slice(0, 160),
    ];

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const GS_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");
    if (LOVABLE_API_KEY && GS_KEY) {
      const url = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}!A:Q:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "X-Connection-Api-Key": GS_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values: [row] }),
      });
      if (!res.ok) {
        const text = await res.text();
        console.error("Sheets append failed", res.status, text);
      }
    } else {
      console.warn("Sheets not configured; order accepted only in logs", { identificador, row });
    }

    return new Response(JSON.stringify({ ok: true, total: unitPrice * quantity, orderId: identificador, fecha }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Unexpected error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
