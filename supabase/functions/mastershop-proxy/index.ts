import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
};

/**
 * Generic proxy to Mastershop API.
 * Body: { path: string, method?: "GET"|"POST"|"PUT"|"PATCH"|"DELETE", body?: any, query?: Record<string,string> }
 * Base URL: https://prod.api.mastershop.com
 * Auth header: ms-api-key (from MASTERSHOP_API_KEY secret)
 */

const BASE_URL = "https://prod.api.mastershop.com";

const ALLOWED_METHODS = new Set(["GET", "POST"]);
const ALLOWED_PATHS: RegExp[] = [
  /^\/orders(\/[A-Za-z0-9_-]+)?$/,
  /^\/api\/orders(\/[A-Za-z0-9_-]+)?$/,
  /^\/products(\/[A-Za-z0-9_-]+)?$/,
  /^\/customers$/,
  /^\/wallet$/,
  /^\/webhooks$/,
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
  const provided = req.headers.get("x-admin-password") || "";
  if (!adminPwd || provided !== adminPwd) {
    return json({ error: "Unauthorized" }, 401);
  }

  const apiKey = Deno.env.get("MASTERSHOP_API_KEY");
  if (!apiKey) {
    return json({ error: "MASTERSHOP_API_KEY not configured" }, 500);
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const path: string = String(body.path || "").trim();
  if (!path.startsWith("/")) {
    return json({ error: "path must start with /" }, 400);
  }
  const method: string = String(body.method || "GET").toUpperCase();
  if (!ALLOWED_METHODS.has(method)) {
    return json({ error: "method not allowed" }, 400);
  }
  if (!ALLOWED_PATHS.some((re) => re.test(path))) {
    return json({ error: "path not allowed" }, 400);
  }
  const query: Record<string, string> = body.query || {};
  const payload = body.body;

  const qs = new URLSearchParams(query).toString();
  const url = `${BASE_URL}${path}${qs ? `?${qs}` : ""}`;

  const init: RequestInit = {
    method,
    headers: {
      "ms-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  };
  if (payload !== undefined && method !== "GET" && method !== "DELETE") {
    init.body = typeof payload === "string" ? payload : JSON.stringify(payload);
  }

  console.log("[mastershop-proxy] →", method, url);

  try {
    const r = await fetch(url, init);
    const text = await r.text();
    const parsed = safeJson(text);
    console.log("[mastershop-proxy] ←", r.status, typeof parsed === "string" ? parsed.slice(0, 500) : JSON.stringify(parsed).slice(0, 500));
    return json({ status: r.status, ok: r.ok, response: parsed }, 200);
  } catch (e: any) {
    console.error("[mastershop-proxy] error", e?.message);
    return json({ error: e?.message || "request failed" }, 502);
  }
});

function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
function safeJson(s: string) {
  try { return JSON.parse(s); } catch { return s; }
}
