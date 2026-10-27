/**
 * Per-product review counts and remaining-unit numbers supplied by the store
 * owner. Keys cover the admin product handles (/s/<handle>), the /w catalog
 * keys and the static luxury bag keys (kit aliases included). Products that
 * are not in this map keep their existing/fallback presentation numbers.
 */
export interface BagStat {
  /** Total reviews shown next to the star rating. */
  reviews: number;
  /** Remaining units shown in the stock warning. */
  units: number;
}

export const BAG_STATS: Record<string, BagStat> = {
  'chanel-25-mini': { reviews: 6341, units: 12 },
  'chanel-25-mini-white': { reviews: 6127, units: 4 },
  'chanel-25-mini-silver': { reviews: 4586, units: 8 },
  'chanel-25-mini-burgundy': { reviews: 5392, units: 5 },
  'chanel-25-mini-kit': { reviews: 6341, units: 12 },
  'chanel-25-mini-white-kit': { reviews: 6127, units: 4 },
  'chanel-25-mini-silver-kit': { reviews: 4586, units: 8 },
  'chanel-25-mini-burgundy-kit': { reviews: 5392, units: 5 },
  'lv-neverfull-gm': { reviews: 4219, units: 9 },
  'lv-neverfull-noir': { reviews: 2738, units: 12 },
  'lv-boulogne': { reviews: 3964, units: 7 },
  'coach-tabby-20': { reviews: 5163, units: 6 },
  'coach-tabby': { reviews: 5163, units: 6 },
  'coach-tabby-26-brown': { reviews: 3857, units: 11 },
  'medium-le-city-bag-in-black-balenciaga': { reviews: 6218, units: 4 },
  'celine-classique-triomphe-bag-in-natural-calfskin-leather': { reviews: 4827, units: 7 },
  'gucci-dionysus-super-mini-supreme-bag': { reviews: 2394, units: 11 },
  'gucci-ophidia-mini-bag': { reviews: 3629, units: 9 },
  'louis-vuitton-alma-bb-bag': { reviews: 5728, units: 5 },
  'louis-vuitton-pochette-felicie': { reviews: 4392, units: 8 },
  'mini-rowan-crossbody-bag-in-signature-canvas-coach': { reviews: 5163, units: 6 },
  'mini-ysl-vanity-bag-in-lambskin-leather': { reviews: 3741, units: 9 },
  'prada-bonnie-medium-suede-handbag': { reviews: 2867, units: 12 },
  'saint-laurent-le-37-leather-bucket-bag': { reviews: 5841, units: 6 },
  'saint-laurent-le-5-a-7-hobo-bag': { reviews: 2576, units: 13 },
  'saint-laurent-le-5-a-7-hobo-bag-black': { reviews: 4963, units: 7 },
  'saint-laurent-medium-kate-shoulder-bag': { reviews: 3184, units: 10 },
};

export function bagStatFor(key: string | null | undefined): BagStat | undefined {
  if (!key) return undefined;
  return BAG_STATS[key];
}

/** English-formatted count, e.g. 6341 -> "6,341". */
export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

/** Stock warning text used on product pages, with the exact unit count. */
export function stockWarningFor(key: string | null | undefined): string | undefined {
  const s = bagStatFor(key);
  return s ? `Limited Stock — Only ${s.units} Units In Stock` : undefined;
}
