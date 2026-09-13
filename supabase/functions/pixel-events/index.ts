import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Body = {
  pixel_id: string;
  platform: "facebook" | "tiktok";
  event_name: string;
  event_id?: string;
  event_source_url?: string;
  user_data?: Record<string, string>;
  custom_data?: Record<string, unknown>;
  test_event_code?: string;
};

type PixelRow = { enabled: boolean; api_token: string | null };

// In-memory cache so high-volume tracking calls don't hit the database on every event.
const PIXEL_TTL_MS = 60_000;
const pixelCache = new Map<string, { at: number; row: PixelRow }>();

function readPixelCache(key: string): PixelRow | null {
  const hit = pixelCache.get(key);
  if (!hit || Date.now() - hit.at > PIXEL_TTL_MS) return null;
  return hit.row;
}

function writePixelCache(key: string, row: PixelRow) {
  pixelCache.set(key, { at: Date.now(), row });
}



Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response("method not allowed", { status: 405, headers: corsHeaders });
  }

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const { pixel_id, platform, event_name, event_id, event_source_url, user_data, custom_data, test_event_code } = body || ({} as Body);
  if (!pixel_id || !platform || !event_name) {
    return json({ error: "pixel_id, platform, event_name required" }, 400);
  }

  const cacheKey = `${platform}:${pixel_id}`;
  let row = readPixelCache(cacheKey);

  if (!row) {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: rows, error } = await supabase
      .from("pixel_configs")
      .select("api_token, enabled")
      .eq("pixel_id", pixel_id)
      .eq("platform", platform)
      .limit(1);

    if (error) return json({ error: error.message }, 500);
    row = (rows?.[0] as PixelRow) ?? { enabled: false, api_token: null };
    writePixelCache(cacheKey, row);
  }

  if (!row.enabled) return json({ skipped: "pixel disabled or not found" }, 200);
  if (!row.api_token) return json({ skipped: "no api token configured" }, 200);

  try {
    if (platform === "facebook") {
      const url = `https://graph.facebook.com/v18.0/${pixel_id}/events?access_token=${encodeURIComponent(row.api_token)}`;
      const payload: Record<string, unknown> = {
        data: [
          {
            event_name,
            event_time: Math.floor(Date.now() / 1000),
            event_id,
            event_source_url,
            action_source: "website",
            user_data: user_data || {},
            custom_data: custom_data || {},
          },
        ],
      };
      if (test_event_code) payload.test_event_code = test_event_code;
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const text = await r.text();
      return json({ status: r.status, response: safeJson(text) }, 200);
    }

    if (platform === "tiktok") {
      const url = "https://business-api.tiktok.com/open_api/v1.3/event/track/";
      const payload: Record<string, unknown> = {
        event_source: "web",
        event_source_id: pixel_id,
        data: [
          {
            event: event_name,
            event_time: Math.floor(Date.now() / 1000),
            event_id,
            user: user_data || {},
            properties: custom_data || {},
            page: event_source_url ? { url: event_source_url } : undefined,
          },
        ],
      };
      if (test_event_code) payload.test_event_code = test_event_code;
      const r = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Access-Token": row.api_token,
        },
        body: JSON.stringify(payload),
      });
      const text = await r.text();
      return json({ status: r.status, response: safeJson(text) }, 200);
    }

    return json({ error: "unknown platform" }, 400);
  } catch (e: any) {
    return json({ error: e?.message || "request failed" }, 500);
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
