import { configuredVariantId, getActiveLuxuryConfig } from '@/lib/luxuryCheckout';
import { BACK_BRACE_SIZES, backBraceCartInput, backBraceCheckoutCountry, type BackBraceSizeId } from '@/lib/backBraceOffer';

/** Creates a Storefront cart in the visitor's country with one line per chosen brace size. */
export async function createBackBraceCheckout(sizes: BackBraceSizeId[], buyerCountry?: string | null): Promise<string> {
  const cfg = await getActiveLuxuryConfig();
  const ids = Object.fromEntries(BACK_BRACE_SIZES.map((s) => [s.id, configuredVariantId(cfg, s.key) || ''])) as Record<BackBraceSizeId, string>;
  const host = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!host || host.includes('/')) throw new Error('Invalid checkout store.');
  backBraceCartInput(sizes, ids); // validate IDs before any network call
  const endpoint = `https://${host}/api/2026-10/graphql.json`;
  let available: string[] = [];
  try {
    const loc = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '{ localization { availableCountries { isoCode } } }' }) });
    available = (await loc.json()).data?.localization?.availableCountries?.map((c: { isoCode: string }) => c.isoCode) ?? [];
  } catch { /* keep the visitor's country */ }
  const country = backBraceCheckoutCountry(buyerCountry, available);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `mutation BackBraceCart($input: CartInput!, $country: CountryCode!) @inContext(country: $country) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
      variables: { input: backBraceCartInput(sizes, ids, country), country },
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
