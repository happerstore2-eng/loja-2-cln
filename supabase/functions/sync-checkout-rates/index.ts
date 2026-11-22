import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

/**
 * Measures the price the Shopify checkout actually charges in every market.
 *
 * For each country it creates a real cart on the active checkout store
 * (cart permalink with ?country=XX), reads /cart.js and stores the
 * currency + local/USD ratio. The site then displays exactly that.
 */

const COUNTRIES = [
  'US', 'GB', 'DE', 'FR', 'IT', 'ES', 'PT', 'NL', 'BE', 'AT', 'FI', 'IE', 'GR',
  'LU', 'EE', 'LV', 'LT', 'CY', 'MT', 'MC',
  'DK', 'SE', 'NO', 'CH', 'LI', 'PL', 'CZ', 'SK', 'SI', 'HR', 'HU', 'RO', 'BG', 'IS',
  'CA', 'AU', 'NZ', 'JP', 'KR', 'SG', 'HK', 'MY', 'AE', 'IL', 'MX', 'BR',
];

/** Countries refreshed per scheduled run (keeps each run under Shopify's throttle). */
const BATCH_SIZE = 6;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1';

function mergeCookies(jar: Map<string, string>, res: Response) {
  const list = (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
  for (const raw of list) {
    const [pair] = raw.split(';');
    const idx = pair.indexOf('=');
    if (idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
  }
}

function cookieHeader(jar: Map<string, string>): string {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
}

/** Shopify throttles bursts of carts, so each country is retried with a pause. */
async function measure(domain: string, variantId: string, country: string) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const m = await measureOnce(domain, variantId, country);
      if (m) return m;
    } catch { /* retry */ }
    await sleep(1500 * (attempt + 1));
  }
  return null;
}

async function measureOnce(domain: string, variantId: string, country: string) {
  const jar = new Map<string, string>();
  let url = `https://${domain}/cart/${variantId}:1?country=${country}`;

  for (let i = 0; i < 6; i++) {
    const res: Response = await fetch(url, {
      redirect: 'manual',
      headers: { 'User-Agent': UA, cookie: cookieHeader(jar) },
    });
    mergeCookies(jar, res);
    const loc = res.headers.get('location');
    await res.body?.cancel();
    if (!loc) break;
    url = loc.startsWith('http') ? loc : new URL(loc, `https://${domain}`).toString();
  }

  const cartRes = await fetch(`https://${domain}/cart.js`, {
    headers: { 'User-Agent': UA, cookie: cookieHeader(jar) },
  });
  if (!cartRes.ok) {
    console.log('cart.js failed', country, cartRes.status);
    await cartRes.body?.cancel();
    if (cartRes.status === 429) {
      const wait = Number(cartRes.headers.get('retry-after')) || 6;
      await sleep(Math.min(wait, 15) * 1000);
    }
    return null;
  }
  const cart = await cartRes.json();
  const currency: string | undefined = cart?.currency;
  const total: number | undefined = cart?.total_price;
  if (!currency || typeof total !== 'number' || total <= 0) {
    console.log('empty cart', country, currency, total, cart?.item_count);
    return null;
  }
  return { currency, amount: total / 100 };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  try {
    const { data: cfgRows } = await supabase
      .from('checkout_configs')
      .select('domain, variants')
      .eq('is_active', true)
      .limit(1);

    const cfg = cfgRows?.[0];
    if (!cfg?.domain) {
      return new Response(JSON.stringify({ error: 'no active checkout store' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const domain = String(cfg.domain).replace(/^https?:\/\//, '').replace(/\/$/, '');
    const variants = (cfg.variants ?? {}) as Record<string, string>;
    const variantId = Object.values(variants).find((v) => v && /^\d+$/.test(String(v)));
    if (!variantId) {
      return new Response(JSON.stringify({ error: 'no variant registered' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const base = await measure(domain, variantId, 'US');
    if (!base || base.currency !== 'USD') {
      return new Response(JSON.stringify({ error: 'could not read USD base price' }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let body: { countries?: string[] } = {};
    try { body = await req.json(); } catch { /* no body */ }
    // Shopify throttles carts (HTTP 429) after a handful per minute, so each
    // scheduled run only refreshes the stalest countries; the full list rotates.
    let wanted: string[];
    if (Array.isArray(body.countries) && body.countries.length) {
      wanted = body.countries.map((c) => String(c).toUpperCase()).filter((c) => /^[A-Z]{2}$/.test(c));
    } else {
      const { data: existing } = await supabase
        .from('checkout_rates')
        .select('country, measured_at, domain');
      const seen = new Map((existing ?? []).map((r) => [
        String(r.country),
        r.domain === domain ? new Date(String(r.measured_at)).getTime() : 0,
      ]));
      wanted = COUNTRIES.filter((c) => c !== 'US')
        .sort((a, b) => (seen.get(a) ?? 0) - (seen.get(b) ?? 0))
        .slice(0, BATCH_SIZE);
    }

    if (!wanted.includes('US')) wanted.unshift('US');
    const rows: Array<Record<string, unknown>> = [];
    const failed: string[] = [];
    for (const country of wanted) {
      const m = country === 'US' ? base : await measure(domain, variantId, country);
      if (!m) { failed.push(country); continue; }
      if (country !== 'US') await sleep(2500);
      rows.push({
        country,
        currency: m.currency,
        rate: m.amount / base.amount,
        usd_base: base.amount,
        domain,
        measured_at: new Date().toISOString(),
      });
    }

    if (rows.length) {
      await supabase.from('checkout_rates').upsert(rows, { onConflict: 'country' });
    }

    return new Response(JSON.stringify({ measured: rows.length, failed, usd_base: base.amount, rows }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
