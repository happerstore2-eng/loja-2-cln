// Puxa o gasto de anúncios (Meta Ads e TikTok Ads) e grava em ad_spend.
import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-password",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const META_VERSION = "v21.0";

function ymdSP(d: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(d);
}

type DaySpend = { date: string; amount: number };

async function fetchMeta(accountId: string, token: string, since: string, until: string): Promise<DaySpend[]> {
  const acct = accountId.startsWith("act_") ? accountId : `act_${accountId}`;
  const url = new URL(`https://graph.facebook.com/${META_VERSION}/${acct}/insights`);
  url.searchParams.set("fields", "spend");
  url.searchParams.set("time_increment", "1");
  url.searchParams.set("level", "account");
  url.searchParams.set("time_range", JSON.stringify({ since, until }));
  url.searchParams.set("limit", "500");
  url.searchParams.set("access_token", token);
  const r = await fetch(url.toString());
  const body = await r.text();
  if (!r.ok) throw new Error(`Meta [${r.status}]: ${body.slice(0, 400)}`);
  const parsed = JSON.parse(body);
  return (parsed.data || []).map((row: any) => ({
    date: String(row.date_start),
    amount: Number(row.spend || 0),
  }));
}

async function fetchTikTok(advertiserId: string, token: string, since: string, until: string): Promise<DaySpend[]> {
  const url = new URL("https://business-api.tiktok.com/open_api/v1.3/report/integrated/get/");
  url.searchParams.set("advertiser_id", advertiserId);
  url.searchParams.set("report_type", "BASIC");
  url.searchParams.set("data_level", "AUCTION_ADVERTISER");
  url.searchParams.set("dimensions", JSON.stringify(["stat_time_day"]));
  url.searchParams.set("metrics", JSON.stringify(["spend"]));
  url.searchParams.set("start_date", since);
  url.searchParams.set("end_date", until);
  url.searchParams.set("page_size", "200");
  const r = await fetch(url.toString(), { headers: { "Access-Token": token } });
  const body = await r.text();
  if (!r.ok) throw new Error(`TikTok [${r.status}]: ${body.slice(0, 400)}`);
  const parsed = JSON.parse(body);
  if (parsed.code !== 0) throw new Error(`TikTok: ${parsed.message || "erro desconhecido"}`);
  return (parsed.data?.list || []).map((row: any) => ({
    date: String(row.dimensions?.stat_time_day || "").slice(0, 10),
    amount: Number(row.metrics?.spend || 0),
  })).filter((r: DaySpend) => r.date);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const url = Deno.env.get("SUPABASE_URL")!;
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const sb = createClient(url, key);

  let days = 3;
  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (body?.days) days = Math.min(90, Math.max(1, Number(body.days)));
  } catch { /* ignore */ }

  const until = ymdSP(new Date());
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - (days - 1));
  const since = ymdSP(sinceDate);

  const { data: accounts, error } = await sb
    .from("ad_accounts").select("*").eq("enabled", true);
  if (error) return json({ error: error.message }, 500);

  const results: any[] = [];
  for (const acc of accounts || []) {
    try {
      const rows = acc.platform === "facebook"
        ? await fetchMeta(acc.account_id, acc.access_token, since, until)
        : await fetchTikTok(acc.account_id, acc.access_token, since, until);

      let saved = 0;
      for (const row of rows) {
        const { error: upErr } = await sb.from("ad_spend").upsert({
          date: row.date,
          end_date: row.date,
          store_id: acc.store_id || "all",
          platform: acc.platform,
          amount: row.amount,
          notes: `auto:${acc.label || acc.account_id}`,
        }, { onConflict: "date,end_date,store_id,platform" });
        if (upErr) throw upErr;
        saved++;
      }
      await sb.from("ad_accounts")
        .update({ last_sync_at: new Date().toISOString(), last_error: null })
        .eq("id", acc.id);
      results.push({ account: acc.label || acc.account_id, platform: acc.platform, days: saved });
    } catch (e) {
      const msg = (e as Error).message;
      console.error("[ad-spend-sync]", acc.platform, acc.account_id, msg);
      await sb.from("ad_accounts").update({ last_error: msg }).eq("id", acc.id);
      results.push({ account: acc.label || acc.account_id, platform: acc.platform, error: msg });
    }
  }

  return json({ ok: true, since, until, results });
});
