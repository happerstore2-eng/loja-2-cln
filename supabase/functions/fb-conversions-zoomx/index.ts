import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const PIXEL_ID = "2321354768366677";
const ACCESS_TOKEN = Deno.env.get("FB_ZOOMX_CONVERSIONS_API_TOKEN")!;
const ENDPOINT = `https://graph.facebook.com/v21.0/${PIXEL_ID}/events`;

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

    const payload = {
      data: [{
        event_name,
        event_time: Math.floor(Date.now() / 1000),
        event_id,
        event_source_url,
        action_source: 'website',
        user_data: {
          ...user_data,
          client_ip_address: ip,
          client_user_agent: ua,
        },
        custom_data,
      }],
    };

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, access_token: ACCESS_TOKEN }),
    });

    const result = await res.json();
    if (!res.ok) {
      console.error('FB ZoomX CAPI error:', result);
      return new Response(JSON.stringify({ error: result }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('fb-conversions-zoomx error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
