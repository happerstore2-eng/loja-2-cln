/**
 * Public tracking API used across the app.
 * Backed by dynamic pixels configured at /admin-pixels.
 * Each event fires both client-side (fbq / ttq) and server-side (CAPI / Events API)
 * for every active pixel matching the current pathname.
 */
import { supabase } from "@/integrations/supabase/client";
import { ensureInjected, getActivePixelsForPath, loadActivePixels, type ActivePixel } from "@/lib/pixelRegistry";
import { logLiveEvent, type LiveEventName } from "@/lib/liveTrack";


// Legacy export kept for any straggler imports.
export const FB_PIXEL_ID = "";

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value.trim().toLowerCase()));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getFbp() {
  return document.cookie.match(/_fbp=([^;]+)/)?.[1];
}
function getFbc() {
  const m = document.cookie.match(/_fbc=([^;]+)/);
  if (m) return m[1];
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (fbclid) return `fb.1.${Date.now()}.${fbclid}`;
}
function getTtp() {
  return document.cookie.match(/_ttp=([^;]+)/)?.[1];
}
function genEventId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function buildUserData(platform: "facebook" | "tiktok") {
  const email = (await supabase.auth.getUser()).data.user?.email;
  const ud: Record<string, string> = {};
  if (platform === "facebook") {
    if (email) ud.em = await sha256(email);
    const fbp = getFbp();
    const fbc = getFbc();
    if (fbp) ud.fbp = fbp;
    if (fbc) ud.fbc = fbc;
  } else {
    if (email) ud.email = await sha256(email);
    const ttp = getTtp();
    if (ttp) ud.ttp = ttp;
  }
  return ud;
}

async function sendServerEvent(
  pixel: ActivePixel,
  event_name: string,
  event_id: string,
  custom_data: Record<string, unknown>,
) {
  try {
    const user_data = await buildUserData(pixel.platform);
    await supabase.functions.invoke("pixel-events", {
      body: {
        pixel_id: pixel.pixel_id,
        platform: pixel.platform,
        event_name,
        event_id,
        event_source_url: window.location.href,
        user_data,
        custom_data,
      },
    });
  } catch (e) {
    console.warn("[pixel-events] failed", e);
  }
}

async function activePixels(): Promise<ActivePixel[]> {
  await loadActivePixels();
  return getActivePixelsForPath(window.location.pathname);
}

type FbEvent = string;
type TtEvent = string;

const FB_EVENT_MAP: Record<string, FbEvent> = {
  PageView: "PageView",
  ViewContent: "ViewContent",
  AddToCart: "AddToCart",
  AddPaymentInfo: "AddPaymentInfo",
  InitiateCheckout: "InitiateCheckout",
  Purchase: "Purchase",
};
const TT_EVENT_MAP: Record<string, TtEvent> = {
  PageView: "Pageview",
  ViewContent: "ViewContent",
  AddToCart: "AddToCart",
  AddPaymentInfo: "AddPaymentInfo",
  InitiateCheckout: "InitiateCheckout",
  Purchase: "CompletePayment",
};


const LIVE_MAP: Record<string, LiveEventName> = {
  PageView: "page_view",
  ViewContent: "view_content",
  AddToCart: "add_to_cart",
  InitiateCheckout: "initiate_checkout",
  Purchase: "purchase",
};

async function fire(eventName: keyof typeof FB_EVENT_MAP, data: Record<string, unknown> = {}) {
  const live = LIVE_MAP[eventName];
  if (live) {
    void logLiveEvent(live, {
      value: Number((data as any)?.value || 0),
      currency: String((data as any)?.currency || "USD"),
      product: (data as any)?.content_name ? String((data as any).content_name) : undefined,
    });
  }
  const pixels = await activePixels();
  for (const pixel of pixels) {

    ensureInjected(pixel);
    const eventId = genEventId();
    if (pixel.platform === "facebook" && typeof window.fbq === "function") {
      window.fbq("trackSingle", pixel.pixel_id, FB_EVENT_MAP[eventName], data, { eventID: eventId });
    } else if (pixel.platform === "tiktok" && window.ttq) {
      const ttqInstance = window.ttq.instance ? window.ttq.instance(pixel.pixel_id) : window.ttq;
      if (eventName === "PageView") {
        ttqInstance.page?.();
      } else {
        ttqInstance.track?.(TT_EVENT_MAP[eventName], data, { event_id: eventId });
      }
    }
    void sendServerEvent(pixel, FB_EVENT_MAP[eventName] === TT_EVENT_MAP[eventName]
      ? FB_EVENT_MAP[eventName]
      : pixel.platform === "facebook" ? FB_EVENT_MAP[eventName] : TT_EVENT_MAP[eventName],
      eventId, data);
  }
}

export function trackPageView() {
  void fire("PageView");
}

export function trackViewContent(params: {
  value?: number;
  currency?: string;
  contentName?: string;
  contentId?: string;
}) {
  void fire("ViewContent", {
    value: params.value,
    currency: params.currency,
    content_name: params.contentName,
    content_ids: params.contentId ? [params.contentId] : undefined,
    content_type: "product",
    contents: params.contentId ? [{ id: params.contentId, quantity: 1 }] : undefined,
  });
}

export function trackAddPaymentInfo(params: {
  value: number;
  currency: string;
  contentIds?: string[];
  numItems?: number;
}) {
  void fire("AddPaymentInfo", {
    value: params.value,
    currency: params.currency,
    content_ids: params.contentIds,
    num_items: params.numItems,
    content_type: "product",
  });
}

export function trackAddToCart(params: {
  value: number;
  currency: string;
  contentName?: string;
  contentId?: string;

  quantity?: number;
}) {
  void fire("AddToCart", {
    value: params.value,
    currency: params.currency,
    content_name: params.contentName,
    content_ids: params.contentId ? [params.contentId] : undefined,
    content_type: "product",
    contents: params.contentId ? [{ id: params.contentId, quantity: params.quantity ?? 1 }] : undefined,
  });
}

export function trackInitiateCheckout(params: {
  value: number;
  currency: string;
  numItems?: number;
  contentIds?: string[];
}) {
  void fire("InitiateCheckout", {
    value: params.value,
    currency: params.currency,
    num_items: params.numItems,
    content_ids: params.contentIds,
    content_type: "product",
  });
}

export function trackPurchase(params: {
  value: number;
  currency: string;
  numItems?: number;
  contentIds?: string[];
  contentName?: string;
  orderId?: string;
}) {
  void fire("Purchase", {
    value: params.value,
    currency: params.currency,
    num_items: params.numItems,
    content_ids: params.contentIds,
    content_name: params.contentName,
    content_type: "product",
    order_id: params.orderId,
  });
}
