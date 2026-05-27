export type BundleTier = {
  qty: number;
  discount: number; // 0 - 1
  label: string;
  highlight?: string;
};

export const MIND_BUNDLE_TIERS: BundleTier[] = [
  { qty: 1, discount: 0, label: "1 Pair", highlight: "Standard" },
  { qty: 2, discount: 0.1, label: "2 Pairs", highlight: "Save 10%" },
  { qty: 3, discount: 0.15, label: "3 Pairs", highlight: "Save 15%" },
  { qty: 4, discount: 0.2, label: "4 Pairs", highlight: "Save 20%" },
  { qty: 5, discount: 0.25, label: "5 Pairs", highlight: "Save 25%" },
  { qty: 6, discount: 0.3, label: "6 Pairs", highlight: "Best Value · Save 30%" },
];

export const getTierByQty = (qty: number): BundleTier => {
  return [...MIND_BUNDLE_TIERS].reverse().find((t) => qty >= t.qty) || MIND_BUNDLE_TIERS[0];
};

export const getDiscountedUnitPrice = (basePrice: number, qty: number): number => {
  const tier = getTierByQty(qty);
  return Math.round(basePrice * (1 - tier.discount) * 100) / 100;
};