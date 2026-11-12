import { configuredVariantId, getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { EILIK_OFFER, eilikCartInput, eilikColor, type EilikColorId } from '@/lib/eilikOffer';

/** Creates a UK (GBP) Storefront cart with only the selected colour's configured variant. */
export async function createEilikCheckout(color: EilikColorId, quantity: number): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const variant = configuredVariantId(cfg, eilikColor(color).key);
  if (!variant) throw new Error('This colour is not available for checkout yet.');
  const host = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!host || host.includes('/')) throw new Error('Invalid checkout store.');
  const response = await fetch(`https://${host}/api/2026-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `mutation EilikCart($input: CartInput!, $country: CountryCode!) @inContext(country: $country) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
      variables: { input: eilikCartInput(variant, quantity), country: EILIK_OFFER.country },
    }),
  });
  if (!response.ok) throw new Error('Unable to connect to checkout. Please try again.');
  const result = await response.json();
  const mutation = result.data?.cartCreate;
  const error = result.errors?.[0]?.message || mutation?.userErrors?.[0]?.message;
  if (error) throw new Error(error);
  if (!mutation?.cart?.checkoutUrl) throw new Error('Checkout is unavailable. Please try again.');
  const url = new URL(mutation.cart.checkoutUrl);
  url.searchParams.set('channel', 'online_store');
  return url.toString();
}
