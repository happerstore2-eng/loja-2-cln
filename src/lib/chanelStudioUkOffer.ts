import { buildConfiguredLuxuryCheckoutUrl } from './luxuryCheckout';
import kitHero from '@/assets/chanel25black/bag-hero-new.png.asset.json';
import front from '@/assets/chanel-mini-white/bag-306.png.asset.json';
import side from '@/assets/chanel-mini-white/bag-305.png.asset.json';
import detail from '@/assets/chanel-mini-white/bag-303.png.asset.json';
import interior from '@/assets/chanel-mini-white/bag-304.png.asset.json';

/** Isolated UK FARFETCH-styled CHANEL 25 Mini offer (bag + free earrings), sold in GBP. */
export const CHANEL_STUDIO_UK_OFFER = {
  key: 'chanel-25-mini-farfetch-uk',
  price: 149,
  currency: 'GBP',
  country: 'GB',
  units: 15,
} as const;

export const formatStudioUkPounds = (amount: number) =>
  `£${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(amount)}`;

/** The kit photo (bag + earrings + box) leads the gallery; close-up shots follow. */
export const CHANEL_STUDIO_UK_GALLERY = [kitHero.url, front.url, side.url, detail.url, interior.url];
/** The kit photo must stay whole, so it skips the shared close-up crop. */
export const CHANEL_STUDIO_UK_HERO_IMAGE_CLASS = '';

/** Resolves only the dedicated UK variant; never falls back to another bag. */
export function buildChanelStudioUkCheckoutUrl(qty: number): Promise<string | null> {
  return buildConfiguredLuxuryCheckoutUrl(
    CHANEL_STUDIO_UK_OFFER.key, qty, CHANEL_STUDIO_UK_OFFER.currency, CHANEL_STUDIO_UK_OFFER.country,
  );
}
