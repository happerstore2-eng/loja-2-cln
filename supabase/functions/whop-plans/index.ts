import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const key = Deno.env.get('WHOP_API_KEY')
  if (!key) {
    return new Response(JSON.stringify({ error: 'missing key' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const url = new URL(req.url)
  const productId = url.searchParams.get('product_id') ?? ''
  const endpoint = productId
    ? `https://api.whop.com/api/v2/plans?product_id=${encodeURIComponent(productId)}&per=50`
    : 'https://api.whop.com/api/v2/plans?per=50'

  const res = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
  })
  const text = await res.text()
  return new Response(text, {
    status: res.status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
