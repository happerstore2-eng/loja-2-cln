import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SPREADSHEET_ID = "14obDtqIzVRMebd3leIyxKZ67KR1oMpeAnbwnUVVpOsg";
const SHEET_NAME = "Pedidos";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const GS_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");
    if (!LOVABLE_API_KEY || !GS_KEY) {
      return new Response(JSON.stringify({ error: "Misconfigured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}!A:L`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": GS_KEY,
      },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Sheets read failed", res.status, text);
      return new Response(JSON.stringify({ error: "Falha ao ler planilha", detail: text }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const rows: string[][] = data.values ?? [];
    // Skip header row if exists (detect by checking if first row[0] is not a number-like date)
    const orders = rows.map((r, idx) => ({
      idx,
      fecha: r[0] ?? "",
      nombre: r[1] ?? "",
      telefono: r[2] ?? "",
      email: r[3] ?? "",
      departamento: r[4] ?? "",
      ciudad: r[5] ?? "",
      direccion: r[6] ?? "",
      color: r[7] ?? "",
      talla: r[8] ?? "",
      variantId: r[9] ?? "",
      cantidad: Number(r[10] ?? 0) || 0,
      total: Number(r[11] ?? 0) || 0,
    })).filter(o => o.fecha && o.total > 0);

    return new Response(JSON.stringify({ orders }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: "Erro inesperado" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
