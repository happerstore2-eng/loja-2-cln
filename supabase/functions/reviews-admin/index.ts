// Admin de reviews: upload/replace/delete de imagens por (product_key, slot_index).
// Uploads são feitos como base64 no body para simplicidade.
import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
};

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), {
    status: s,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const BUCKET = "review-images";

function b64ToBytes(dataUrl: string): { bytes: Uint8Array; mime: string; ext: string } {
  const m = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!m) throw new Error("invalid data url");
  const mime = m[1];
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const ext =
    mime === "image/png" ? "png" :
    mime === "image/webp" ? "webp" :
    mime === "image/gif" ? "gif" :
    mime === "image/jpeg" ? "jpg" : "bin";
  return { bytes, mime, ext };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const provided = req.headers.get("x-admin-password") || "";
    if (!adminPwd || provided !== adminPwd) return json({ error: "unauthorized" }, 401);

    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (action === "verify") return json({ ok: true });

    if (action === "list") {
      const { data, error } = await sb
        .from("review_image_overrides")
        .select("product_key, slot_index, image_url, storage_path, updated_at")
        .order("product_key")
        .order("slot_index");
      if (error) throw error;
      return json({ overrides: data || [] });
    }

    if (action === "upsert") {
      const productKey = String(body.product_key || "").trim();
      const slotIndex = Number(body.slot_index);
      const dataUrl = String(body.image_data_url || "");
      if (!productKey || !Number.isFinite(slotIndex) || !dataUrl)
        return json({ error: "missing fields" }, 400);

      const { bytes, mime, ext } = b64ToBytes(dataUrl);
      if (bytes.byteLength > 8 * 1024 * 1024)
        return json({ error: "image too large (max 8MB)" }, 400);

      // remove existing storage object if any
      const { data: existing } = await sb
        .from("review_image_overrides")
        .select("storage_path")
        .eq("product_key", productKey)
        .eq("slot_index", slotIndex)
        .maybeSingle();
      if (existing?.storage_path) {
        await sb.storage.from(BUCKET).remove([existing.storage_path]);
      }

      const path = `${productKey}/${slotIndex}-${Date.now()}.${ext}`;
      const up = await sb.storage.from(BUCKET).upload(path, bytes, {
        contentType: mime,
        upsert: true,
      });
      if (up.error) throw up.error;

      const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
      const imageUrl = pub.publicUrl;

      const { error: upErr } = await sb.from("review_image_overrides").upsert(
        {
          product_key: productKey,
          slot_index: slotIndex,
          image_url: imageUrl,
          storage_path: path,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "product_key,slot_index" },
      );
      if (upErr) throw upErr;
      return json({ ok: true, image_url: imageUrl });
    }

    if (action === "delete") {
      const productKey = String(body.product_key || "").trim();
      const slotIndex = Number(body.slot_index);
      const { data: row } = await sb
        .from("review_image_overrides")
        .select("storage_path")
        .eq("product_key", productKey)
        .eq("slot_index", slotIndex)
        .maybeSingle();
      if (row?.storage_path) await sb.storage.from(BUCKET).remove([row.storage_path]);
      await sb
        .from("review_image_overrides")
        .delete()
        .eq("product_key", productKey)
        .eq("slot_index", slotIndex);
      return json({ ok: true });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error("reviews-admin error", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
