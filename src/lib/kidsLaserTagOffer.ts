export const KIDS_LASER_TAG_OFFER = {
  key: 'kids-laser-tag-blaster-set',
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
