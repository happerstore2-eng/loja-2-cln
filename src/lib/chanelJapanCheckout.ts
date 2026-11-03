import { CHANEL_JAPAN_OFFER } from './chanelJapanOffer';
import { buildConfiguredLuxuryCheckoutUrl } from './luxuryCheckout';

/** Keep Shopify's bare `checkout` flag intact: URL.searchParams rewrites it to
 * `checkout=`, which the checkout domain rejects with Bad Request. */
export async function buildChanelJapanCheckoutUrl(qty: number): Promise<string | null> {
  const url = await buildConfiguredLuxuryCheckoutUrl(
    CHANEL_JAPAN_OFFER.key, qty, CHANEL_JAPAN_OFFER.currency, CHANEL_JAPAN_OFFER.country,
  );
  return url ? `${url}&locale=${CHANEL_JAPAN_OFFER.language}` : null;
}