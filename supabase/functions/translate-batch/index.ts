// Runtime translation via Lovable AI (Gemini).
// Input: { texts: string[], target: "de" | "fr" | ... , source?: "en" }
// Output: { translations: string[] } — same order, same length as input.

const ALLOWED_ORIGIN_RE = /^https:\/\/([a-z0-9-]+\.)*(lovable\.app|lovableproject\.com|panthari-oficial\.com|panthariofc\.com|pantharisneakers\.com)$/i;

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (origin.startsWith("http://localhost")) return true;
  return ALLOWED_ORIGIN_RE.test(origin);
}

const MAX_TEXTS = 120;
const MAX_CHARS = 12000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LANG_NAMES: Record<string, string> = {
  en: "English",
  pt: "Brazilian Portuguese",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  nl: "Dutch",
  ja: "Japanese",
  ko: "Korean",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  // Origin-bound: only the storefront itself may spend AI credits here.
  const origin = req.headers.get("origin") || req.headers.get("referer")?.replace(/^(https?:\/\/[^/]+).*$/, "$1") || null;
  if (!isAllowedOrigin(origin)) {
    return new Response(JSON.stringify({ error: "forbidden" }), {
      status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY missing" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { texts, target, source = "en" } = await req.json();
    if (Array.isArray(texts) && (texts.length > MAX_TEXTS || texts.join("").length > MAX_CHARS)) {
      return new Response(JSON.stringify({ error: "payload too large" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!Array.isArray(texts) || !target) {
      return new Response(JSON.stringify({ error: "texts[] and target required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (target === source || target === "en") {
      return Response.json({ translations: texts }, { headers: corsHeaders });
    }

    // Build a numbered list. Model returns a JSON array in the same order.
    const numbered = texts.map((t, i) => `${i + 1}. ${t}`).join("\n");
    const sys = `You are a professional e-commerce translator. Translate each numbered line from ${LANG_NAMES[source] ?? source} to ${LANG_NAMES[target] ?? target}.
Rules:
- Keep tone luxury / fashion editorial.
- Preserve product/brand names, sizes, SKUs, prices, currency symbols, numbers, URLs, emojis exactly.
- Do NOT translate: "Chanel", "Louis Vuitton", "Coach", "Nike", "Panthari", brand codes, single-letter labels, or strings that are only numbers/symbols.
- Return ONLY a JSON array of strings, same length and order as input. No prose, no numbering.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
      },
      body: JSON.stringify({
        model: "google/gemini-3.1-flash-lite",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: numbered },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (res.status === 429 || res.status === 402) {
      return new Response(JSON.stringify({ error: "rate_or_credits", status: res.status }), {
        status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!res.ok) {
      const t = await res.text();
      return new Response(JSON.stringify({ error: "ai_error", detail: t.slice(0, 500) }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content ?? "";
    let translations: string[] = [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) translations = parsed;
      else if (Array.isArray(parsed?.translations)) translations = parsed.translations;
      else if (Array.isArray(parsed?.result)) translations = parsed.result;
    } catch {
      // fallback: split by line and strip leading number
      translations = raw.split(/\n+/).map((l: string) => l.replace(/^\s*\d+\.\s*/, "")).filter(Boolean);
    }

    // Guarantee length matches input; fill gaps with originals.
    const out = texts.map((t, i) => (typeof translations[i] === "string" && translations[i].trim() ? translations[i] : t));

    return Response.json({ translations: out }, { headers: corsHeaders });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
