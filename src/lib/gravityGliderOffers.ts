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
export const GLIDER_CHECKOUT_PRODUCTS: { key: string; label: string; price: number; imageIndex?: number; accessory?: 'hand' | 'orbb' }[] = [];
for (const pack of [1, 2, 3] as const) {
  const combinations = new Map<string, GliderColor[]>();
  for (const a of GLIDER_COLORS) for (const b of GLIDER_COLORS) for (const c of GLIDER_COLORS) {
    const colors = [a.id, b.id, c.id].slice(0, pack);
    combinations.set(gliderOfferKey(pack, colors), colors);
  }
  for (const [key, colors] of combinations) {
    const names = colors.slice().sort((a, b) => order[a] - order[b]).map((id) => GLIDER_COLORS.find((c) => c.id === id)?.name).join(' / ');
    const offer = GLIDER_OFFERS[pack];
    GLIDER_CHECKOUT_PRODUCTS.push({ key, label: `Gravity Glider · ${pack} Pack · ${names} + ${offer.handGliders} Hand Glider${offer.handGliders > 1 ? 's' : ''}${offer.flyOrbb ? ' + Fly Orbb' : ''}`, price: offer.total, imageIndex: GLIDER_COLORS.find((c) => c.id === colors[0])?.imageIndex });
  }
}
GLIDER_CHECKOUT_PRODUCTS.push(
  { key: GLIDER_BATTERY_KEY, label: 'Gravity Glider · Spare Battery', price: GLIDER_BATTERY_PRICE },
  { key: 'gravity-glider-hand-glider', label: 'Gravity Glider · Hand Glider (gift included in packs)', price: 15.99, accessory: 'hand' },
  { key: 'gravity-glider-fly-orbb', label: 'Gravity Glider · Fly Orbb (gift included in 2/3 packs)', price: 27.99, accessory: 'orbb' },
);

/** Bundles contain the gifts; charge one exact bundle variant plus an optional battery. */
export function gliderCheckoutLines(config: { id: string; variants: Record<string, string> }, pack: GliderPack, colors: readonly GliderColor[], battery: boolean): { key: string; rawId: string; qty: number }[] | null {
  if (config.id === 'fallback') return null;
  const keys = [gliderOfferKey(pack, colors), ...(battery ? [GLIDER_BATTERY_KEY] : [])];
  const lines = keys.map((key) => ({ key, rawId: config.variants[key] || '', qty: 1 }));
  return lines.every((line) => line.key && /^\d+(?:[\s,]+\d+)*$/.test(line.rawId)) ? lines : null;
}