import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const PIXEL_CODE = "D7EHNLBC77U751P3IMJG";
const ACCESS_TOKEN = Deno.env.get("TIKTOK_EVENTS_API_TOKEN")!;
const ENDPOINT = "https://business-api.tiktok.com/open_api/v1.3/event/track/";

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const body = await req.json();
    const { event_name, event_id, event_source_url, user_data = {}, properties = {} } = body;

    if (!event_name) {
      return new Response(JSON.stringify({ error: 'event_name required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    const ua = req.headers.get('user-agent') || undefined;

    const payload = {
      event_source: "web",
      event_source_id: PIXEL_CODE,
      data: [{
        event: event_name,
        event_time: Math.floor(Date.now() / 1000),
        event_id,
        user: {
          ...user_data,
          ip,
          user_agent: ua,
        },
        properties,
        page: { url: event_source_url },
      }],
    };

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Access-Token': ACCESS_TOKEN,
      },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    if (!res.ok || result.code !== 0) {
      console.error('TikTok Events API error:', result);
      return new Response(JSON.stringify({ error: result }), {
        status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('tiktok-events error:', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
