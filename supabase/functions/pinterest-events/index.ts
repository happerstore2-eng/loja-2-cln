import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const AD_ACCOUNT_ID = "549770248744";
const ACCESS_TOKEN = Deno.env.get("PINTEREST_API_TOKEN")!;
const ENDPOINT = `https://api.pinterest.com/v5/ad_accounts/${AD_ACCOUNT_ID}/events`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const body = await req.json();
    const { event_name, event_id, event_source_url, user_data = {}, custom_data = {} } = body;

    if (!event_name) {
      return new Response(JSON.stringify({ error: 'event_name required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    const ua = req.headers.get('user-agent') || undefined;

    const pinUserData: Record<string, any> = {
      client_ip_address: ip,
      client_user_agent: ua,
    };
    if (user_data.em) pinUserData.em = [user_data.em];
    if (user_data.fbp) pinUserData.external_id = [user_data.fbp];

    const payload = {
      data: [{
        event_name,
        action_source: "web",
        event_time: Math.floor(Date.now() / 1000),
        event_id,
        event_source_url,
        user_data: pinUserData,
        custom_data,
      }],
    };

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    if (!res.ok) {
      console.error('Pinterest CAPI error:', result);
      // Degrade gracefully so client doesn't surface a 502 runtime error
      return new Response(JSON.stringify({ ok: false, fallback: true, error: result }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('pinterest-events error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
