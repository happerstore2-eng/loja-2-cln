export type WatchD2Color = 'black' | 'white';
export type WatchD2Quantity = 1 | 2;

export function watchD2Offer(color: WatchD2Color, quantity: WatchD2Quantity) {
  return {
    productKey: `watch-d2-${color}${quantity === 2 ? '-duo' : ''}`,
    quantity,
    checkoutQuantity: 1,
    totalUsd: quantity === 2 ? 249 : 149,
    perUnitUsd: quantity === 2 ? 124.5 : 149,
    compareUsd: quantity * 490,
    gifts: quantity === 2 ? ['oximeter', 'glucose-meter'] : [],
  };
}