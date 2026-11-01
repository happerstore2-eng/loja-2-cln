import { configuredVariantId, getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { FLYBALL_OFFER } from '@/lib/flyballOffer';

export function flyballCartInput(variantId: string, country: string) {
  const id = variantId.replace('gid://shopify/ProductVariant/', '');
  if (!/^\d+$/.test(id)) throw new Error('Invalid Flyball variant.');
  return { lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity: 1 }], buyerIdentity: { countryCode: country.toUpperCase() } };
}

/** Buyers outside the store's selling countries would see the bundle as out of stock, so use the US market instead. */
export function flyballCheckoutCountry(buyer: string, available: string[]) {
  const code = buyer.toUpperCase();
  const list = available.map((c) => c.toUpperCase());
  if (!list.length || list.includes(code)) return code;
  return list.includes('US') ? 'US' : list[0];
}

/** One real configured variant represents the entire three-ball bundle. */
export async function createFlyballCheckout(country: string): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const variant = configuredVariantId(cfg, FLYBALL_OFFER.key);
  if (!variant) throw new Error('Flyball checkout is not configured.');
  const host = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!host || host.includes('/')) throw new Error('Invalid checkout store.');
  const endpoint = `https://${host}/api/2026-10/graphql.json`;
  let available: string[] = [];
  try {
    const loc = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '{ localization { availableCountries { isoCode } } }' }) });
    available = (await loc.json()).data?.localization?.availableCountries?.map((c: { isoCode: string }) => c.isoCode) ?? [];
  } catch { /* keep buyer country */ }
  country = flyballCheckoutCountry(country, available);
  const response = await fetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `mutation FlyballCart($input: CartInput!, $country: CountryCode!) @inContext(country: $country) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
      variables: { input: flyballCartInput(variant, country), country: country.toUpperCase() },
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