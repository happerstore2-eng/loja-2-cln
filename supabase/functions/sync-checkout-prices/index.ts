import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

/**
 * Measures the exact amount the Shopify checkout charges for every registered
 * product variant in one country, so the landing page can display the very
 * same number (no rounding drift from a generic FX conversion).
 *
 * POST { country: "GB" } -> { country, currency, prices: { variantId: amount } }
 * Results are cached in `checkout_prices` for 24h.
 */

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1';
const TTL_MS = 24 * 60 * 60 * 1000;

function mergeCookies(jar: Map<string, string>, res: Response) {
  const list = (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
  for (const raw of list) {
    const [pair] = raw.split(';');
    const idx = pair.indexOf('=');
    if (idx > 0) jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
  }
}

const cookieHeader = (jar: Map<string, string>) =>
  [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');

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
  if (!cart?.currency || typeof cart?.total_price !== 'number' || cart.total_price <= 0) return null;
  return { currency: String(cart.currency), amount: cart.total_price / 100 };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (i: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  let idx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  try {
    const body = await req.json().catch(() => ({}));
    const country = String(body?.country ?? 'US').toUpperCase().slice(0, 2);
    if (!/^[A-Z]{2}$/.test(country)) return json({ error: 'invalid country' }, 400);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: cfgRows } = await supabase
      .from('checkout_configs')
      .select('domain, variants')
      .eq('is_active', true)
      .limit(1);
    const cfg = cfgRows?.[0];
    if (!cfg?.domain) return json({ error: 'no active checkout store' }, 400);

    const domain = String(cfg.domain).replace(/^https?:\/\//, '').replace(/\/$/, '');
    const variantIds = [...new Set(
      Object.values((cfg.variants ?? {}) as Record<string, string>)
        .map((v) => String(v))
        .filter((v) => /^\d+$/.test(v)),
    )];
    if (!variantIds.length) return json({ error: 'no variants registered' }, 400);

    // Serve from cache when fresh.
    const { data: cached } = await supabase
      .from('checkout_prices')
      .select('variant_id, currency, amount, measured_at')
      .eq('country', country);
    const fresh = (cached ?? []).filter(
      (r) => Date.now() - new Date(r.measured_at).getTime() < TTL_MS,
    );
    if (!body?.force && fresh.length >= variantIds.length) {
      return json({
        country,
        currency: fresh[0].currency,
        cached: true,
        prices: Object.fromEntries(fresh.map((r) => [r.variant_id, Number(r.amount)])),
      });
    }

    const results = await mapLimit(variantIds, 4, async (variantId) => {
      const m = await measure(domain, variantId, country);
      return m ? { variantId, ...m } : null;
    });

    const rows = results.filter(Boolean).map((r) => ({
      variant_id: r!.variantId,
      country,
      currency: r!.currency,
      amount: r!.amount,
      domain,
      measured_at: new Date().toISOString(),
    }));

    if (rows.length) {
      await supabase.from('checkout_prices').upsert(rows, { onConflict: 'variant_id,country' });
    }

    return json({
      country,
      currency: rows[0]?.currency ?? null,
      cached: false,
      prices: Object.fromEntries(rows.map((r) => [r.variant_id, Number(r.amount)])),
    });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
