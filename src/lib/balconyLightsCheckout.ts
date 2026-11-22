import { configuredVariantId, getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { BALCONY_LIGHTS_CHECKOUT_KEYS, balconyCartInput, balconyCheckoutCountry, type BalconyBundleUnits, type BalconySizeId } from '@/lib/balconyLightsOffer';

/** Configured full-price variant IDs, one per size. */
export async function balconyVariantIds(): Promise<{ domain: string; ids: Record<string, string> }> {
  const cfg = await getActiveLuxuryConfig();
  return { domain: cfg.domain, ids: Object.fromEntries(BALCONY_LIGHTS_CHECKOUT_KEYS.map(({ key }) => [key, configuredVariantId(cfg, key) || ''])) };
}

/** Creates a Storefront cart in the visitor's country with one full-price line per chosen size (the store discounts bundles automatically). */
export async function createBalconyLightsCheckout(units: BalconyBundleUnits, sizes: BalconySizeId[], buyerCountry?: string | null): Promise<string> {
  const { domain, ids } = await balconyVariantIds();
  const host = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!host || host.includes('/')) throw new Error('Invalid checkout store.');
  balconyCartInput(units, sizes, ids); // validate IDs before any network call
  const endpoint = `https://${host}/api/2026-10/graphql.json`;
  let available: string[] = [];
  try {
    const loc = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '{ localization { availableCountries { isoCode } } }' }) });
    available = (await loc.json()).data?.localization?.availableCountries?.map((c: { isoCode: string }) => c.isoCode) ?? [];
  } catch { /* keep the visitor's country */ }
  const country = balconyCheckoutCountry(buyerCountry, available);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `mutation BalconyLightsCart($input: CartInput!, $country: CountryCode!) @inContext(country: $country) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
      variables: { input: balconyCartInput(units, sizes, ids, country), country },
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
