import { buildConfiguredLuxuryCheckoutUrl } from './luxuryCheckout';

/** Isolated UK FARFETCH-styled CHANEL 25 Mini offer (bag + free earrings), sold in GBP. */
export const CHANEL_STUDIO_UK_OFFER = {
  key: 'chanel-25-mini-farfetch-uk',
  price: 149,
  /** Roughly the $6,900 reference price in pounds. */
  compareAt: 5450,
  currency: 'GBP',
  country: 'GB',
  units: 15,
} as const;

export const formatStudioUkPounds = (amount: number) =>
  `£${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(amount)}`;

/** Resolves only the dedicated UK variant; never falls back to another bag. */
export function buildChanelStudioUkCheckoutUrl(qty: number): Promise<string | null> {
  return buildConfiguredLuxuryCheckoutUrl(
    CHANEL_STUDIO_UK_OFFER.key, qty, CHANEL_STUDIO_UK_OFFER.currency, CHANEL_STUDIO_UK_OFFER.country,
  );
}
