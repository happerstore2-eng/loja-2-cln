import { KIDS_LASER_TAG_CHECKOUT } from './checkoutMapping';
import { laserTagCartInput } from './kidsLaserTagOffer';

/** Storefront checkout for the verified LUXBAGFINDS variant, independent of other offers. */
export async function createKidsLaserTagCheckout(quantity = 1): Promise<string> {
  const response = await fetch(`https://${KIDS_LASER_TAG_CHECKOUT.domain}/api/2026-10/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'mutation KidsLaserTagCart($input: CartInput!) @inContext(country: US, language: EN) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }',
      variables: { input: laserTagCartInput(quantity) },
    }),
  });
  if (!response.ok) throw new Error('Unable to connect to checkout. Please try again.');
  const result = await response.json();
  const mutation = result.data?.cartCreate;
  const error = result.errors?.[0]?.message || mutation?.userErrors?.[0]?.message;
  if (error) throw new Error(error);
  if (!mutation?.cart?.checkoutUrl) throw new Error('Checkout is unavailable. Please try again.');
  const url = new URL(mutation.cart.checkoutUrl);
  if (url.protocol !== 'https:') throw new Error('Invalid checkout address.');
  url.searchParams.set('channel', 'online_store');
  return url.toString();
}