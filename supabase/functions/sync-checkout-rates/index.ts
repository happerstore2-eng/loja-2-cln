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
  'DK', 'SE', 'NO', 'CH', 'PL', 'CZ', 'SK', 'SI', 'HR', 'HU', 'RO', 'IS',
  'CA', 'AU', 'NZ', 'MC',
];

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

async function measure(domain: string, variantId: string, country: string) {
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
  if (!cartRes.ok) return null;
  const cart = await cartRes.json();
  const currency: string | undefined = cart?.currency;
  const total: number | undefined = cart?.total_price;
  if (!currency || typeof total !== 'number' || total <= 0) return null;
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

    const rows: Array<Record<string, unknown>> = [];
    for (const country of COUNTRIES) {
      const m = country === 'US' ? base : await measure(domain, variantId, country);
      if (!m) continue;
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

    return new Response(JSON.stringify({ measured: rows.length, usd_base: base.amount, rows }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
