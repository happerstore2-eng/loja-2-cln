import { currencies, type CurrencyCode } from '@/lib/currency';
import { geoMarketForCountry, type GeoMarket } from '@/lib/geoPriceTiers';
import { productMarketAmount } from '@/lib/productMarketPrices';

export const TODDLER_BEE_HANDLE = 'toddler-bee-floor-projector-bp-69';
export const TODDLER_BEE_TITLE = 'Toddler Bee Floor Projector BP-69';
export const TODDLER_BEE_DESCRIPTION =
  'The Toddler Bee Floor Projector BP-69 projects a glowing garden onto the floor. Bugs pop up and burst into flowers under little feet. Plug it in and play — no setup — and toddlers jump, giggle, and move.';

export const BEE_ASSET = '/assets/projector-bp69';

export const BEE_GALLERY = [
  `${BEE_ASSET}/gallery-1.png`,
  `${BEE_ASSET}/gallery-2.png`,
  `${BEE_ASSET}/gallery-3.png`,
  `${BEE_ASSET}/gallery-4.png`,
  `${BEE_ASSET}/gallery-5.png`,
  `${BEE_ASSET}/gallery-6.png`,
  `${BEE_ASSET}/gallery-7.png`,
] as const;

/** Registered Shopify variant ids on checkout.luxbagfinds.com. The page resolves the live ids from the active checkout config. */
export const BEE_PACKS = [
  { key: 'toddler-bee-floor-projector-bp-69-1x', name: 'Buy 1!', note: 'FREE SHIPPING', quantity: 1, price: 69.99, compareAt: 119.99, variantId: '55064104829112', badge: null, warranty: false },
  { key: 'toddler-bee-floor-projector-bp-69-2x', name: 'Buy 2!', note: 'FREE SHIPPING', quantity: 2, price: 125.98, compareAt: 239.98, variantId: '55064104861880', badge: 'Most Popular', warranty: false },
  { key: 'toddler-bee-floor-projector-bp-69-3x', name: 'Buy 3!', note: 'BEST CHOICE', quantity: 3, price: 178.47, compareAt: 359.97, variantId: '55064104894648', badge: null, warranty: true },
] as const;

export const BEE_DEFAULT_PACK = BEE_PACKS[1];

export const BEE_MYSTERY = {
  key: 'toddler-bee-floor-projector-bp-69-mystery-box',
  title: 'Surprise Mystery Box MB-09',
  label: '+ Surprise Mystery Box',
  price: 9.99,
  variantId: '55064105255096',
} as const;

/** Visual note on the 3× pack. It is not a checkout line. */
export const BEE_WARRANTY_PRICE = 4.99;

export type BeePack = (typeof BEE_PACKS)[number];

export const BEE_CHECKOUT_PRODUCTS = [
  ...BEE_PACKS.map((pack) => ({
    key: pack.key,
    label: `Toddler Bee Floor Projector BP-69 · ${pack.quantity}× Pack ($${pack.price})`,
    price: pack.price,
    image: BEE_GALLERY[0],
  })),
  {
    key: BEE_MYSTERY.key,
    label: `${BEE_MYSTERY.title} ($${BEE_MYSTERY.price})`,
    price: BEE_MYSTERY.price,
    image: BEE_GALLERY[6],
  },
];

export const BEE_BULLETS = [
  'Bugs pop up & burst into flowers under little feet',
  'Plug in & play, no setup',
  'Gets toddlers jumping, giggling & moving',
] as const;

export const BEE_VIDEOS = [
  'https://cdn.shopify.com/videos/c/vp/caf8a50f43334ce2be7e95de2582f960/caf8a50f43334ce2be7e95de2582f960.HD-720p-1.6Mbps-102746881.mp4',
  'https://cdn.shopify.com/videos/c/vp/eaf3bc653a0046d68898c58fd5e6047f/eaf3bc653a0046d68898c58fd5e6047f.HD-720p-1.6Mbps-102746882.mp4',
  'https://cdn.shopify.com/videos/c/vp/4c549f0b00474225ace34edbcebc9220/4c549f0b00474225ace34edbcebc9220.HD-720p-1.6Mbps-102767167.mp4',
  'https://cdn.shopify.com/videos/c/vp/c1c327aaee784901997aa3d427d8e296/c1c327aaee784901997aa3d427d8e296.HD-720p-1.6Mbps-102767168.mp4',
] as const;

export const BEE_FEATURES = [
  { title: 'Stomp, squish, giggle', text: 'Little bugs pop up and burst into flowers under tiny feet, so your toddler jumps, stomps and laughs.', image: `${BEE_ASSET}/card-1.png`, alt: 'Toddler stomping the glowing garden from the Toddler Bee Floor Projector BP-69' },
  { title: 'Burns off toddler energy', text: 'The perfect indoor game for rainy days and long winter evenings. Plug it in and let them move.', image: `${BEE_ASSET}/card-2.jpg`, alt: 'Toddler Bee Floor Projector BP-69 glowing on the floor' },
  { title: 'The gift every toddler mom wants', text: 'A cute, magical gift for toddlers and little kids that the whole family gets to enjoy.', image: `${BEE_ASSET}/gallery-6.png`, alt: 'Family by the fireplace with the Toddler Bee Floor Projector BP-69' },
] as const;

export const BEE_SHIPPING = 'Orders ship within 24 hours. Standard delivery takes 5–7 business days, with full tracking. Shipping is free on every pack.';
export const BEE_RETURNS = "Free 30-day returns. If it arrives damaged, or you're not in love with it, send it back for a full refund.";

/** US, UK, Canada, and Australia. Every other country stays on the US dollar price. */
export function beeMarket(country: string | null | undefined): { country: GeoMarket; currency: CurrencyCode } {
  const market = geoMarketForCountry(country);
  const currency: CurrencyCode = market === 'GB' ? 'GBP' : market === 'CA' ? 'CAD' : market === 'AU' ? 'AUD' : 'USD';
  return { country: market, currency };
}

export function beeCents(usd: number, currency: CurrencyCode): number {
  const factor = 10 ** currencies[currency].decimals;
  const amount = productMarketAmount(TODDLER_BEE_HANDLE, usd, currency);
  return Math.round((amount + Number.EPSILON) * factor);
}

export function beeMoney(usd: number, currency: CurrencyCode): string {
  const info = currencies[currency];
  const factor = 10 ** info.decimals;
  return `${info.symbol}${(beeCents(usd, currency) / factor).toFixed(info.decimals)}`;
}

/** Sum of individually rounded lines, so the total matches the prices on screen. */
export function beeSumMoney(amounts: readonly number[], currency: CurrencyCode): string {
  const info = currencies[currency];
  const factor = 10 ** info.decimals;
  const cents = amounts.reduce((sum, usd) => sum + beeCents(usd, currency), 0);
  return `${info.symbol}${(cents / factor).toFixed(info.decimals)}`;
}

export function beeDiffMoney(price: number, compareAt: number, currency: CurrencyCode): string {
  const info = currencies[currency];
  const factor = 10 ** info.decimals;
  const cents = Math.max(0, beeCents(compareAt, currency) - beeCents(price, currency));
  return `${info.symbol}${(cents / factor).toFixed(info.decimals)}`;
}

export function beeSavePercent(price: number, compareAt: number | null): number {
  if (compareAt == null || !(compareAt > price)) return 0;
  return Math.round((1 - price / compareAt) * 100);
}
