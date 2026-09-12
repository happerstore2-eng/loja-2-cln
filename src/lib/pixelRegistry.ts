/**
 * Loads active pixels from the backend and decides which ones apply to a given pathname.
 * Pixels are injected lazily — first time a pixel is needed, we add fbq / ttq init.
 */
import { supabase } from "@/integrations/supabase/client";
import { pathMatchesPattern } from "@/lib/routeMeta";

export type ActivePixel = {
  id: string;
  platform: "facebook" | "tiktok";
  pixel_id: string;
  pages: string[];
};

let cache: ActivePixel[] | null = null;
let loadingPromise: Promise<ActivePixel[]> | null = null;
const injected = new Set<string>(); // `${platform}:${pixel_id}`

const SESSION_KEY = "active-pixels-v1";
const SESSION_TTL_MS = 10 * 60_000;

function readSessionCache(): ActivePixel[] | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; list: ActivePixel[] };
    if (!parsed?.at || Date.now() - parsed.at > SESSION_TTL_MS) return null;
    return Array.isArray(parsed.list) ? parsed.list : null;
  } catch {
    return null;
  }
}

export async function loadActivePixels(force = false): Promise<ActivePixel[]> {
  if (!force && cache) return cache;
  if (!force) {
    const stored = readSessionCache();
    if (stored) {
      cache = stored;
      return cache;
    }
  }
  if (!force && loadingPromise) return loadingPromise;
  loadingPromise = (async () => {
    const { data, error } = await supabase.rpc("list_active_pixels");
    if (error) {
      console.warn("[pixelRegistry] failed to load", error);
      return [];
    }
    cache = (data || []) as ActivePixel[];
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ at: Date.now(), list: cache }));
    } catch {
      /* storage unavailable — memory cache still applies */
    }
    return cache;
  })();
  const res = await loadingPromise;
  loadingPromise = null;
  return res;
}

export function getActivePixelsForPath(pathname: string): ActivePixel[] {
  if (!cache) return [];
  return cache.filter((p) => p.pages.some((pat) => pat === "*" || pathMatchesPattern(pathname, pat)));
}

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    ttq?: any;
  }
}

function injectFacebook(pixelId: string) {
  const key = `facebook:${pixelId}`;
  if (injected.has(key)) return;
  injected.add(key);
  if (typeof window === "undefined") return;
  // Standard Meta Pixel snippet
  if (!window.fbq) {
    /* eslint-disable */
    (function (f: any, b, e, v, n?: any, t?: any, s?: any) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
  }
  window.fbq!("init", pixelId);
}

function injectTikTok(pixelId: string) {
  const key = `tiktok:${pixelId}`;
  if (injected.has(key)) return;
  injected.add(key);
  if (typeof window === "undefined") return;
  if (!window.ttq) {
    /* eslint-disable */
    (function (w: any, d, t) {
      w.TiktokAnalyticsObject = t;
      const ttq = (w[t] = w[t] || []);
      ttq.methods = [
        "page", "track", "identify", "instances", "debug", "on", "off", "once",
        "ready", "alias", "group", "enableCookie", "disableCookie",
      ];
      ttq.setAndDefer = function (e: any, n: any) {
        e[n] = function () {
          e.push([n].concat(Array.prototype.slice.call(arguments, 0)));
        };
      };
      for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (e: any) {
        const n = ttq._i[e] || [];
        for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(n, ttq.methods[i]);
        return n;
      };
      ttq.load = function (e: any, n?: any) {
        const i = "https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i = ttq._i || {};
        ttq._i[e] = [];
        ttq._i[e]._u = i;
        ttq._t = ttq._t || {};
        ttq._t[e] = +new Date();
        ttq._o = ttq._o || {};
        ttq._o[e] = n || {};
        const o = d.createElement("script");
        o.type = "text/javascript";
        o.async = !0;
        o.src = i + "?sdkid=" + e + "&lib=" + t;
        const a = d.getElementsByTagName("script")[0];
        a.parentNode!.insertBefore(o, a);
      };
    })(window, document, "ttq");
    /* eslint-enable */
  }
  window.ttq.load(pixelId);
}

export function ensureInjected(pixel: ActivePixel) {
  if (pixel.platform === "facebook") injectFacebook(pixel.pixel_id);
  else if (pixel.platform === "tiktok") injectTikTok(pixel.pixel_id);
}

export function clearCache() {
  cache = null;
}
