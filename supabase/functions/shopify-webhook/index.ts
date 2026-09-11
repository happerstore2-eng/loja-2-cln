import { createClient } from 'npm:@supabase/supabase-js@2'
import * as crypto from 'node:crypto'
import { Buffer } from 'node:buffer'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-shopify-topic, x-shopify-hmac-sha256, x-shopify-shop-domain',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const shopifyWebhookSecret = Deno.env.get('SHOPIFY_WEBHOOK_SECRET')

  if (!supabaseUrl || !supabaseServiceKey) {
    return new Response(JSON.stringify({ error: 'Server config error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Read the raw body for HMAC verification
  const rawBody = await req.text()
  
  // Fail-closed: refuse to process webhooks unless the HMAC secret is configured
  if (!shopifyWebhookSecret) {
    console.error('SHOPIFY_WEBHOOK_SECRET is not configured — refusing webhook')
    return new Response(JSON.stringify({ error: 'Webhook secret not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
  const hmacHeader = req.headers.get('x-shopify-hmac-sha256')
  if (!hmacHeader) {
    return new Response(JSON.stringify({ error: 'Missing HMAC' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
  const hmac = crypto.createHmac('sha256', shopifyWebhookSecret)
  hmac.update(rawBody)
  const computed = hmac.digest('base64')
  const a = Buffer.from(computed)
  const b = Buffer.from(hmacHeader)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return new Response(JSON.stringify({ error: 'Invalid HMAC' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const topic = req.headers.get('x-shopify-topic')
  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  // Map Shopify topic to our email template
  const topicToTemplate: Record<string, string> = {
    'orders/create': 'order-confirmation',
    'orders/fulfilled': 'order-shipped',
    'orders/updated': 'order-processing',
  }

  const templateName = topicToTemplate[topic || '']
  if (!templateName) {
    console.log('Unhandled Shopify topic:', topic)
    return new Response(JSON.stringify({ ok: true, skipped: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const customerEmail = payload.email || payload.contact_email
  const customerName = payload.customer?.first_name || payload.billing_address?.first_name || ''
  const orderNumber = payload.name || payload.order_number?.toString() || ''

  if (!customerEmail) {
    console.error('No customer email in webhook payload')
    return new Response(JSON.stringify({ error: 'No customer email' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Build template data
  const templateData: Record<string, any> = {
    orderNumber,
    customerName,
  }

  // For order confirmation, include line items
  if (templateName === 'order-confirmation' && payload.line_items) {
    templateData.items = payload.line_items.map((item: any) => ({
      name: item.title || item.name,
      variant: item.variant_title || undefined,
      quantity: item.quantity,
      price: item.price,
    }))
    templateData.total = payload.total_price
    templateData.currency = payload.currency || 'USD'
  }

  // For shipped, include tracking
  if (templateName === 'order-shipped' && payload.fulfillments?.length > 0) {
    const fulfillment = payload.fulfillments[0]
    templateData.trackingCode = fulfillment.tracking_number || ''
    templateData.trackingUrl = fulfillment.tracking_url || `https://pantharisports.com/tracking?order=${orderNumber}`
  }

  // Send the transactional email
  const logSend = async (
    status: 'sent' | 'suppressed' | 'failed',
    errorMessage?: string,
  ) => {
    const { error: logError } = await supabase.from('email_send_log').insert({
      template_name: templateName,
      recipient_email: customerEmail,
      status,
      error_message: errorMessage ?? null,
    })
    if (logError) console.error('email_send_log insert failed:', logError.code, logError.message)
  }

  try {
    const result = await sendTemplateEmail(templateName, customerEmail, {
      templateData,
      idempotencyKey: `shopify-${topic}-${payload.id}`,
    })
    await logSend(result.sent ? 'sent' : 'suppressed')
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    console.error('Failed to send email:', message)
    await logSend('failed', message.slice(0, 1000))
    return new Response(JSON.stringify({ error: 'Failed to trigger email' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  console.log(`Email triggered: ${templateName} for ${customerEmail} (order ${orderNumber})`)

  return new Response(JSON.stringify({ ok: true, template: templateName }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
