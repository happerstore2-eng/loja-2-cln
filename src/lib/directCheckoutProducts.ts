/**
 * Admin products (/s/:handle) whose buy buttons skip the cart and open the
 * configured checkout directly, in the same tab.
 */
export const DIRECT_CHECKOUT_HANDLES: ReadonlySet<string> = new Set([
  "louis-vuitton-alma-bb-bag",
]);

export const isDirectCheckoutHandle = (handle: string | null | undefined): boolean =>
  Boolean(handle && DIRECT_CHECKOUT_HANDLES.has(handle));
