import { corsHeaders as baseCors } from 'npm:@supabase/supabase-js@2/cors';
const corsHeaders = { ...baseCors, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-password" };

const SPREADSHEET_ID = "14obDtqIzVRMebd3leIyxKZ67KR1oMpeAnbwnUVVpOsg";
const SHEET_NAME = "Pedidos";

// Sheet layout written by submit-*-co-order fns:
// A Identificador · B Nombres · C Apellidos · D (—) · E Telefono
// F Direccion · G Departamento · H Ciudad · I ProductID · J VariantID
// K Cantidad · L PrecioUnitario · M (—) · N (—) · O Confirmado
// P Nota · Q Email · R (—)

// Simple in-memory cache to soften Google Sheets rate limits (1500 read req/min/project).
let CACHE: { at: number; rows: string[][] } | null = null;
const CACHE_TTL_MS = 30_000;

async function fetchSheetRows(LOVABLE_API_KEY: string, GS_KEY: string): Promise<string[][]> {
  if (CACHE && Date.now() - CACHE.at < CACHE_TTL_MS) return CACHE.rows;

  const url = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}!A:Q`;
  const headers = {
    Authorization: `Bearer ${LOVABLE_API_KEY}`,
    "X-Connection-Api-Key": GS_KEY,
  };

  let lastText = "";
  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers });
    if (res.ok) {
      const data = await res.json();
      const rows: string[][] = data.values ?? [];
      CACHE = { at: Date.now(), rows };
      return rows;
    }
    lastStatus = res.status;
    lastText = await res.text();
    if (res.status !== 429 && res.status !== 503) break;
    await new Promise((r) => setTimeout(r, 500 * (attempt + 1) + Math.random() * 300));
  }
  // Fall back to stale cache if we have any
  if (CACHE) {
    console.warn("Sheets read failed, serving stale cache", lastStatus);
    return CACHE.rows;
  }
  const err = new Error(`sheets_${lastStatus}`);
  (err as any).detail = lastText;
  throw err;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const providedPwd = req.headers.get("x-admin-password") || "";
    if (!adminPwd || providedPwd !== adminPwd) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const GS_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");
    if (!LOVABLE_API_KEY || !GS_KEY) {
      return new Response(JSON.stringify({ error: "Misconfigured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let rows: string[][];
    try {
      rows = await fetchSheetRows(LOVABLE_API_KEY, GS_KEY);
    } catch (e) {
      const detail = (e as any)?.detail ?? String(e);
      const msg = (e as Error).message === "sheets_429"
        ? "Google Sheets atingiu o limite de leituras por minuto. Tente novamente em alguns segundos."
        : "Falha ao ler planilha";
      console.error("Sheets read failed", (e as Error).message, String(detail).slice(0, 500));
      return new Response(JSON.stringify({ error: msg, detail }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }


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
