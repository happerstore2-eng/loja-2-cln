/** YSL heels (shoe only) — fixed UK offer: GBP price, UK sizes, UK checkout. */
export const YSL_HEELS_UK_PRICE_GBP = 129;
export const YSL_HEELS_UK_COMPARE_GBP = 2950;
export const YSL_HEELS_UK_STOCK_UNITS = 15;
export const YSL_HEELS_UK_SIZES = ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'] as const;
export type YslHeelsUkSize = (typeof YSL_HEELS_UK_SIZES)[number];
export const YSL_HEELS_UK_DEFAULT_SIZE: YslHeelsUkSize = 'UK 5';

/** Checkouts key for one UK size, e.g. `ysl-heels:UK5`. */
export const yslHeelsUkVariantKey = (size: string) => `ysl-heels:${size.replace(/\s+/g, '')}`;

export const YSL_HEELS_UK_CHECKOUT_KEYS = YSL_HEELS_UK_SIZES.map((size) => ({
  key: yslHeelsUkVariantKey(size),
  label: `YSL Heels (só sapato) · ${size} · £${YSL_HEELS_UK_PRICE_GBP}`,
}));

export const formatGbp = (amount: number) =>
  `£${amount.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;
