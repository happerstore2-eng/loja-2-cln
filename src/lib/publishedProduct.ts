import type { AdminProduct } from "@/lib/adminProducts";
import { catalogImageUrl } from "@/lib/catalogImages";
import { formatTierDisplay, tierBaseForAmount } from "@/lib/geoPriceTiers";
import { almaBbMarket, formatProductMarketPrice } from "@/lib/productMarketPrices";
import type { CurrencyCode } from "@/lib/currency";

/**
 * Storefront keys that sell the same admin_products row under another id.
 * The kit colour cards on the home grid use a "-kit" key; the row itself does not.
 */
export const PUBLISHED_HANDLE_ALIASES: Record<string, string> = {
  "chanel-25-mini-white-kit": "chanel-25-mini-white",
  "chanel-25-mini-silver-kit": "chanel-25-mini-silver",
  "chanel-25-mini-burgundy-kit": "chanel-25-mini-burgundy",
  "coach-tabby": "coach-tabby-20",
};

export type PublishedView = {
  title: string;
  vendor: string | null;
  description: string;
  price: number;
  compareAt: number | null;
  images: string[];
};

export function publishedHandle(key: string | null | undefined): string {
  const raw = String(key ?? "").replace(/^admin:/, "");
  return PUBLISHED_HANDLE_ALIASES[raw] ?? raw;
}

export function findPublishedProduct<T extends { handle: string }>(
  rows: T[] | null | undefined,
  key: string | null | undefined,
): T | null {
  if (!rows || !key) return null;
  const raw = String(key).replace(/^admin:/, "");
  return rows.find((row) => row.handle === raw)
    ?? rows.find((row) => row.handle === publishedHandle(raw))
    ?? null;
}

/**
 * A single admin image replaces the hero and keeps the rest of a designed
 * gallery. A longer admin list is the gallery the editor published.
 */
export function galleryFromAdmin(adminImages: string[] | null | undefined, fallback: string[]): string[] {
  const images = (adminImages ?? []).map((url) => catalogImageUrl(url)).filter(Boolean);
  if (!images.length) return fallback;
  if (images.length === 1 && fallback.length > 1) {
    if (images[0] === fallback[0]) return fallback;
    return [images[0], ...fallback.filter((src) => src !== images[0])];
  }
  return images;
}

/** Admin row wins for every field the editor can publish. Empty text keeps the page copy. */
export function presentPublishedProduct(
  row: Pick<AdminProduct, "title" | "vendor" | "description" | "price" | "compare_at" | "images"> | null | undefined,
  fallback: PublishedView,
): PublishedView {
  if (!row) return fallback;
  const title = row.title?.trim() || fallback.title;
  const description = row.description?.trim() || fallback.description;
  const vendor = row.vendor?.trim() || fallback.vendor;
  const price = Number.isFinite(Number(row.price)) ? Number(row.price) : fallback.price;
  const compareAt = row.compare_at == null ? null : Number(row.compare_at);
  return {
    title,
    vendor,
    description,
    price,
    compareAt,
    images: galleryFromAdmin(row.images, fallback.images),
  };
}

/**
 * Price label for a product page.
 * A USD amount that still matches a measured tier or fixed market keeps that
 * local price. An edited USD price converts from the new amount.
 */
export function storefrontUnitPriceLabel(args: {
  handle: string;
  usd: number;
  currency: CurrencyCode;
  country?: string | null;
  quantity?: number;
}): string {
  const quantity = args.quantity ?? 1;
  const tierBase = tierBaseForAmount(args.usd);
  if (tierBase != null) {
    const tierLabel = formatTierDisplay(args.usd * quantity, args.country, tierBase, 2);
    if (tierLabel) return tierLabel;
  }
  const market = almaBbMarket(args.handle, args.country);
  const currency = market?.currency ?? args.currency;
  return formatProductMarketPrice(args.handle, args.usd, currency, quantity);
}
