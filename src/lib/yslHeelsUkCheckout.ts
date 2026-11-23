import { configuredVariantId, getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { yslHeelsUkVariantKey } from '@/lib/yslHeelsUkOffer';

/**
 * Creates a UK (GBP) Storefront cart with one line for the chosen UK size.
 * The size must have its own configured variant — sizes never fall back to
 * each other or to another product.
 */
export async function createYslHeelsUkCheckout(size: string, quantity: number): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const host = (cfg.domain || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const id = (configuredVariantId(cfg, yslHeelsUkVariantKey(size)) || '').replace('gid://shopify/ProductVariant/', '');
  if (!host || host.includes('/') || !/^\d+$/.test(id)) {
    throw new Error('This size is temporarily unavailable. Please choose another.');
  }
  const response = await fetch(`https://${host}/api/2026-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'mutation YslHeelsUkCart($input: CartInput!) @inContext(country: GB) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }',
      variables: {
        input: {
          lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity: Math.max(1, quantity) }],
          buyerIdentity: { countryCode: 'GB' },
        },
      },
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
