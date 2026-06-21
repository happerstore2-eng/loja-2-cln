/**
 * Facebook Pixel + Conversions API helper.
 * Pixel ID is public (safe in code). Access token lives in edge function.
 */
import { supabase } from "@/integrations/supabase/client";

export const FB_PIXEL_ID = "2045382523038174";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    ttq?: any;
    pintrk?: (...args: any[]) => void;
  }
}

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value.trim().toLowerCase()));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function getFbp(): string | undefined {
  const m = document.cookie.match(/_fbp=([^;]+)/);
  return m?.[1];
}
function getFbc(): string | undefined {
  const m = document.cookie.match(/_fbc=([^;]+)/);
  if (m) return m[1];
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (fbclid) return `fb.1.${Date.now()}.${fbclid}`;
  return undefined;
}

function genEventId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function sendCAPI(eventName: string, eventId: string, customData: Record<string, any> = {}) {
  try {
    const userEmail = (await supabase.auth.getUser()).data.user?.email;
    const userData: Record<string, string> = {};
    if (userEmail) userData.em = await sha256(userEmail);
    const fbp = getFbp();
    const fbc = getFbc();
    if (fbp) userData.fbp = fbp;
    if (fbc) userData.fbc = fbc;

    await supabase.functions.invoke("fb-conversions", {
      body: {
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        user_data: userData,
        custom_data: customData,
      },
    });
  } catch (e) {
    console.warn("[FB CAPI] failed", e);
  }
}

async function sendTikTokCAPI(eventName: string, eventId: string, properties: Record<string, any> = {}) {
  try {
    const userEmail = (await supabase.auth.getUser()).data.user?.email;
    const userData: Record<string, string> = {};
    if (userEmail) userData.email = await sha256(userEmail);
    const ttp = (document.cookie.match(/_ttp=([^;]+)/) || [])[1];
    if (ttp) userData.ttp = ttp;
    await supabase.functions.invoke("tiktok-events", {
      body: {
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        user_data: userData,
        properties,
      },
    });
  } catch (e) {
    console.warn("[TikTok Events] failed", e);
  }
}

async function sendPinterestCAPI(eventName: string, eventId: string, customData: Record<string, any> = {}) {
  try {
    const userEmail = (await supabase.auth.getUser()).data.user?.email;
    const userData: Record<string, string> = {};
    if (userEmail) userData.em = await sha256(userEmail);
    const fbp = getFbp();
    if (fbp) userData.fbp = fbp;
    await supabase.functions.invoke("pinterest-events", {
      body: {
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        user_data: userData,
        custom_data: customData,
      },
    });
  } catch (e) {
    console.warn("[Pinterest CAPI] failed", e);
  }
}

export function trackPageView() {
  const eventId = genEventId();
  if (typeof window.fbq === "function") {
    window.fbq("track", "PageView", {}, { eventID: eventId });
  }
  if (window.ttq && typeof window.ttq.page === "function") {
    window.ttq.page();
  }
  if (window.ttq && typeof window.ttq.track === "function") {
    window.ttq.track("Pageview", {}, { event_id: eventId });
  }
  if (typeof window.pintrk === "function") {
    window.pintrk("track", "pagevisit", { event_id: eventId });
  }
  void sendCAPI("PageView", eventId);
  void sendTikTokCAPI("Pageview", eventId);
  void sendPinterestCAPI("page_visit", eventId);
}


export function trackAddToCart(params: {
  value: number;
  currency: string;
  contentName?: string;
  contentId?: string;
  quantity?: number;
}) {
  const eventId = genEventId();
  const data = {
    value: params.value,
    currency: params.currency,
    content_name: params.contentName,
    content_ids: params.contentId ? [params.contentId] : undefined,
    content_type: "product",
    contents: params.contentId
      ? [{ id: params.contentId, quantity: params.quantity ?? 1 }]
      : undefined,
  };
  if (typeof window.fbq === "function") {
    window.fbq("track", "AddToCart", data, { eventID: eventId });
  }
  if (window.ttq && typeof window.ttq.track === "function") {
    window.ttq.track("AddToCart", {
      value: params.value,
      currency: params.currency,
      content_id: params.contentId,
      content_name: params.contentName,
      content_type: "product",
      quantity: params.quantity ?? 1,
      contents: params.contentId
        ? [{
            content_id: params.contentId,
            content_name: params.contentName,
            quantity: params.quantity ?? 1,
            price: params.value,
          }]
        : undefined,
    }, { event_id: eventId });
  }
  void sendCAPI("AddToCart", eventId, data);
  void sendTikTokCAPI("AddToCart", eventId, {
    value: params.value,
    currency: params.currency,
    contents: params.contentId
      ? [{
          content_id: params.contentId,
          content_name: params.contentName,
          quantity: params.quantity ?? 1,
          price: params.value,
        }]
      : undefined,
  });
  const pinData = {
    value: params.value.toFixed(2),
    currency: params.currency,
    order_quantity: params.quantity ?? 1,
    line_items: params.contentId
      ? [{
          product_id: params.contentId,
          product_name: params.contentName,
          product_quantity: params.quantity ?? 1,
          product_price: params.value,
        }]
      : undefined,
  };
  if (typeof window.pintrk === "function") {
    window.pintrk("track", "addtocart", { ...pinData, event_id: eventId });
  }
  void sendPinterestCAPI("add_to_cart", eventId, pinData);
}

export function trackInitiateCheckout(params: {
  value: number;
  currency: string;
  numItems?: number;
  contentIds?: string[];
}) {
  const eventId = genEventId();
  const data = {
    value: params.value,
    currency: params.currency,
    num_items: params.numItems,
    content_ids: params.contentIds,
    content_type: "product",
  };
  if (typeof window.fbq === "function") {
    window.fbq("track", "InitiateCheckout", data, { eventID: eventId });
  }
  if (window.ttq && typeof window.ttq.track === "function") {
    window.ttq.track("InitiateCheckout", {
      value: params.value,
      currency: params.currency,
      contents: (params.contentIds || []).map((id) => ({ content_id: id, quantity: 1 })),
    }, { event_id: eventId });
  }
  const pinData = {
    value: params.value.toFixed(2),
    currency: params.currency,
    order_quantity: params.numItems ?? 1,
    line_items: (params.contentIds || []).map((id) => ({ product_id: id })),
  };
  if (typeof window.pintrk === "function") {
    window.pintrk("track", "checkout", { ...pinData, event_id: eventId });
  }
  void sendCAPI("InitiateCheckout", eventId, data);
  void sendTikTokCAPI("InitiateCheckout", eventId, {
    value: params.value,
    currency: params.currency,
    contents: (params.contentIds || []).map((id) => ({ content_id: id, quantity: 1 })),
  });
  void sendPinterestCAPI("checkout", eventId, pinData);
}

export function trackPurchase(params: {
  value: number;
  currency: string;
  numItems?: number;
  contentIds?: string[];
  contentName?: string;
  orderId?: string;
}) {
  const eventId = params.orderId || genEventId();
  const data = {
    value: params.value,
    currency: params.currency,
    num_items: params.numItems,
    content_ids: params.contentIds,
    content_name: params.contentName,
    content_type: "product",
    contents: (params.contentIds || []).map((id) => ({ id, quantity: 1 })),
  };
  if (typeof window.fbq === "function") {
    window.fbq("track", "Purchase", data, { eventID: eventId });
  }
  if (window.ttq && typeof window.ttq.track === "function") {
    window.ttq.track("CompletePayment", {
      value: params.value,
      currency: params.currency,
      contents: (params.contentIds || []).map((id) => ({ content_id: id, quantity: 1 })),
    }, { event_id: eventId });
  }
  const pinData = {
    value: params.value.toFixed(2),
    currency: params.currency,
    order_quantity: params.numItems ?? 1,
    order_id: params.orderId,
    line_items: (params.contentIds || []).map((id) => ({ product_id: id })),
  };
  if (typeof window.pintrk === "function") {
    window.pintrk("track", "checkout", { ...pinData, event_id: eventId });
  }
  void sendCAPI("Purchase", eventId, data);
  void sendTikTokCAPI("CompletePayment", eventId, {
    value: params.value,
    currency: params.currency,
    contents: (params.contentIds || []).map((id) => ({ content_id: id, quantity: 1 })),
  });
  void sendPinterestCAPI("checkout", eventId, pinData);
}


