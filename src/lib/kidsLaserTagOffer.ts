import { KIDS_LASER_TAG_CHECKOUT } from './checkoutMapping';

export const KIDS_LASER_TAG_OFFER = {
  key: KIDS_LASER_TAG_CHECKOUT.key,
  title: 'Kids Laser Tag Blaster Set',
  price: 59,
  compareAt: 199,
  currency: 'USD',
  players: 4,
  minimumAge: 8,
  batteriesPerPiece: 3,
  batteryType: 'AAA',
} as const;

export const LASER_TAG_BATTERY_TOTAL = KIDS_LASER_TAG_OFFER.players * 2 * KIDS_LASER_TAG_OFFER.batteriesPerPiece;

export function laserTagCartInput(quantity = 1) {
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Please choose a valid quantity.');
  return {
    lines: [{ merchandiseId: `gid://shopify/ProductVariant/${KIDS_LASER_TAG_CHECKOUT.variantId}`, quantity }],
    buyerIdentity: { countryCode: 'US' },
  };
}