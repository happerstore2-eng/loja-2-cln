import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
  const provided = req.headers.get("x-admin-password") || "";
  if (!adminPwd || provided !== adminPwd) {
    return json({ error: "Unauthorized" }, 401);
  }

  const supaUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supaUrl, serviceKey, { auth: { persistSession: false } });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const action = String(body?.action || "");

  try {
    switch (action) {
      case "set_setting": {
        const key = String(body.key || "").trim();
        if (!key || key.length > 100) return json({ error: "invalid key" }, 400);
        const { error } = await supabase.rpc("set_setting", { _key: key, _value: body.value ?? null });
        if (error) throw error;
        return json({ ok: true });
      }
      case "list_pixels": {
        const { data, error } = await supabase.rpc("list_pixels");
        if (error) throw error;
        return json({ ok: true, data });
      }
      case "upsert_pixel": {
        const platform = String(body.platform || "");
        if (!["facebook", "tiktok"].includes(platform)) return json({ error: "invalid platform" }, 400);
        const pixelId = String(body.pixel_id || "").trim();
        if (!pixelId || pixelId.length > 64) return json({ error: "invalid pixel_id" }, 400);
        const { data, error } = await supabase.rpc("upsert_pixel", {
          _id: body.id ?? null,
          _platform: platform,
          _pixel_id: pixelId,
          _label: String(body.label ?? "").slice(0, 120),
          _pages: ["*"],
          _enabled: body.enabled !== false,
        });
        if (error) throw error;
        return json({ ok: true, data });
      }
      case "set_pixel_token": {
        const id = String(body.id || "");
        if (!id) return json({ error: "id required" }, 400);
        const { error } = await supabase.rpc("set_pixel_token", {
          _id: id,
          _token: String(body.token ?? "").slice(0, 500),
        });
        if (error) throw error;
        return json({ ok: true });
      }
      case "delete_pixel": {
        const id = String(body.id || "");
        if (!id) return json({ error: "id required" }, 400);
        const { error } = await supabase.rpc("delete_pixel", { _id: id });
        if (error) throw error;
        return json({ ok: true });
      }
      default:
        return json({ error: "unknown action" }, 400);
    }
  } catch (e) {
    console.error("[site-admin]", action, (e as Error).message);
    return json({ error: "Request failed" }, 500);
  }
});
