import { supabase } from '@/integrations/supabase/client';
import { checkoutCurrencyForCountry } from './checkoutMarkets';
import { useLocaleStore } from '@/stores/localeStore';
import { GLIDER_CHECKOUT_PRODUCTS } from './gravityGliderOffers';
import { CHANEL_CHECKOUT_UPSELLS } from './chanelCheckoutUpsells';
import { FLYBALL_OFFER } from './flyballOffer';
import { CHANEL_JAPAN_OFFER } from './chanelJapanOffer';
import { CHANEL_STUDIO_UK_OFFER } from './chanelStudioUkOffer';
import { EILIK_COLORS, EILIK_OFFER } from './eilikOffer';
import { NINJA_COOKER_OFFER } from './ninjaCookerOffer';
import { RODENT_REPELLENT_OFFER } from './rodentRepellentOffer';
import { BACK_BRACE_OFFER, BACK_BRACE_SIZES } from './backBraceOffer';
import { BALCONY_LIGHTS_CHECKOUT_KEYS } from './balconyLightsOffer';
import { CLOUDMAX_CHECKOUT_KEYS } from './cloudMaxOffer';
import { KIDS_LASER_TAG_OFFER } from './kidsLaserTagOffer';
import { BLUE_HALO_BIRD_WATCH_OFFER } from './blueHaloBirdWatchOffer';
import { PROJECTOR_CHECKOUT_PRODUCTS } from './familyGameProjectorOffer';
import { BEE_CHECKOUT_PRODUCTS } from './toddlerBeeFloorProjectorOffer';

/**
 * Country + currency the checkout must open with.
 *
 * The buyer's detected country is forced into the Shopify checkout (pre-selected
 * shipping country) and the currency is the one Shopify will actually charge in
 * that market — so the price on the page always equals the checkout total.
 */
export function resolveCheckoutLocale(
  country?: string | null,
  currency?: string | null,
): { country: string; currency: string } {
  let cc = (country || '').toUpperCase();
  if (!cc || cc === 'US') {
    try {
      const detected = useLocaleStore.getState().country;
      if (detected) cc = detected.toUpperCase();
    } catch { /* store not ready — keep fallback */ }
  }
  if (!/^[A-Z]{2}$/.test(cc)) cc = 'US';
  const market = checkoutCurrencyForCountry(cc);
  // A caller-passed "USD" is just the legacy default — the market currency wins.
  const cur = currency && currency !== 'USD' ? currency : market;
  return { country: cc, currency: cur };
}

// Known luxury product keys — arbitrary strings (e.g. handles from admin_products)
// are also accepted at runtime; buildLuxuryCheckoutUrl falls back to FALLBACK.
export type LuxuryProductKey = string;


/** Variant of the free gift unlocked when the customer buys 2+ bags. */
export const GIFT_KEY = 'gift-exclusive';

/** Preserve the existing blue key; every other color has its own configured ID. */
export const JBL_COLOR_PRODUCT_KEYS = {
  blue: 'jbl-boombox-4',
  black: 'jbl-boombox-4-black',
  white: 'jbl-boombox-4-white',
} as const;

export const WATCH_D2_COLOR_PRODUCT_KEYS = {
  black: 'watch-d2-black',
  white: 'watch-d2-white',
} as const;

export const LUXURY_PRODUCT_KEYS: { key: LuxuryProductKey; label: string }[] = [
  { key: BLUE_HALO_BIRD_WATCH_OFFER.key, label: `${BLUE_HALO_BIRD_WATCH_OFFER.title} ($${BLUE_HALO_BIRD_WATCH_OFFER.price})` },
  ...PROJECTOR_CHECKOUT_PRODUCTS.map(({ key, label }) => ({ key, label })),
  ...BEE_CHECKOUT_PRODUCTS.map(({ key, label }) => ({ key, label })),
  { key: KIDS_LASER_TAG_OFFER.key, label: 'Kids Laser Tag Blaster Set' },
  { key: CHANEL_STUDIO_UK_OFFER.key, label: `CHANEL 25 Mini · FARFETCH UK + Earrings (£${CHANEL_STUDIO_UK_OFFER.price})` },
  { key: CHANEL_JAPAN_OFFER.key, label: `CHANEL 25 Mini · Japão (日本語 · ¥${CHANEL_JAPAN_OFFER.price.toLocaleString('ja-JP')})` },
  ...EILIK_COLORS.map(({ key, name }) => ({ key, label: `${name} + Free Flyball · US$${EILIK_OFFER.price}` })),
  { key: NINJA_COOKER_OFFER.key, label: `Ninja PossibleCooker + Free 5-Piece Knife Set · US$${NINJA_COOKER_OFFER.price}` },
  { key: RODENT_REPELLENT_OFFER.key, label: `Rodent Repellent · Buy 1 Get 2 Free (3 boxes) · US$${RODENT_REPELLENT_OFFER.price}` },
  ...BACK_BRACE_SIZES.map(({ key, label }) => ({ key, label: `True Joint Back Brace · ${label} · US$${BACK_BRACE_OFFER.price} (was US$${BACK_BRACE_OFFER.compareAt})` })),
  ...BALCONY_LIGHTS_CHECKOUT_KEYS.map(({ key, size, unitPrice }) => ({ key, label: `Balcony Lights · ${size.label} · US$${unitPrice}` })),
  ...CLOUDMAX_CHECKOUT_KEYS,
  { key: FLYBALL_OFFER.key, label: `Flyball · 3-ball Christmas pack ($${FLYBALL_OFFER.price})` },
  ...CHANEL_CHECKOUT_UPSELLS.map(({ key, title, price }) => ({ key, label: `${title} ($${price})` })),
  ...GLIDER_CHECKOUT_PRODUCTS.map(({ key, label, price }) => ({ key, label: `${label} ($${price.toFixed(2)})` })),
  { key: 'lv-neverfull-gm', label: 'LV Neverfull GM' },
  { key: 'lv-neverfull-noir', label: 'LV Neverfull MM Noir' },
  { key: 'lv-boulogne', label: 'LV Monogram Boulogne' },
  { key: 'chanel-25-mini', label: 'Chanel 25 Mini · Black' },
  { key: 'chanel-25-mini-kit', label: 'Chanel 25 Mini · Black + Earrings (Kit)' },
  { key: 'chanel-25-mini-g', label: 'Chanel 25 Mini · Black + Gift (Earrings) 🎁' },
  { key: 'chanel-25-mini-de', label: 'Chanel 25 Mini · DE (Alemão · €349)' },
  { key: 'chanel-25-mini-uk', label: 'Chanel 25 Mini · UK (Inglês · €349)' },
  { key: 'chanel-25-mini-uk-gbp', label: 'Chanel 25 Mini · UK (Inglês · £190 GBP)' },
  { key: 'chanel-25-mini-white', label: 'Chanel 25 Mini · White' },
  { key: 'chanel-25-mini-white-kit', label: 'Chanel 25 Mini · White + Earrings (Kit)' },
  { key: 'chanel-25-mini-silver', label: 'Chanel 25 Mini · Silver' },
  { key: 'chanel-25-mini-silver-kit', label: 'Chanel 25 Mini · Silver + Earrings (Kit)' },
  { key: 'chanel-25-mini-burgundy', label: 'Chanel 25 Mini · Burgundy' },
  { key: 'chanel-25-mini-burgundy-kit', label: 'Chanel 25 Mini · Burgundy + Earrings (Kit)' },
  { key: 'coach-tabby-20', label: 'Coach Tabby 20' },
  { key: 'coach-tabby-26-brown', label: 'Coach Tabby 26 + Cherry Keychain Gift' },
  { key: 'ysl-heels-bag', label: 'YSL Heels + Luxury Handbag' },
  { key: 'ysl-heels', label: 'YSL Heels (shoes only)' },
  { key: 'dyson-ai-toothbrush', label: 'Dyson CameraJet ($149)' },
  { key: 'cellulift-pro', label: 'CelluLift Pro ($89)' },
  { key: 'cellulift-pro-jp', label: 'CelluLift Pro · Japão (日本語 · ¥12,500)' },
  { key: 'chanel-gucci-earrings-kit', label: 'Chanel + Gucci Earrings Kit ($99)' },
  { key: 'jbl-boombox-4', label: 'JBL Boombox 4 · Blue ($189)' },
  { key: JBL_COLOR_PRODUCT_KEYS.black, label: 'JBL Boombox 4 · Black ($189)' },
  { key: JBL_COLOR_PRODUCT_KEYS.white, label: 'JBL Boombox 4 · White ($189)' },
  { key: WATCH_D2_COLOR_PRODUCT_KEYS.black, label: 'Watch D2 · Black ($99)' },
  { key: WATCH_D2_COLOR_PRODUCT_KEYS.white, label: 'Watch D2 · White ($99)' },
  { key: 'watch-d2-black-duo', label: 'Watch D2 · 2 Black + Oximeter + Glucose Meter ($169)' },
  { key: 'watch-d2-white-duo', label: 'Watch D2 · 2 White + Oximeter + Glucose Meter ($169)' },
  { key: 'dyson-airwrap-coanda2x', label: 'Dyson Airwrap Co-anda2x · Amber Silk (£129 UK)' },
  { key: GIFT_KEY, label: '🎁 Exclusive Free Gift (2+ bags)' },
];


type ActiveConfig = {
  id: string;
  name: string;
  domain: string;
  variants: Record<string, string>;
};

// Fallback = current hardcoded checkout so pages keep working if no config saved yet.
const FALLBACK: ActiveConfig = {
  id: 'fallback',
  name: 'Fallback',
  domain: 'pantharioficialus.com',
  variants: {
    [BLUE_HALO_BIRD_WATCH_OFFER.key]: BLUE_HALO_BIRD_WATCH_OFFER.variantId,
    'kids-laser-tag-blaster-set': '55030919758008',
    'lv-neverfull-gm': '59638507339857',
    'lv-neverfull-noir': '59638507339857',
    'lv-boulogne': '59638507339857',
    'chanel-25-mini': '59638507339857',
    'chanel-25-mini-kit': '59842074083409',
    'chanel-25-mini-g': '60106693673041',
    'chanel-25-mini-de': '59638507339857',
    'chanel-25-mini-uk': '59638507339857',
    'chanel-25-mini-uk-gbp': '59638507339857',
    'chanel-25-mini-white': '59638507339857',
    'chanel-25-mini-white-kit': '59638507339857',
    'chanel-25-mini-silver': '59638507339857',
    'chanel-25-mini-silver-kit': '59638507339857',
    'chanel-25-mini-burgundy': '59638507339857',
    'chanel-25-mini-burgundy-kit': '59638507339857',
    'coach-tabby-20': '59638507339857',
    'ysl-heels-bag': '59638507339857',
    'ysl-heels': '59638507339857',
    'dyson-ai-toothbrush': '59638507339857',
  },
};

let cache: { config: ActiveConfig; at: number } | null = null;
let inflight: Promise<ActiveConfig> | null = null;
const TTL_MS = 60_000;

export async function getActiveLuxuryConfig(): Promise<ActiveConfig> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.config;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const { data, error } = await supabase.rpc('get_active_checkout_config');
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      const cfg: ActiveConfig = row
        ? {
            id: row.id,
            name: row.name,
            domain: row.domain,
            variants: (row.variants as Record<string, string>) || {},
          }
        : FALLBACK;
      cache = { config: cfg, at: Date.now() };
      return cfg;
    } catch (e) {
      console.warn('[luxuryCheckout] falling back:', e);
      cache = { config: FALLBACK, at: Date.now() };
      return FALLBACK;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function invalidateLuxuryCheckoutCache() {
  cache = null;
}

/** How often a product cycles between its registered sub-variant ids. */
export const VARIANT_ROTATION_MS = 15 * 60 * 1000;

/** Splits a stored value ("id1,id2,id3") into the list of sub-variant ids. */
export function splitVariantIds(raw?: string | null): string[] {
  return String(raw ?? '')
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * A product can have several variant ids registered. They rotate deterministically
 * every 15 minutes so every visitor in the same window gets the same id.
 */
export function rotateVariantId(raw?: string | null): string | undefined {
  const ids = splitVariantIds(raw);
  if (!ids.length) return undefined;
  if (ids.length === 1) return ids[0];
  const slot = Math.floor(Date.now() / VARIANT_ROTATION_MS) % ids.length;
  return ids[slot];
}

export function configuredVariantId(
  cfg: Pick<ActiveConfig, 'id' | 'variants'>,
  productKey: LuxuryProductKey,
): string | undefined {
  if (cfg.id === FALLBACK.id) return undefined;
  const legacyKey = productKey.startsWith('admin:') ? productKey.slice('admin:'.length) : productKey;
  const adminKey = productKey.startsWith('admin:') ? productKey : `admin:${productKey}`;
  const baseKey = legacyKey.replace(/-kit$/, '');
  return rotateVariantId(
    cfg.variants[productKey] ||
    cfg.variants[legacyKey] ||
    cfg.variants[adminKey] ||
    cfg.variants[baseKey] ||
    cfg.variants[`admin:${baseKey}`],
  );
}

/**
 * Finds a checkout store that actually has a variant id for `key`.
 * Prefers the active store; falls back to any other configured store
 * (used when e.g. only one store has every YSL shoe size registered).
 */
export async function getConfigForVariant(key: string): Promise<ActiveConfig | null> {
  try {
    const { data, error } = await supabase.rpc('get_checkout_config_for_variant', { _key: key });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      domain: row.domain,
      variants: (row.variants as Record<string, string>) || {},
    };
  } catch (e) {
    console.warn('[luxuryCheckout] variant lookup failed:', e);
    return null;
  }
}

export async function buildLuxuryCheckoutUrl(
  productKey: LuxuryProductKey,
  qty: number,
  currency?: string,
  country?: string,
  variantKey?: string, // e.g. size suffix "US7" — resolves cfg.variants[`${productKey}:${variantKey}`]
  /** Extra product keys appended to the same checkout (e.g. the exclusive gift). */
  extraKeys?: string[],
): Promise<string> {
  let cfg = await getActiveLuxuryConfig();
  const legacyKey = productKey.startsWith('admin:') ? productKey.slice('admin:'.length) : productKey;
  const adminKey = productKey.startsWith('admin:') ? productKey : `admin:${productKey}`;
  // Kit variants ship as the same product + free gift: if the active store
  // doesn't register the "-kit" id, use the base product id from that store.
  const baseKey = legacyKey.replace(/-kit$/, '');
  const suffixed = variantKey ? `${productKey}:${variantKey}` : null;
  const suffixedLegacy = variantKey ? `${legacyKey}:${variantKey}` : null;
  const suffixedAdmin = variantKey ? `${adminKey}:${variantKey}` : null;
  const pick = (c: ActiveConfig) =>
    (suffixed && c.variants[suffixed]) ||
    (suffixedLegacy && c.variants[suffixedLegacy]) ||
    (suffixedAdmin && c.variants[suffixedAdmin]) ||
    c.variants[productKey] ||
    c.variants[legacyKey] ||
    c.variants[adminKey] ||
    c.variants[baseKey] ||
    c.variants[`admin:${baseKey}`];

  let variantId = rotateVariantId(pick(cfg));

  // The active store may not carry this exact size/product — use one that does.
  if (!variantId) {
    for (const k of [suffixed, suffixedLegacy, suffixedAdmin, productKey, legacyKey, adminKey].filter(Boolean) as string[]) {
      const alt = await getConfigForVariant(k);
      if (alt) {
        cfg = alt;
        variantId = rotateVariantId(pick(alt));
        break;
      }
    }
  }

  variantId = variantId || FALLBACK.variants[productKey] || FALLBACK.variants[legacyKey];
  const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const loc = resolveCheckoutLocale(country, currency);
  const params = new URLSearchParams();
  params.set('checkout', '');
  params.set('currency', loc.currency);
  params.set('country', loc.country);
  params.set('checkout[shipping_address][country_code]', loc.country);
  const qs = params.toString().replace(/^checkout=&?/, 'checkout&').replace(/&$/, '');

  const lines = [`${variantId}:${qty}`];
  for (const extra of extraKeys ?? []) {
    const id = rotateVariantId(cfg.variants[extra] || (await getConfigForVariant(extra))?.variants?.[extra]);
    if (id) lines.push(`${id}:1`);
  }

  return `https://${domain}/cart/${lines.join(',')}?${qs}`;

}

/**
 * Builds a checkout only when the active configuration contains a real variant
 * id for this product. Unlike the legacy builder, this never uses fallback ids.
 */
export async function buildConfiguredLuxuryCheckoutUrl(
  productKey: LuxuryProductKey,
  qty: number,
  currency?: string,
  country?: string,
): Promise<string | null> {
  const cfg = await getActiveLuxuryConfig();
  const variantId = configuredVariantId(cfg, productKey);
  if (!variantId) return null;

  const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!domain) return null;
  const loc = resolveCheckoutLocale(country, currency);
  const params = new URLSearchParams();
  params.set('checkout', '');
  params.set('currency', loc.currency);
  params.set('country', loc.country);
  params.set('checkout[shipping_address][country_code]', loc.country);
  const qs = params.toString().replace(/^checkout=&?/, 'checkout&').replace(/&$/, '');
  return `https://${domain}/cart/${variantId}:${Math.max(1, qty)}?${qs}`;
}


/**
 * Checkout with several bags that may have different colors/variants.
 * Each item is one cart line: { key, qty }.
 */
export async function buildLuxuryMultiCheckoutUrl(
  items: { key: LuxuryProductKey; qty: number }[],
  currency?: string,
  country?: string,
  extraKeys?: string[],
): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const resolve = async (key: string): Promise<string | undefined> => {
    const legacy = key.startsWith('admin:') ? key.slice('admin:'.length) : key;
    const admin = key.startsWith('admin:') ? key : `admin:${key}`;
    const base = legacy.replace(/-kit$/, '');
    return rotateVariantId(
      cfg.variants[key] ||
      cfg.variants[legacy] ||
      cfg.variants[admin] ||
      cfg.variants[base] ||
      cfg.variants[`admin:${base}`] ||
      (await getConfigForVariant(key))?.variants?.[key] ||
      (await getConfigForVariant(admin))?.variants?.[admin] ||
      FALLBACK.variants[key] ||
      FALLBACK.variants[legacy]
    );
  };

  // Group identical keys into a single line.
  const grouped = new Map<string, number>();
  for (const it of items) grouped.set(it.key, (grouped.get(it.key) ?? 0) + it.qty);

  const lines: string[] = [];
  for (const [key, qty] of grouped) {
    const id = await resolve(key);
    if (id) lines.push(`${id}:${qty}`);
  }
  for (const extra of extraKeys ?? []) {
    const id = await resolve(extra);
    if (id) lines.push(`${id}:1`);
  }
  if (!lines.length) lines.push(`${FALLBACK.variants['chanel-25-mini']}:1`);

  const loc = resolveCheckoutLocale(country, currency);
  const params = new URLSearchParams();
  params.set('checkout', '');
  params.set('currency', loc.currency);
  params.set('country', loc.country);
  params.set('checkout[shipping_address][country_code]', loc.country);
  const qs = params.toString().replace(/^checkout=&?/, 'checkout&').replace(/&$/, '');
  const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `https://${domain}/cart/${lines.join(',')}?${qs}`;
}
