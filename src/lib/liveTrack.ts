// Live View tracking — logs anonymous visitor activity for the admin globe.
// Location is derived offline from the browser timezone (no external API, no IP storage).
import { supabase } from "@/integrations/supabase/client";

type Geo = { country: string; city: string; lat: number; lng: number };

const TZ_GEO: Record<string, Geo> = {
  "America/New_York": { country: "USA", city: "New York", lat: 40.71, lng: -74.01 },
  "America/Detroit": { country: "USA", city: "Detroit", lat: 42.33, lng: -83.05 },
  "America/Chicago": { country: "USA", city: "Chicago", lat: 41.88, lng: -87.63 },
  "America/Denver": { country: "USA", city: "Denver", lat: 39.74, lng: -104.99 },
  "America/Phoenix": { country: "USA", city: "Phoenix", lat: 33.45, lng: -112.07 },
  "America/Los_Angeles": { country: "USA", city: "Los Angeles", lat: 34.05, lng: -118.24 },
  "America/Anchorage": { country: "USA", city: "Anchorage", lat: 61.22, lng: -149.9 },
  "Pacific/Honolulu": { country: "USA", city: "Honolulu", lat: 21.31, lng: -157.86 },
  "America/Toronto": { country: "Canada", city: "Toronto", lat: 43.65, lng: -79.38 },
  "America/Vancouver": { country: "Canada", city: "Vancouver", lat: 49.28, lng: -123.12 },
  "America/Edmonton": { country: "Canada", city: "Edmonton", lat: 53.55, lng: -113.49 },
  "America/Winnipeg": { country: "Canada", city: "Winnipeg", lat: 49.9, lng: -97.14 },
  "America/Halifax": { country: "Canada", city: "Halifax", lat: 44.65, lng: -63.58 },
  "America/Mexico_City": { country: "Mexico", city: "Mexico City", lat: 19.43, lng: -99.13 },
  "America/Sao_Paulo": { country: "Brazil", city: "São Paulo", lat: -23.55, lng: -46.63 },
  "America/Fortaleza": { country: "Brazil", city: "Fortaleza", lat: -3.73, lng: -38.53 },
  "America/Recife": { country: "Brazil", city: "Recife", lat: -8.05, lng: -34.9 },
  "America/Bahia": { country: "Brazil", city: "Salvador", lat: -12.97, lng: -38.5 },
  "America/Manaus": { country: "Brazil", city: "Manaus", lat: -3.12, lng: -60.02 },
  "America/Bogota": { country: "Colombia", city: "Bogotá", lat: 4.71, lng: -74.07 },
  "America/Lima": { country: "Peru", city: "Lima", lat: -12.05, lng: -77.04 },
  "America/Santiago": { country: "Chile", city: "Santiago", lat: -33.45, lng: -70.67 },
  "America/Argentina/Buenos_Aires": { country: "Argentina", city: "Buenos Aires", lat: -34.6, lng: -58.38 },
  "America/Montevideo": { country: "Uruguay", city: "Montevideo", lat: -34.9, lng: -56.16 },
  "America/Panama": { country: "Panama", city: "Panama City", lat: 8.98, lng: -79.52 },
  "America/Santo_Domingo": { country: "Dominican Rep.", city: "Santo Domingo", lat: 18.49, lng: -69.93 },
  "America/Puerto_Rico": { country: "Puerto Rico", city: "San Juan", lat: 18.47, lng: -66.11 },
  "Europe/London": { country: "United Kingdom", city: "London", lat: 51.51, lng: -0.13 },
  "Europe/Dublin": { country: "Ireland", city: "Dublin", lat: 53.35, lng: -6.26 },
  "Europe/Lisbon": { country: "Portugal", city: "Lisbon", lat: 38.72, lng: -9.14 },
  "Europe/Madrid": { country: "Spain", city: "Madrid", lat: 40.42, lng: -3.7 },
  "Europe/Paris": { country: "France", city: "Paris", lat: 48.86, lng: 2.35 },
  "Europe/Berlin": { country: "Germany", city: "Berlin", lat: 52.52, lng: 13.4 },
  "Europe/Zurich": { country: "Switzerland", city: "Zurich", lat: 47.37, lng: 8.54 },
  "Europe/Vienna": { country: "Austria", city: "Vienna", lat: 48.21, lng: 16.37 },
  "Europe/Rome": { country: "Italy", city: "Rome", lat: 41.9, lng: 12.5 },
  "Europe/Amsterdam": { country: "Netherlands", city: "Amsterdam", lat: 52.37, lng: 4.9 },
  "Europe/Brussels": { country: "Belgium", city: "Brussels", lat: 50.85, lng: 4.35 },
  "Europe/Stockholm": { country: "Sweden", city: "Stockholm", lat: 59.33, lng: 18.07 },
  "Europe/Oslo": { country: "Norway", city: "Oslo", lat: 59.91, lng: 10.75 },
  "Europe/Copenhagen": { country: "Denmark", city: "Copenhagen", lat: 55.68, lng: 12.57 },
  "Europe/Helsinki": { country: "Finland", city: "Helsinki", lat: 60.17, lng: 24.94 },
  "Europe/Warsaw": { country: "Poland", city: "Warsaw", lat: 52.23, lng: 21.01 },
  "Europe/Prague": { country: "Czechia", city: "Prague", lat: 50.08, lng: 14.44 },
  "Europe/Budapest": { country: "Hungary", city: "Budapest", lat: 47.5, lng: 19.04 },
  "Europe/Athens": { country: "Greece", city: "Athens", lat: 37.98, lng: 23.73 },
  "Europe/Bucharest": { country: "Romania", city: "Bucharest", lat: 44.43, lng: 26.1 },
  "Europe/Istanbul": { country: "Türkiye", city: "Istanbul", lat: 41.01, lng: 28.98 },
  "Europe/Moscow": { country: "Russia", city: "Moscow", lat: 55.76, lng: 37.62 },
  "Asia/Dubai": { country: "UAE", city: "Dubai", lat: 25.2, lng: 55.27 },
  "Asia/Riyadh": { country: "Saudi Arabia", city: "Riyadh", lat: 24.71, lng: 46.68 },
  "Asia/Jerusalem": { country: "Israel", city: "Tel Aviv", lat: 32.09, lng: 34.78 },
  "Asia/Karachi": { country: "Pakistan", city: "Karachi", lat: 24.86, lng: 67.01 },
  "Asia/Kolkata": { country: "India", city: "Mumbai", lat: 19.08, lng: 72.88 },
  "Asia/Dhaka": { country: "Bangladesh", city: "Dhaka", lat: 23.81, lng: 90.41 },
  "Asia/Bangkok": { country: "Thailand", city: "Bangkok", lat: 13.76, lng: 100.5 },
  "Asia/Jakarta": { country: "Indonesia", city: "Jakarta", lat: -6.21, lng: 106.85 },
  "Asia/Singapore": { country: "Singapore", city: "Singapore", lat: 1.35, lng: 103.82 },
  "Asia/Kuala_Lumpur": { country: "Malaysia", city: "Kuala Lumpur", lat: 3.14, lng: 101.69 },
  "Asia/Manila": { country: "Philippines", city: "Manila", lat: 14.6, lng: 120.98 },
  "Asia/Hong_Kong": { country: "Hong Kong", city: "Hong Kong", lat: 22.32, lng: 114.17 },
  "Asia/Shanghai": { country: "China", city: "Shanghai", lat: 31.23, lng: 121.47 },
  "Asia/Taipei": { country: "Taiwan", city: "Taipei", lat: 25.03, lng: 121.57 },
  "Asia/Seoul": { country: "South Korea", city: "Seoul", lat: 37.57, lng: 126.98 },
  "Asia/Tokyo": { country: "Japan", city: "Tokyo", lat: 35.68, lng: 139.69 },
  "Australia/Sydney": { country: "Australia", city: "Sydney", lat: -33.87, lng: 151.21 },
  "Australia/Melbourne": { country: "Australia", city: "Melbourne", lat: -37.81, lng: 144.96 },
  "Australia/Brisbane": { country: "Australia", city: "Brisbane", lat: -27.47, lng: 153.03 },
  "Australia/Perth": { country: "Australia", city: "Perth", lat: -31.95, lng: 115.86 },
  "Pacific/Auckland": { country: "New Zealand", city: "Auckland", lat: -36.85, lng: 174.76 },
  "Africa/Johannesburg": { country: "South Africa", city: "Johannesburg", lat: -26.2, lng: 28.05 },
  "Africa/Lagos": { country: "Nigeria", city: "Lagos", lat: 6.52, lng: 3.38 },
  "Africa/Cairo": { country: "Egypt", city: "Cairo", lat: 30.04, lng: 31.24 },
  "Africa/Casablanca": { country: "Morocco", city: "Casablanca", lat: 33.57, lng: -7.59 },
};

const FALLBACK: Geo = { country: "Unknown", city: "Unknown", lat: 0, lng: 0 };

function resolveGeo(): Geo {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (TZ_GEO[tz]) return TZ_GEO[tz];
    // Fallback: any zone in the same region prefix
    const region = tz.split("/")[0];
    const match = Object.entries(TZ_GEO).find(([k]) => k.startsWith(region + "/"));
    if (match) return match[1];
  } catch {
    /* ignore */
  }
  return FALLBACK;
}

const SESSION_KEY = "live-session-id";

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return "anon" + Date.now().toString(36);
  }
}

export type LiveEventName =
  | "page_view"
  | "view_content"
  | "add_to_cart"
  | "initiate_checkout"
  | "purchase";

export async function logLiveEvent(
  event: LiveEventName,
  opts: { value?: number; currency?: string; product?: string } = {},
) {
  if (typeof window === "undefined") return;
  // Never track admin screens
  if (window.location.pathname.startsWith("/admin")) return;
  const geo = resolveGeo();
  try {
    await supabase.from("live_events").insert({
      session_id: sessionId(),
      event,
      path: window.location.pathname.slice(0, 300),
      product: (opts.product || "").slice(0, 200) || null,
      value: Math.max(0, Math.min(100000, Number(opts.value || 0))),
      currency: (opts.currency || "USD").slice(0, 8),
      country: geo.country,
      city: geo.city,
      lat: geo.lat,
      lng: geo.lng,
    });
  } catch {
    /* tracking must never break the store */
  }
}
