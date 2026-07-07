import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const SPREADSHEET_ID = "14obDtqIzVRMebd3leIyxKZ67KR1oMpeAnbwnUVVpOsg";
const SHEET_NAME = "Pedidos";

// Sheet layout written by submit-*-co-order fns:
// A Identificador · B Nombres · C Apellidos · D (—) · E Telefono
// F Direccion · G Departamento · H Ciudad · I ProductID · J VariantID
// K Cantidad · L PrecioUnitario · M (—) · N (—) · O Confirmado
// P Nota · Q Email · R (—)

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

    const url = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}!A:R`;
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

    const orders = rows.map((r, idx) => {
      const identificador = String(r[0] ?? "");
      // Extract fecha from "FS_<fecha>" identifier when possible
      const fecha = identificador.startsWith("FS_") ? identificador.slice(3) : identificador;
      const nombres = String(r[1] ?? "");
      const apellidos = String(r[2] ?? "");
      const cantidad = Number(r[10] ?? 0) || 0;
      const unitPrice = Number(r[11] ?? 0) || 0;
      return {
        idx,
        identificador,
        fecha,
        nombres,
        apellidos,
        nombre: `${nombres} ${apellidos}`.trim(),
        telefono: String(r[4] ?? ""),
        direccion: String(r[5] ?? ""),
        departamento: String(r[6] ?? ""),
        ciudad: String(r[7] ?? ""),
        productId: String(r[8] ?? ""),
        variantId: String(r[9] ?? ""),
        cantidad,
        unitPrice,
        total: cantidad * unitPrice,
        confirmado: String(r[14] ?? ""),
        nota: String(r[15] ?? ""),
        email: String(r[16] ?? ""),
        // legacy fields (some UI still expects color/talla — infer from nota "Color: X · Talla: Y")
        color: (() => {
          const m = String(r[15] ?? "").match(/Color:\s*([^·|]+)/i);
          return m ? m[1].trim() : "";
        })(),
        talla: (() => {
          const m = String(r[15] ?? "").match(/Talla:\s*([^·|]+)/i);
          return m ? m[1].trim() : "";
        })(),
      };
    }).filter(o => o.identificador && o.identificador !== "Identificador");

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
