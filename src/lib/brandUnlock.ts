/**
 * Brand content is now visible to every visitor. The old secret-parameter
 * unlock was removed, so this always returns true.
 */
export function isBrandUnlocked(): boolean {
  return true;
}

export function useBrandUnlock(): boolean {
  return isBrandUnlocked();
}
