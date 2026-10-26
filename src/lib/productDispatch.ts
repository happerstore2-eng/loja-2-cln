/** Dispatch is two calendar days after purchase, not a delivery estimate. */
export function productDispatchDate(purchasedAt: Date): Date {
  const dispatch = new Date(purchasedAt);
  dispatch.setDate(dispatch.getDate() + 2);
  return dispatch;
}