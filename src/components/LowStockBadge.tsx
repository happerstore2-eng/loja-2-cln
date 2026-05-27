/**
 * Pulsing green dot + "Low stock" indicator.
 * Deterministic per product (and optionally per variant) so the same
 * number appears on every page for the same item.
 *
 * Range: 9 - 27 (inclusive).
 */

function hashString(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function getStockFromKey(key: string): number {
  return (hashString(key) % 19) + 9;
}

function getStockFromSeeds(seed1: number, seed2: number): number {
  const hash = ((seed1 * 7919) ^ (seed2 * 104729)) >>> 0;
  return (hash % 19) + 9;
}

type Props = {
  productKey?: string;
  variantKey?: string | number;
  seed1?: number;
  seed2?: number;
};

export const LowStockBadge = ({ productKey, variantKey, seed1, seed2 }: Props) => {
  let stock: number;
  if (productKey !== undefined) {
    const key = variantKey !== undefined ? `${productKey}::${variantKey}` : productKey;
    stock = getStockFromKey(key);
  } else {
    stock = getStockFromSeeds(seed1 ?? 0, seed2 ?? 0);
  }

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
