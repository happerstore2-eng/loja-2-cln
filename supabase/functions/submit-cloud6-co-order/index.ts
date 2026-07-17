import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SPREADSHEET_ID = "14obDtqIzVRMebd3leIyxKZ67KR1oMpeAnbwnUVVpOsg";
const SHEET_NAME = "Pedidos";
const DEFAULT_PRICE = 179000;
const PRODUCT_ID = "181340";

async function forwardOrder(payload: Record<string, unknown>): Promise<void> {
  const url = Deno.env.get("ORDERS_API_URL");
  const token = Deno.env.get("ORDERS_API_TOKEN");
  if (!url || !token) {
    console.warn("forwardOrder skipped: ORDERS_API_URL or ORDERS_API_TOKEN missing");
    return;
  }
  try { new URL(url); } catch {
    console.warn("forwardOrder skipped: ORDERS_API_URL is not a valid URL");
    return;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (!res.ok) {
      console.error("forwardOrder failed", res.status, text.slice(0, 500));
    } else {
      console.log("forwardOrder ok", res.status, text.slice(0, 200));
    }
  } catch (e) {
    console.error("forwardOrder error", (e as Error).message);
  }
}

async function forwardToMastershop(order: Record<string, unknown>): Promise<void> {
  const supaUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supaUrl || !serviceKey) {
    console.warn("forwardToMastershop skipped: SUPABASE_URL / SERVICE_ROLE_KEY missing");
    return;
  }
  try {
    const res = await fetch(`${supaUrl}/functions/v1/mastershop-forward-order`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
    });
    const text = await res.text();
    if (!res.ok) console.error("forwardToMastershop failed", res.status, text.slice(0, 500));
    else console.log("forwardToMastershop ok", res.status, text.slice(0, 200));
  } catch (e) {
    console.error("forwardToMastershop error", (e as Error).message);
  }
}


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const required = ["nombres", "telefono", "departamento", "ciudad", "direccion", "color", "talla", "variantId"];
    for (const k of required) {
      if (!body?.[k] || String(body[k]).trim().length === 0) {
        return new Response(JSON.stringify({ error: `Campo requerido: ${k}` }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const cantidad = Math.max(1, Math.min(10, parseInt(body.cantidad ?? "1", 10) || 1));
    // Price is enforced server-side; ignore any client-supplied unitPrice.
    const unitPrice = DEFAULT_PRICE;

    const now = new Date();
    const fecha = now.toLocaleString("es-CO", { timeZone: "America/Bogota" });
    const identificador = `FS_${fecha}`;

    // Detect "2-pair" bundle: client sends a second variant with its own color/talla.
    const hasSecond =
      cantidad >= 2 &&
      body?.secondVariantId &&
      String(body.secondVariantId).trim().length > 0;

    type Pair = { color: string; talla: string; variantId: string; qty: number; label: string };
    const pairs: Pair[] = hasSecond
      ? [
          { color: String(body.color), talla: String(body.talla), variantId: String(body.variantId), qty: 1, label: "Par 1/2" },
          { color: String(body.secondColor ?? body.color), talla: String(body.secondTalla ?? body.talla), variantId: String(body.secondVariantId), qty: 1, label: "Par 2/2" },
        ]
      : [
          { color: String(body.color), talla: String(body.talla), variantId: String(body.variantId), qty: cantidad, label: "" },
        ];

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const GS_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");
    if (!LOVABLE_API_KEY || !GS_KEY) {
      return new Response(JSON.stringify({ error: "Misconfigured server" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rows = pairs.map((p, i) => {
      const rowId = pairs.length > 1 ? `${identificador}_${i + 1}` : identificador;
      const nota = (p.label ? `${p.label} · ` : "") + `Color: ${p.color} · Talla: ${p.talla}`;
      return {
        rowId,
        nota,
        pair: p,
        values: [
          rowId,
          String(body.nombres).trim().slice(0, 100),
          String(body.apellidos ?? "").trim().slice(0, 100),
          "",
          String(body.telefono).slice(0, 40),
          String(body.direccion).slice(0, 300),
          String(body.departamento).slice(0, 80),
          String(body.ciudad).slice(0, 80),
          PRODUCT_ID,
          p.variantId.slice(0, 60),
          p.qty,
          unitPrice,
          "",
          "",
          "SI",
          nota.slice(0, 300),
          String(body.email ?? "").slice(0, 160),
        ],
      };
    });

    const url = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}!A:Q:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GS_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: rows.map(r => r.values) }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Sheets append failed", res.status, text);
      return new Response(JSON.stringify({ error: "No se pudo registrar el pedido" }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Forward one normalized order per pair (Mastershop requires unique id_order).
    const forwards: Promise<unknown>[] = [];
    for (const r of rows) {
      const normalized = {
        source: "cloud-6-co",
        identificador: r.rowId,
        fecha,
        product_id: PRODUCT_ID,
        variant_id: r.pair.variantId,
        product_name: "Cloud 6",
        color: r.pair.color,
        talla: r.pair.talla,
        cantidad: r.pair.qty,
        unit_price: unitPrice,
        total: unitPrice * r.pair.qty,
        currency: "COP",
        customer: {
          nombres: String(body.nombres).trim(),
          apellidos: String(body.apellidos ?? "").trim(),
          telefono: String(body.telefono),
          email: String(body.email ?? ""),
        },
        shipping: {
          direccion: String(body.direccion),
          ciudad: String(body.ciudad),
          departamento: String(body.departamento),
          pais: "CO",
        },
        nota: r.nota,
      };
      forwards.push(forwardOrder(normalized), forwardToMastershop(normalized));
    }
    await Promise.all(forwards);

    const totalUnits = pairs.reduce((s, p) => s + p.qty, 0);
    return new Response(JSON.stringify({ ok: true, total: unitPrice * totalUnits, split: pairs.length }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Error inesperado" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
