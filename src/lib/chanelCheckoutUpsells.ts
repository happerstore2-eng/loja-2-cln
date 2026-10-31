export const CHANEL_CHECKOUT_UPSELLS = [
  { key: 'chanel-luxury-surprise-gift', title: 'Luxury Surprise Gift', price: 49, compareAt: 199, icon: 'gift' },
  { key: 'chanel-two-year-warranty', title: '2-Year Warranty', price: 49, compareAt: null, icon: 'shield' },
] as const;

export function chanelUpsellLines(selected: string[]) {
  return CHANEL_CHECKOUT_UPSELLS.filter((offer) => selected.includes(offer.key))
    .map((offer) => ({ key: offer.key, qty: 1 }));
}

export function configuredChanelLines(
  items: { key: string; qty: number }[],
  resolve: (key: string) => string | undefined,
) {
  const grouped = new Map<string, number>();
  for (const item of items) {
    const id = resolve(item.key);
    if (!id) throw new Error('This option is not available at checkout yet. Please deselect it or try again later.');
    grouped.set(id, (grouped.get(id) ?? 0) + item.qty);
  }
  return [...grouped].map(([id, qty]) => `${id}:${qty}`).join(',');
}