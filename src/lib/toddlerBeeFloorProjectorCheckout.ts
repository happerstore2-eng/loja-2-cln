import { configuredVariantId, getActiveLuxuryConfig, resolveCheckoutLocale } from '@/lib/luxuryCheckout';

/**
 * Same-tab Shopify cart permalink for the selected pack plus the Mystery Box
 * when it is checked. Every line must be a real variant on the active checkout.
 * A missing id throws instead of dropping the line or substituting another product.
 */
export async function buildToddlerBeeCheckoutUrl(
  packKey: string,
  upsellKeys: readonly string[],
  currency?: string,
  country?: string,
): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const keys = [packKey, ...upsellKeys];
  const lines = keys.map((key, index) => {
    const id = configuredVariantId(cfg, key);
    if (!id || !/^\d+$/.test(id)) {
      throw new Error(index === 0
        ? 'Checkout for this pack is not configured yet.'
        : 'An add-on is not configured for checkout yet.');
    }
    return `${id}:1`;
  });

  const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!domain || domain.includes('/')) throw new Error('Checkout is unavailable. Please try again.');

  const loc = resolveCheckoutLocale(country, currency);
  const params = new URLSearchParams();
  params.set('checkout', '');
  params.set('currency', loc.currency);
  params.set('country', loc.country);
  params.set('checkout[shipping_address][country_code]', loc.country);
  const qs = params.toString().replace(/^checkout=&?/, 'checkout&').replace(/&$/, '');
  return `https://${domain}/cart/${lines.join(',')}?${qs}`;
}
