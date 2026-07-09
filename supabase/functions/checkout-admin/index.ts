import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-password',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const expected = Deno.env.get('CHECKOUT_ADMIN_PASSWORD') || '';
  const provided = req.headers.get('x-admin-password') || '';
  if (!expected || provided !== expected) {
    return json({ error: 'unauthorized' }, 401);
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  let body: any = {};
  try { body = await req.json(); } catch { body = {}; }
  const action = body.action as string;

  try {
    if (action === 'list') {
      const { data, error } = await supabase
        .from('checkout_configs')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return json({ configs: data });
    }

    if (action === 'save') {
      const { id, name, domain, variants } = body;
      if (!name || !domain) return json({ error: 'name and domain required' }, 400);
      const cleanDomain = String(domain).replace(/^https?:\/\//, '').replace(/\/$/, '');
      const payload = { name, domain: cleanDomain, variants: variants || {} };
      const q = id
        ? supabase.from('checkout_configs').update(payload).eq('id', id).select().single()
        : supabase.from('checkout_configs').insert(payload).select().single();
      const { data, error } = await q;
      if (error) throw error;
      return json({ config: data });
    }

    if (action === 'delete') {
      const { id } = body;
      if (!id) return json({ error: 'id required' }, 400);
      const { error } = await supabase.from('checkout_configs').delete().eq('id', id);
      if (error) throw error;
      return json({ ok: true });
    }

    if (action === 'activate') {
      const { id } = body;
      if (!id) return json({ error: 'id required' }, 400);
      // Deactivate all first (unique partial index requires this order)
      const { error: e1 } = await supabase
        .from('checkout_configs')
        .update({ is_active: false })
        .eq('is_active', true);
      if (e1) throw e1;
      const { data, error } = await supabase
        .from('checkout_configs')
        .update({ is_active: true })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return json({ config: data });
    }

    if (action === 'verify') {
      return json({ ok: true });
    }

    return json({ error: 'unknown action' }, 400);
  } catch (e) {
    console.error('[checkout-admin] error', e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
