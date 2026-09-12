// Quickdrop (app.quickdropping.com) — integração de envio automático de pedidos.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";
import { PLAN_PRODUCT_INFO } from "./whop-products.ts";

const BASE = "https://app.quickdropping.com";

// Loja "Panthari" (Offline) cadastrada na Quickdrop.
export const QUICKDROP_PANTHARI_SHOP_ID = "Offlineaa25db9d-20b5-468e-a0e6-ac4066279ea4";

function gmt8Timestamp() {
  const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ` +
    `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

async function md5Upper(value: string) {
  // MD5 não existe no WebCrypto do Deno Deploy — implementação local.
  const msg = new TextEncoder().encode(value);
  const s = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
  const len = msg.length;
  const withOne = new Uint8Array((((len + 8) >> 6) + 1) * 64);
  withOne.set(msg);
  withOne[len] = 0x80;
  const view = new DataView(withOne.buffer);
  view.setUint32(withOne.length - 8, (len << 3) >>> 0, true);
  view.setUint32(withOne.length - 4, Math.floor(len / 536870912), true);

  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const rotl = (x: number, c: number) => ((x << c) | (x >>> (32 - c))) >>> 0;

  for (let off = 0; off < withOne.length; off += 64) {
    const M = new Uint32Array(16);
    for (let i = 0; i < 16; i++) M[i] = view.getUint32(off + i * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F: number, g: number;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      B = (B + rotl(F, s[i])) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const hex = (n: number) =>
    Array.from({ length: 4 }, (_, i) => ((n >>> (i * 8)) & 0xff).toString(16).padStart(2, "0")).join("");
  return (hex(a0) + hex(b0) + hex(c0) + hex(d0)).toUpperCase();
}

export type QuickdropResponse = {
  HasError: boolean;
  Message: string | null;
  ResultObject: unknown;
};

export async function quickdropCall(
  path: string,
  body: Record<string, unknown>,
): Promise<QuickdropResponse> {
  const appKey = Deno.env.get("QUICKDROP_APP_KEY") || "";
  const appSecret = Deno.env.get("QUICKDROP_APP_SECRET") || "";
  if (!appKey || !appSecret) throw new Error("Quickdrop credentials not configured");
  const timestamp = gmt8Timestamp();
  const sign = await md5Upper(appKey + timestamp + appSecret);
  const qs = new URLSearchParams({ appKey, timestamp, sign }).toString();
  const res = await fetch(`${BASE}${path}?${qs}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  try {
    return JSON.parse(text) as QuickdropResponse;
  } catch {
    return { HasError: true, Message: `HTTP ${res.status}: ${text.slice(0, 200)}`, ResultObject: null };
  }
}

type Address = {
  name?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
};

/** Envia (uma única vez) um pedido Whop pago para a Quickdrop. */
export async function forwardOrderToQuickdrop(
  sb: SupabaseClient,
  paymentId: string,
  opts: { force?: boolean } = {},
) {
  const { data: order } = await sb
    .from("whop_orders")
    .select("*")
    .eq("payment_id", paymentId)
    .maybeSingle();

  if (!order) return { ok: false, reason: "order not found" };
  if (order.quickdrop_order_no && !opts.force) {
    return { ok: true, skipped: true, orderNo: order.quickdrop_order_no };
  }

  const fail = async (reason: string) => {
    await sb.from("whop_orders").update({ quickdrop_error: reason }).eq("payment_id", paymentId);
    return { ok: false, reason };
  };

  const addr = (order.shipping_address || {}) as Address;
  if (!addr.line1 || !addr.country) return await fail("endereço de entrega ausente");

  const { data: map } = await sb
    .from("quickdrop_products")
    .select("*")
    .eq("plan_id", order.plan_id || "")
    .maybeSingle();
  if (!map || !map.sku) return await fail("produto não mapeado na Quickdrop");

  const shopId = QUICKDROP_PANTHARI_SHOP_ID;
  if (!shopId) return await fail("loja Quickdrop não configurada");

  const orderNo = order.order_number || paymentId;
  const paidAt = order.paid_at ? new Date(order.paid_at) : new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  const orderTime = `${paidAt.getUTCFullYear()}-${p(paidAt.getUTCMonth() + 1)}-${p(paidAt.getUTCDate())} ` +
    `${p(paidAt.getUTCHours())}:${p(paidAt.getUTCMinutes())}:${p(paidAt.getUTCSeconds())}`;

  const qty = Math.max(1, Number(order.quantity || 1));

  const imageUrl = String(map.image_url || "") ||
    (PLAN_PRODUCT_INFO[String(order.plan_id || "")]?.image || "");

  const payload = {
    ShopId: shopId,
    ShopName: "Panthari",
    StoreName: "Panthari",
    Shop: "Panthari",
    Store: "Panthari",
    ShopTitle: "Panthari",
    Platform: "Panthari",
    OrderNo: orderNo,
    Name: `Panthari #${orderNo}`,
    OrderTime: orderTime,
    Currency: String(order.currency || "USD"),
    Remarks: `SKU: ${map.sku}`,
    Note: `SKU: ${map.sku}`,
    Address: {
      Contact: addr.name || order.customer_name || "",
      Country: addr.country,
      Province: addr.state || "",
      City: addr.city || "",
      Zipcode: addr.postal_code || "",
      Address1: addr.line1,
      Address2: addr.line2 || "",
      MobilePhone: "",
      Email: order.email || "",
    },
    Details: [{
      Sku: map.sku,
      SkuId: map.sku,
      SkuNo: map.sku,
      SkuCode: map.sku,
      SellerSku: map.sku,
      MerchantSku: map.sku,
      OuterSku: map.sku,
      ProductSku: map.sku,
      VariantSku: map.sku,
      Barcode: map.sku,
      Num: qty,
      Quantity: qty,
      Name: `${map.product_name || order.product_name || ""} (SKU: ${map.sku})`,
      Title: `${map.product_name || order.product_name || ""} (SKU: ${map.sku})`,
      Remarks: `SKU: ${map.sku}`,
      ProductId: map.supplier_product_id || map.sku,
      VariantId: map.supplier_variant_id || map.sku,
      RelationId: `${orderNo}-1`,
      ProductViewUrl: map.view_url || "https://panthari-oficial.com",
      ImageUrl: imageUrl,
      Image: imageUrl,
      ImgUrl: imageUrl,
      PicUrl: imageUrl,
      ProductImage: imageUrl,
      ProductImageUrl: imageUrl,
      SkuImage: imageUrl,
      QuotedPrice: Number(map.quoted_price || 0),
      Price: Number(map.quoted_price || 0),
    }],

  };

  let result: QuickdropResponse;
  try {
    result = await quickdropCall("/customopen/createorder", payload);
  } catch (e) {
    return await fail((e as Error).message);
  }

  if (result.HasError) {
    const msg = String(result.Message || "erro desconhecido");
    if (/already exists/i.test(msg)) {
      await sb
        .from("whop_orders")
        .update({ quickdrop_order_no: orderNo, quickdrop_sent_at: new Date().toISOString(), quickdrop_error: null })
        .eq("payment_id", paymentId);
      return { ok: true, orderNo, duplicated: true };
    }
    return await fail(msg);
  }

  const created = (result.ResultObject as { OrderNo?: string } | null)?.OrderNo || orderNo;
  await sb
    .from("whop_orders")
    .update({
      quickdrop_order_no: created,
      quickdrop_sent_at: new Date().toISOString(),
      quickdrop_error: null,
    })
    .eq("payment_id", paymentId);

  return { ok: true, orderNo: created };
}
