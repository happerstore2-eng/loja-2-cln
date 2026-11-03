import { buildConfiguredLuxuryCheckoutUrl } from './luxuryCheckout';

/** Preserve the bare checkout flag while applying Japanese localization. */
export async function buildCelluliftJapanCheckoutUrl(quantity: number): Promise<string | null> {
  const url = await buildConfiguredLuxuryCheckoutUrl('cellulift-pro-jp', quantity, 'JPY', 'JP');
  return url ? `${url}&locale=ja` : null;
}