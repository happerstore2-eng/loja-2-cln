import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

const WHOP_API_KEY = Deno.env.get('WHOP_API_KEY');

interface Body {
  planId?: string;
  quantity?: number;
  email?: string;
  name?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
  redirectUrl?: string;
  fbc?: string;
  fbp?: string;
  ttclid?: string;
  ttp?: string;
}

const str = (v: unknown, max = 200) =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    if (!WHOP_API_KEY) {
      return new Response(JSON.stringify({ error: 'Missing WHOP_API_KEY' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as Body;

    const planId = str(body.planId, 100);
    const email = str(body.email, 200);
    const name = str(body.name, 120);
    const address1 = str(body.address1, 200);
    const city = str(body.city, 100);
    const zip = str(body.zip, 30);
    const country = str(body.country, 60);

    if (!planId || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))) {
      return new Response(JSON.stringify({ error: 'Invalid input' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }


    const quantity = Math.min(Math.max(Number(body.quantity) || 1, 1), 10);

    // Fixed order origin: every order must report this domain, never the real page URL.
    const ORDER_ORIGIN = 'panthari-oficial.com';

    const metadata: Record<string, string> = {
      source: ORDER_ORIGIN,
      origin: ORDER_ORIGIN,
      website: ORDER_ORIGIN,
      referrer: `https://${ORDER_ORIGIN}`,
      customer_name: name,
      customer_email: email,
      address_line1: address1,
      address_line2: str(body.address2, 200),
      city,
      state: str(body.state, 100),
      zip,
      country,
      
      quantity: String(quantity),
    };

    // No redirect_url / referrer data is forwarded: the order origin stays hidden.
    const payload: Record<string, unknown> = {
      plan_id: planId,
      metadata,
    };


    const res = await fetch('https://api.whop.com/api/v2/checkout_sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${WHOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    if (!res.ok) {
      console.error(`Whop checkout session failed [${res.status}]: ${text}`);
      return new Response(
        JSON.stringify({ error: 'Whop request failed', status: res.status, details: text }),
        { status: res.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const data = JSON.parse(text);
    const sessionId = data?.id ?? data?.data?.id;
    const purchaseUrl =
      data?.purchase_url ??
      data?.data?.purchase_url ??
      (sessionId ? `https://whop.com/checkout/${sessionId}` : null);

    // Store ad-click identifiers so the Purchase event can be attributed to the campaign.
    try {
      const sb = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      );
      await sb.from('whop_attribution').insert({
        session_id: sessionId ? String(sessionId) : null,
        plan_id: planId,
        fbc: str(body.fbc, 255) || null,
        fbp: str(body.fbp, 255) || null,
        ttclid: str(body.ttclid, 255) || null,
        ttp: str(body.ttp, 255) || null,
        user_agent: (req.headers.get('user-agent') || '').slice(0, 500) || null,
        client_ip:
          (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null,
        email: email || null,
      });
    } catch (e) {
      console.warn('attribution insert failed', e);
    }

    return new Response(JSON.stringify({ sessionId, purchaseUrl }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('whop-checkout error', e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
