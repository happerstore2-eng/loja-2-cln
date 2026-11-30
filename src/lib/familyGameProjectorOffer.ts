import { currencies, type CurrencyCode } from '@/lib/currency';
import { geoMarketForCountry, type GeoMarket } from '@/lib/geoPriceTiers';
import { productMarketAmount } from '@/lib/productMarketPrices';

export const FAMILY_GAME_PROJECTOR_HANDLE = 'family-game-projector-gp-59';
export const FAMILY_GAME_PROJECTOR_TITLE = 'Family Game Projector GP-59';
export const FAMILY_GAME_PROJECTOR_DESCRIPTION =
  'Turn your floor into family game night. The Family Game Projector GP-59 projects a colorful play space onto an open area of your home so everyone can jump, move, and play together.';

export const PROJECTOR_ASSET = '/assets/projector-gp59';

export const PROJECTOR_GALLERY = [
  `${PROJECTOR_ASSET}/gallery-1.jpg`,
  `${PROJECTOR_ASSET}/gallery-2.jpg`,
  `${PROJECTOR_ASSET}/gallery-3.jpg`,
  `${PROJECTOR_ASSET}/gallery-4.jpg`,
] as const;

export const PROJECTOR_MEET_IMAGE = `${PROJECTOR_ASSET}/meet-projector.png`;

/** Registered Shopify variant ids on checkout.luxbagfinds.com. The page resolves the live ids from the active checkout config. */
export const PROJECTOR_PACKS = [
  { key: 'family-game-projector-gp-59-1x', name: '1× Pack', quantity: 1, price: 59.99, compareAt: 99.99, each: null, variantId: '55063961338040', badge: null },
  { key: 'family-game-projector-gp-59-2x', name: '2× Pack', quantity: 2, price: 90, compareAt: 199.98, each: 45, variantId: '55063961370808', badge: null },
  { key: 'family-game-projector-gp-59-3x', name: '3× Pack', quantity: 3, price: 126, compareAt: 299.97, each: 42, variantId: '55063961403576', badge: 'Best value' },
] as const;

export const PROJECTOR_UPSELLS = [
  { key: 'family-game-projector-gp-59-shipping-protection', title: 'Shipping Protection SP-05', label: 'Shipping Protection', price: 4.99, variantId: '55063961469112', image: `${PROJECTOR_ASSET}/upsell-shipping.png` },
  { key: 'family-game-projector-gp-59-guarantee', title: '90-Day Guarantee Coverage GP-90', label: '90-Day Guarantee', price: 4.99, variantId: '55063961501880', image: `${PROJECTOR_ASSET}/upsell-guarantee.png` },
  { key: 'family-game-projector-gp-59-mystery-box', title: 'Surprise Mystery Box MB-10', label: 'Mystery Box', price: 10, variantId: '55063961534648', image: `${PROJECTOR_ASSET}/upsell-mystery.png` },
] as const;

export type ProjectorPack = (typeof PROJECTOR_PACKS)[number];
export type ProjectorUpsell = (typeof PROJECTOR_UPSELLS)[number];

export const PROJECTOR_CHECKOUT_PRODUCTS = [
  ...PROJECTOR_PACKS.map((pack) => ({
    key: pack.key,
    label: `Family Game Projector GP-59 · ${pack.name} ($${pack.price})`,
    price: pack.price,
    image: PROJECTOR_GALLERY[3],
  })),
  ...PROJECTOR_UPSELLS.map((upsell) => ({
    key: upsell.key,
    label: `${upsell.title} ($${upsell.price})`,
    price: upsell.price,
    image: upsell.image,
  })),
];

export const PROJECTOR_BULLETS = [
  'Turn your floor into family game night',
  'Active play that gets the whole family moving together',
  'Playful arcade-style design made for the living room',
  'Four games: Fruit Smash, Pop Party, Space Jump, and Color Twist',
] as const;

export const PROJECTOR_GAMES = [
  { name: 'Fruit Smash', text: 'Stomp the moving fruit on a grassy field for colorful splashes.', video: 'https://cdn.shopify.com/videos/c/vp/0325ee49d547415cb35b52e6a8bc6cf8/0325ee49d547415cb35b52e6a8bc6cf8.HD-720p-4.5Mbps-103206920.mp4' },
  { name: 'Pop Party', text: 'Jump between bright bubbles and pop them.', video: 'https://cdn.shopify.com/videos/c/vp/86e8d1456af7437895e7d554934acef6/86e8d1456af7437895e7d554934acef6.HD-720p-4.5Mbps-103206922.mp4' },
  { name: 'Space Jump', text: 'Dodge the beam sweeping across a space playfield.', video: 'https://cdn.shopify.com/videos/c/vp/c746f9043ef54f53a4f19f50151e4c1b/c746f9043ef54f53a4f19f50151e4c1b.HD-720p-4.5Mbps-103206923.mp4' },
  { name: 'Color Twist', text: 'Reach for the colored circles and try not to topple.', video: 'https://cdn.shopify.com/videos/c/vp/b1ff4b15b3bd4f3dbb695fbdd5d6186b/b1ff4b15b3bd4f3dbb695fbdd5d6186b.HD-720p-4.5Mbps-103206921.mp4' },
] as const;

export const PROJECTOR_SHIPPING = 'Orders ship within 24 hours. Standard delivery in 5–7 business days, with full tracking.';
export const PROJECTOR_RETURNS = "Free 30-day returns. If you're not in love with it, send it back for a full refund.";

export const PROJECTOR_BOX = [
  'The Family Game Projector GP-59',
  'Gift-ready packaging',
  'Four games: Fruit Smash, Pop Party, Space Jump, and Color Twist',
] as const;

/** US, UK, Canada, and Australia. Every other country stays on the US dollar price. */
export function projectorMarket(country: string | null | undefined): { country: GeoMarket; currency: CurrencyCode } {
  const market = geoMarketForCountry(country);
  const currency: CurrencyCode = market === 'GB' ? 'GBP' : market === 'CA' ? 'CAD' : market === 'AU' ? 'AUD' : 'USD';
  return { country: market, currency };
}

export function projectorCents(usd: number, currency: CurrencyCode): number {
  const factor = 10 ** currencies[currency].decimals;
  const amount = productMarketAmount(FAMILY_GAME_PROJECTOR_HANDLE, usd, currency);
  return Math.round((amount + Number.EPSILON) * factor);
}

export function projectorMoney(usd: number, currency: CurrencyCode): string {
  const info = currencies[currency];
  const factor = 10 ** info.decimals;
  return `${info.symbol}${(projectorCents(usd, currency) / factor).toFixed(info.decimals)}`;
}

/** Sum of individually rounded lines, so the total matches the prices on screen. */
export function projectorSumMoney(amounts: readonly number[], currency: CurrencyCode): string {
  const info = currencies[currency];
  const factor = 10 ** info.decimals;
  const cents = amounts.reduce((sum, usd) => sum + projectorCents(usd, currency), 0);
  return `${info.symbol}${(cents / factor).toFixed(info.decimals)}`;
}

export function projectorSavePercent(price: number, compareAt: number | null): number {
  if (compareAt == null || !(compareAt > price)) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

export function projectorArrivalLabel(now = new Date()): string {
  const date = new Date(now.getTime());
  date.setDate(date.getDate() + 5);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
