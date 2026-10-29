export const GLIDER_COLORS = [
  { id: 'blue', name: 'Cosmic Blue', imageIndex: 4 },
  { id: 'red', name: 'Candy Red', imageIndex: 5 },
  { id: 'yellow', name: 'Lemon Yellow', imageIndex: 6 },
] as const;
export type GliderColor = typeof GLIDER_COLORS[number]['id'];
export type GliderPack = 1 | 2 | 3;
export const GLIDER_OFFERS = {
  1: { total: 59.99, each: 59.99, handGliders: 1, flyOrbb: false },
  2: { total: 107.98, each: 53.99, handGliders: 1, flyOrbb: true },
  3: { total: 143.97, each: 47.99, handGliders: 3, flyOrbb: true },
} as const;
export const GLIDER_BATTERY_KEY = 'gravity-glider-battery';
export const GLIDER_BATTERY_PRICE = 9.99;
const order: Record<GliderColor, number> = { blue: 0, red: 1, yellow: 2 };
export function gliderOfferKey(pack: GliderPack, colors: readonly GliderColor[]): string {
  if (colors.length < pack) return '';
  const selected = colors.slice(0, pack).sort((a, b) => order[a] - order[b]);
  return `gravity-glider-${pack}pack-${selected.join('-')}`;
}
export const gliderColorKey = (color: GliderColor) => `gravity-glider-${color}`;
export const GLIDER_HAND_KEY = 'gravity-glider-hand-glider';
export const GLIDER_ORBB_KEY = 'gravity-glider-fly-orbb';
export const GLIDER_CHECKOUT_PRODUCTS: { key: string; label: string; price: number; imageIndex?: number; accessory?: 'hand' | 'orbb' }[] = [
  ...GLIDER_COLORS.map((c) => ({ key: gliderColorKey(c.id), label: `Gravity Glider · ${c.name}`, price: GLIDER_OFFERS[1].each, imageIndex: c.imageIndex })),
  { key: GLIDER_BATTERY_KEY, label: 'Gravity Glider · Spare Battery', price: GLIDER_BATTERY_PRICE },
  { key: GLIDER_HAND_KEY, label: 'Gravity Glider · Hand Glider (gift)', price: 15.99, accessory: 'hand' },
  { key: GLIDER_ORBB_KEY, label: 'Gravity Glider · Fly Orbb (gift, 2/3 packs)', price: 27.99, accessory: 'orbb' },
];

/** One variant per colour: the checkout combines each selected colour (with quantity), the pack gifts and the optional battery. */
export function gliderCheckoutLines(config: { id: string; variants: Record<string, string> }, pack: GliderPack, colors: readonly GliderColor[], battery: boolean): { key: string; rawId: string; qty: number }[] | null {
  if (config.id === 'fallback' || colors.length < pack) return null;
  const counts = new Map<string, number>();
  for (const c of colors.slice(0, pack)) counts.set(gliderColorKey(c), (counts.get(gliderColorKey(c)) || 0) + 1);
  const offer = GLIDER_OFFERS[pack];
  const wanted: [string, number][] = [...[...counts].sort((a, b) => a[0].localeCompare(b[0])), [GLIDER_HAND_KEY, offer.handGliders]];
  if (offer.flyOrbb) wanted.push([GLIDER_ORBB_KEY, 1]);
  if (battery) wanted.push([GLIDER_BATTERY_KEY, 1]);
  const lines = wanted.map(([key, qty]) => ({ key, rawId: config.variants[key] || '', qty }));
  return lines.every((line) => /^\d+(?:[\s,]+\d+)*$/.test(line.rawId)) ? lines : null;
}
