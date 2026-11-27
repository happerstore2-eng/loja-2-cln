// CRUD de lojas Shopify guardadas em public.shopify_stores.
// Protegido pela senha admin (CHECKOUT_ADMIN_PASSWORD) via header x-admin-password.
import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildOrderMessage, latestStoreOrder } from "../_shared/pushcut-order.ts";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function cleanDomain(v: string | undefined | null): string {
  return (v || "").trim().replace(/^https?:?\/\//i, "").replace(/\/+$/, "");
}

const API_VERSION = "2024-10";

async function testShopifyToken(domain: string, token: string): Promise<{ ok: boolean; shop_name?: string; error?: string }> {
  try {
    const res = await fetch(`https://${domain}/admin/api/${API_VERSION}/shop.json`, {
      headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = await res.json();
    return { ok: true, shop_name: data?.shop?.name };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const providedPwd = req.headers.get("x-admin-password") || "";
    if (!adminPwd || providedPwd !== adminPwd) return json({ error: "unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");

    if (action === "list") {
      const { data, error } = await supabase
        .from("shopify_stores")
        .select("id,label,domain,enabled,created_at,updated_at,pushcut_url,pushcut_name")
        .order("created_at", { ascending: true });
      if (error) return json({ error: error.message }, 500);
      // also expose env-based stores as read-only for reference
      const envStores: any[] = [];
      const push = (id: string, dEnv: string, tEnv: string, label: string) => {
        const domain = cleanDomain(Deno.env.get(dEnv));
        const token = Deno.env.get(tEnv);
        if (domain && token) envStores.push({ id, label, domain, source: "env", enabled: true });
      };
      push("env_store_1", "SHOPIFY_STORE_DOMAIN", "SHOPIFY_ORDERS_TOKEN", "Loja 1 (env)");
      for (let i = 2; i <= 10; i++) {
        push(`env_store_${i}`, `SHOPIFY_STORE_DOMAIN_${i}`, `SHOPIFY_ORDERS_TOKEN_${i}`, `Loja ${i} (env)`);
      }
      return json({ stores: (data || []).map((s) => ({ ...s, source: "db" })), env_stores: envStores });
    }

    if (action === "reveal") {
      // Owner-only: returns the saved token so the owner can reuse it elsewhere.
      const id = String(body.id || "");
      if (!id) return json({ error: "id obrigatório" }, 400);
      const { data, error } = await supabase
        .from("shopify_stores").select("access_token").eq("id", id).maybeSingle();
      if (error) return json({ error: error.message }, 500);
      if (!data) return json({ error: "loja não encontrada" }, 404);
      return json({ access_token: data.access_token });
    }

    if (action === "upsert") {
      const id = body.id ? String(body.id) : null;
      const label = String(body.label || "").trim();
      const domain = cleanDomain(String(body.domain || ""));
      const access_token = String(body.access_token || "").trim();
      const enabled = body.enabled !== false;

      if (!label) return json({ error: "label obrigatório" }, 400);
      if (!domain || !/\.myshopify\.com$/i.test(domain)) {
        return json({ error: "domain deve ser xxx.myshopify.com" }, 400);
      }

      if (id) {
        const update: Record<string, unknown> = { label, domain, enabled };
        if (access_token) update.access_token = access_token;
        const { error } = await supabase.from("shopify_stores").update(update).eq("id", id);
        if (error) return json({ error: error.message }, 500);
        return json({ ok: true, id });
      } else {
        if (!access_token) return json({ error: "access_token obrigatório" }, 400);
        const { data, error } = await supabase
          .from("shopify_stores")
          .insert({ label, domain, access_token, enabled })
          .select("id")
          .single();
        if (error) return json({ error: error.message }, 500);

        // Auto-create a matching checkout_configs entry so the store appears
        // in the Checkouts admin tab. Uses the myshopify domain as default;
        // user can edit variant IDs / custom domain later.
        const { data: existing } = await supabase
          .from("checkout_configs")
          .select("id")
          .eq("domain", domain)
          .maybeSingle();
        if (!existing) {
          await supabase
            .from("checkout_configs")
            .insert({ name: label, domain, variants: {}, is_active: false });
        }

        return json({ ok: true, id: data.id });
      }
    }

    if (action === "pushcut") {
      const id = String(body.id || "");
      const url = String(body.pushcut_url || "").trim();
      const name = String(body.pushcut_name || "").trim();
      if (!id) return json({ error: "id obrigatório" }, 400);
      if (url && !/^https:\/\/api\.pushcut\.io\//i.test(url)) return json({ error: "Link deve começar com https://api.pushcut.io/" }, 400);
      const { data: cur } = await supabase.from("shopify_stores").select("pushcut_url").eq("id", id).single();
      const update: Record<string, unknown> = { pushcut_url: url || null, pushcut_name: name || null };
      if (url && cur?.pushcut_url !== url) update.pushcut_since = new Date().toISOString();
      const { error } = await supabase.from("shopify_stores").update(update).eq("id", id);
      if (error) return json({ error: error.message }, 500);
      if (body.test && url) {
        const { data: store, error: storeError } = await supabase.from("shopify_stores")
          .select("domain,access_token,label").eq("id", id).single();
        if (storeError || !store) return json({ error: "Loja não encontrada." }, 404);
        const order = await latestStoreOrder(store.domain, store.access_token);
        const message = await buildOrderMessage(order, name || store.label);
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(message) });
        if (!r.ok) return json({ error: `Pushcut respondeu HTTP ${r.status}` }, 400);
      }
      return json({ ok: true });
    }

    if (action === "delete") {
      const id = String(body.id || "");
      if (!id) return json({ error: "id obrigatório" }, 400);
      const { error } = await supabase.from("shopify_stores").delete().eq("id", id);
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }

    if (action === "toggle") {
      const id = String(body.id || "");
      const enabled = !!body.enabled;
      const { error } = await supabase.from("shopify_stores").update({ enabled }).eq("id", id);
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }

    if (action === "test") {
      // Test either an in-memory pair (before saving) or a saved store by id
      let domain = cleanDomain(String(body.domain || ""));
      let token = String(body.access_token || "").trim();
      if (body.id) {
        const { data, error } = await supabase
          .from("shopify_stores")
          .select("domain,access_token")
          .eq("id", String(body.id))
          .single();
        if (error || !data) return json({ error: error?.message || "not found" }, 404);
        domain = data.domain;
        token = data.access_token;
      }
      if (!domain || !token) return json({ error: "domain e access_token obrigatórios" }, 400);
      const result = await testShopifyToken(domain, token);
      return json(result);
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error("[stores-admin] error", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
