import mysteryBox from '@/assets/chanel-upsells/luxury-mystery-box.asset.json';
import warranty from '@/assets/chanel-upsells/two-year-warranty.asset.json';

export const CHANEL_CHECKOUT_UPSELLS = [
  { key: 'chanel-luxury-surprise-gift', title: 'Luxury Mystery Bag', description: 'Chanel, Louis Vuitton, Gucci & more. We select a surprise designer bag from the latest collection in stock.', price: 99, compareAt: 299, image: mysteryBox.url },
  { key: 'chanel-two-year-warranty', title: '2-Year Warranty', description: 'Add two years of warranty for extra peace of mind with your new bag.', price: 49, compareAt: null, image: warranty.url },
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