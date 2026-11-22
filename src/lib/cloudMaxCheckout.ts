import { configuredVariantId, getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { cloudMaxCheckoutLines, cloudMaxVariantKey } from '@/lib/cloudMaxOffer';

export type CloudMaxPairChoice = { color: string; size: string };

/**
 * Creates a UK (GBP) Storefront cart with one line per chosen pair. Every pair
 * must have its own configured variant — colours and sizes never fall back to
 * each other. The checkout store applies the Buy 1 Get 1 Free discount.
 */
export async function createCloudMaxCheckout(pairs: CloudMaxPairChoice[]): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const host = (cfg.domain || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const ids = pairs.map((p) => (configuredVariantId(cfg, cloudMaxVariantKey(p.color, p.size)) || '').replace('gid://shopify/ProductVariant/', ''));
  if (!host || host.includes('/') || ids.some((id) => !/^\d+$/.test(id))) {
    throw new Error('This colour and size is temporarily unavailable. Please choose another.');
  }
  const response = await fetch(`https://${host}/api/2026-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'mutation CloudMaxCart($input: CartInput!) @inContext(country: GB) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }',
      variables: { input: { lines: cloudMaxCheckoutLines(ids), buyerIdentity: { countryCode: 'GB' } } },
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
