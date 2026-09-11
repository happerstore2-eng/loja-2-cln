// Shared helpers for Whop order records + transactional emails.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { forwardOrderToQuickdrop } from "./quickdrop.ts";
import { PLAN_PRODUCT_INFO, productInfoForPlan } from "./whop-products.ts";
import { sendTemplateEmail } from "./transactional-email-templates/send-email.ts";

export const PLAN_PRODUCTS: Record<string, string> = Object.fromEntries(
  Object.entries(PLAN_PRODUCT_INFO).map(([plan, info]) => [plan, info.name]),
);

export function orderNumberFor(paymentId: string) {
  const tail = paymentId.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase();
  return `PTH-${tail || "000000"}`;
}

/** Próximo número sequencial (PTH-1005, PTH-1006, ...). Fallback: hash do pagamento. */
export async function nextOrderNumber(sb: SupabaseClient, paymentId: string) {
  try {
    const { data, error } = await sb.rpc("next_order_number");
    if (error || !data) throw new Error(error?.message || "no sequence");
    return String(data);
  } catch (e) {
    console.error("next_order_number failed:", (e as Error).message);
    return orderNumberFor(paymentId);
  }
}

/** Busca o e-mail do cliente na Whop quando o pagamento não traz. */
export async function whopMemberEmail(userId: string) {
  const key = Deno.env.get("WHOP_API_KEY") || "";
  if (!key || !userId) return "";
  try {
    const r = await fetch(`https://api.whop.com/api/v2/members/${userId}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!r.ok) return "";
    return String((await r.json())?.email || "").trim();
  } catch {
    return "";
  }
}

export function trackingUrlFor(code: string) {
  return `https://www.17track.net/en/track?nums=${encodeURIComponent(code)}`;
}

export type WhopOrderInput = {
  paymentId: string;
  email: string;
  customerName?: string;
  planId?: string;
  productName?: string;
  amount: number;
  currency: string;
  quantity: number;
  paidAtSec?: number;
  shippingAddress?: Record<string, unknown> | null;
};

async function logSend(
  sb: SupabaseClient,
  templateName: string,
  recipientEmail: string,
  status: "sent" | "suppressed" | "failed",
  errorMessage?: string,
) {
  const { error } = await sb.from("email_send_log").insert({
    template_name: templateName,
    recipient_email: recipientEmail,
    status,
    error_message: errorMessage ?? null,
  });
  if (error) console.error("email_send_log insert failed:", error.code, error.message);
}

async function sendEmail(
  sb: SupabaseClient,
  templateName: string,
  recipientEmail: string,
  idempotencyKey: string,
  templateData: Record<string, unknown>,
) {
  try {
    const result = await sendTemplateEmail(templateName, recipientEmail, {
      templateData,
      idempotencyKey,
    });
    if (!result.sent) {
      await logSend(sb, templateName, recipientEmail, "suppressed");
      return false;
    }
    await logSend(sb, templateName, recipientEmail, "sent");
    return true;
  } catch (e) {
    const msg = (e as Error).message || String(e);
    console.error(`email ${templateName} failed: ${msg.slice(0, 200)}`);
    await logSend(sb, templateName, recipientEmail, "failed", msg.slice(0, 1000));
    return false;
  }
}

/** Records the paid Whop order and sends the order confirmation once. */
export async function recordWhopOrder(sb: SupabaseClient, o: WhopOrderInput) {
  const productName = o.productName ||
    (o.planId ? PLAN_PRODUCTS[o.planId] : undefined) ||
    "Panthari Order";

  const { data: existing } = await sb
    .from("whop_orders")
    .select("payment_id, order_number, confirmation_sent_at, email, customer_name, shipping_address, quickdrop_order_no")
    .eq("payment_id", o.paymentId)
    .maybeSingle();

  const orderNumber = existing?.order_number || await nextOrderNumber(sb, o.paymentId);

  if (!existing) {
    await sb.from("whop_orders").insert({
      payment_id: o.paymentId,
      order_number: orderNumber,
      email: o.email || null,
      customer_name: o.customerName || null,
      product_name: productName,
      plan_id: o.planId || null,
      amount: o.amount,
      currency: o.currency,
      quantity: o.quantity,
      shipping_address: o.shippingAddress || null,
      paid_at: o.paidAtSec ? new Date(o.paidAtSec * 1000).toISOString() : new Date().toISOString(),
    });
  } else {
    // Completa dados que faltavam (e-mail/nome/endereço) sem sobrescrever o que já existe.
    const patch: Record<string, unknown> = {};
    if (!existing.email && o.email) patch.email = o.email;
    if (!existing.customer_name && o.customerName) patch.customer_name = o.customerName;
    const cur = (existing.shipping_address || {}) as Record<string, unknown>;
    const curEmpty = !String(cur.line1 || "").trim() || !String(cur.country || "").trim();
    if (curEmpty && o.shippingAddress) patch.shipping_address = o.shippingAddress;
    if (Object.keys(patch).length) {
      await sb.from("whop_orders").update(patch).eq("payment_id", o.paymentId);
    }
  }

  // Envia o pedido para o fornecedor (Quickdrop) uma única vez.
  if (!existing?.quickdrop_order_no) {
    try {
      await forwardOrderToQuickdrop(sb, o.paymentId);
    } catch (e) {
      console.error("quickdrop forward failed:", (e as Error).message);
    }
  }

  if (existing?.confirmation_sent_at || !o.email) return { orderNumber, emailed: false };

  const info = productInfoForPlan(o.planId);
  const ok = await sendEmail(sb, "order-confirmation", o.email, `whop-confirm-${o.paymentId}`, {
    orderNumber,
    customerName: o.customerName || undefined,
    items: [{
      name: info?.name || productName,
      image: info?.image,
      quantity: o.quantity,
      price: (o.amount / Math.max(1, o.quantity)).toFixed(2),
    }],
    total: o.amount.toFixed(2),
    currency: o.currency,
  });

  if (ok) {
    await sb
      .from("whop_orders")
      .update({ confirmation_sent_at: new Date().toISOString() })
      .eq("payment_id", o.paymentId);

    // "Pedido em preparação" (prazo de 2 dias úteis) — enviado uma única vez,
    // logo após a confirmação, com a mesma trava de idempotência.
    await sendEmail(sb, "order-processing", o.email, `whop-processing-${o.paymentId}`, {
      orderNumber,
      customerName: o.customerName || undefined,
      productName: info?.name || productName,
      productImage: info?.image,
    });

  }

  return { orderNumber, emailed: ok };
}

/** Registra o código de rastreio na Whop (cria um shipment no pedido). */
export async function pushTrackingToWhop(paymentId: string, trackingCode: string) {
  const key = Deno.env.get("WHOP_API_KEY") || "";
  const accountId = Deno.env.get("WHOP_COMPANY_ID") || "biz_6wMc3BIJ8STIwd";
  if (!key) return { ok: false, reason: "sem WHOP_API_KEY" };
  try {
    const res = await fetch("https://api.whop.com/api/v1/shipments", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        account_id: accountId,
        payment_id: paymentId,
        tracking_number: trackingCode,
        tracking_code: trackingCode,
      }),
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, body: text.slice(0, 300) };
  } catch (e) {
    return { ok: false, reason: String((e as Error).message) };
  }
}

/** Saves a tracking code on an order and sends the "shipped" email once. */
export async function applyTracking(
  sb: SupabaseClient,
  order: {
    payment_id: string;
    order_number: string | null;
    email: string | null;
    customer_name: string | null;
    plan_id?: string | null;
    product_name?: string | null;
    tracking_code?: string | null;
    shipped_email_sent_at: string | null;
  },

  trackingCode: string,
) {
  const code = trackingCode.trim();
  const url = trackingUrlFor(code);

  // Já tem rastreio ou e-mail já enviado -> não faz absolutamente nada.
  if (order.tracking_code || order.shipped_email_sent_at) {
    return { payment_id: order.payment_id, emailed: false, skipped: true, reason: "já possui rastreio" };
  }

  await sb
    .from("whop_orders")
    .update({ tracking_code: code, tracking_url: url })
    .eq("payment_id", order.payment_id);

  // Lança o rastreio também dentro da Whop (shipment do pedido).
  const whop = await pushTrackingToWhop(order.payment_id, code);

  if (!order.email) {
    return { payment_id: order.payment_id, emailed: false, whop, reason: "no email" };
  }

  const info = productInfoForPlan(order.plan_id);
  const ok = await sendEmail(sb, "order-shipped", order.email, `whop-shipped-${order.payment_id}-${code}`, {
    orderNumber: order.order_number || orderNumberFor(order.payment_id),
    customerName: order.customer_name || undefined,
    trackingCode: code,
    trackingUrl: url,
    siteTrackingUrl: `https://panthari-oficial.com/tracking?nums=${encodeURIComponent(code)}`,
    productName: info?.name || order.product_name || undefined,
    productImage: info?.image,
  });


  if (ok) {
    await sb
      .from("whop_orders")
      .update({ shipped_email_sent_at: new Date().toISOString() })
      .eq("payment_id", order.payment_id);
  }

  return { payment_id: order.payment_id, emailed: ok, whop };
}
