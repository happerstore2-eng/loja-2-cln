/**
 * Pulsing green dot + "Low stock" indicator.
 * Deterministic per product (and optionally per variant) so the same
 * number appears on every page for the same item.
 */

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function getStockLeft(productKey: string, variantKey?: string | number): number {
  const key = variantKey !== undefined ? `${productKey}::${variantKey}` : productKey;
  const hash = hashString(key);
  // Range: 9 - 27 (inclusive) → 19 values
  return (hash % 19) + 9;
}

type Props = {
  productKey: string;
  variantKey?: string | number;
};

export const LowStockBadge = ({ productKey, variantKey }: Props) => {
  const stock = getStockLeft(productKey, variantKey);
  return (
    <div className="flex items-center gap-1.5 mt-2">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
      </span>
      <span className="text-[11px] font-semibold text-muted-foreground">
        Low stock — only {stock} left
      </span>
    </div>
  );
};
