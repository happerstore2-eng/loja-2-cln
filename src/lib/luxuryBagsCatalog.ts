import type { LuxuryProductKey } from '@/lib/luxuryCheckout';
import { findPublishedProduct } from '@/lib/publishedProduct';
import chanelBag from '@/assets/chanel25black/image-223.png.asset.json';
import chanelWhiteBag from '@/assets/chanel25white/bag-main.png.asset.json';
import chanelSilverBag from '@/assets/chanel25silver/bag-main.png.asset.json';
import chanelBurgundyBag from '@/assets/chanel25burgundy/bag-main.png.asset.json';
import lvBag from '@/assets/lv-neverfull/bag-main.png.asset.json';
import lvNoirBag from '@/assets/lv-neverfull-noir/bag-main.png.asset.json';
import coachBag from '@/assets/coach-tabby/bag-main-grey.jpg';
import tabby26Main from '@/assets/coach-tabby-26/img-266.png.asset.json';
import lvBoulogneBag from '@/assets/lv-boulogne/bag-main.png.asset.json';

export interface LuxuryBag {
  key: LuxuryProductKey;
  name: string;
  brand: string;
  image: string;
  price: number;
  compare: number;
  href: string;
  contain?: boolean;
  /** Optional class overrides for the card image (zoom / positioning fixes). */
  imageClass?: string;
}

/** Default image class for bag cards. Individual entries can override via `imageClass`. */
export const DEFAULT_BAG_IMAGE_CLASS = "object-contain object-bottom";
/** Standard grey surface behind every bag image (cards, cart, carousels). */
export const BAG_SURFACE = "bg-neutral-100";
/**
 * Some product photos ship with a baked-in white studio background.
 * `mix-blend-multiply` makes that white blend into the grey surface,
 * so every bag looks like it sits on the same grey backdrop.
 */
export const BAG_IMAGE_BLEND = "mix-blend-multiply brightness-[1.07]";

/** Chanel 25 Mini fotos são um pouco menores — zoom sutil com base alinhada. */
export const CHANEL_ZOOM = "object-contain scale-110 origin-bottom object-bottom";
/** Louis Vuitton Boulogne — foto vem levemente menor; leve zoom pra padronizar a base. */
export const LV_BOULOGNE_ZOOM = "object-contain scale-105 origin-bottom object-bottom";
/** Coach Tabby — imagem menor que as demais; zoom leve com base alinhada. */
export const COACH_ZOOM = "object-contain scale-110 origin-bottom object-bottom";

export const LUXURY_BAGS: LuxuryBag[] = [
  { key: 'chanel-25-mini-kit', name: 'Chanel 25 Mini - Black', brand: 'Chanel', image: chanelBag.url, price: 349, compare: 6900, href: '/ch-25-cart', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-white', name: 'Chanel 25 Mini · White', brand: 'Chanel', image: chanelWhiteBag.url, price: 349, compare: 6900, href: '/ch-25-wht', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-silver', name: 'Chanel 25 Mini · Silver', brand: 'Chanel', image: chanelSilverBag.url, price: 349, compare: 6900, href: '/ch-25-slv', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-burgundy', name: 'Chanel 25 Mini · Burgundy', brand: 'Chanel', image: chanelBurgundyBag.url, price: 349, compare: 6900, href: '/ch-25-brg', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'lv-neverfull-gm', name: 'Louis Vuitton Neverfull GM · Beige', brand: 'Louis Vuitton', image: lvBag.url, price: 330, compare: 1100, href: '/lv-nf-gm', contain: true },
  { key: 'lv-neverfull-noir', name: 'Louis Vuitton Neverfull MM · Noir Empreinte', brand: 'Louis Vuitton', image: lvNoirBag.url, price: 400, compare: 3800, href: '/lv-nf-nr', contain: true },
  { key: 'lv-boulogne', name: 'Louis Vuitton Monogram Boulogne', brand: 'Louis Vuitton', image: lvBoulogneBag.url, price: 310, compare: 1875, href: '/lv-blg', contain: true, imageClass: LV_BOULOGNE_ZOOM },
  { key: 'coach-tabby-20', name: 'Coach Tabby Shoulder 20', brand: 'Coach', image: coachBag, price: 155, compare: 349, href: '/co-tb-20', contain: true, imageClass: COACH_ZOOM },
  { key: 'coach-tabby-26-brown', name: 'Coach Tabby 26 + Cherry Keychain Gift', brand: 'Coach', image: tabby26Main.url, price: 340, compare: 690, href: '/w/sh-26-brn', contain: true },
];



/** Minimal shape needed to override a static bag with data edited in /admin/products. */
export interface BagOverrideSource {
  handle: string;
  title: string;
  vendor: string | null;
  price: number;
  compare_at: number | null;
  images: string[];
  show_on_home: boolean;
}

/**
 * Static bags are also registered in `admin_products` (handle === bag key) so the
 * whole catalog is editable from the dashboard. This merges those edits back in.
 */
export function applyAdminOverrides<T extends { key: string; name: string; brand?: string; price: number; compare: number; image: string }>(
  bags: T[],
  products: BagOverrideSource[],
): T[] {
  return bags.map((b) => {
    const p = findPublishedProduct(products, String(b.key));
    if (!p) return b;
    return {
      ...b,
      name: p.title || b.name,
      brand: p.vendor || (b as any).brand,
      price: p.price ?? b.price,
      compare: p.compare_at ?? b.compare,
      image: p.images?.[0] || b.image,
    };
  });
}

/** Admin products that are NOT one of the static bags (i.e. dashboard-only products). */
export function adminOnlyProducts<T extends { handle: string }>(products: T[], bags: { key: string }[]): T[] {
  const keys = new Set(bags.map((b) => String(b.key)));
  return products.filter((p) => !keys.has(p.handle));
}

/** Non-bag categories stay off the home grid even if show_on_home is still true. */
const HOME_NON_BAG = /(\bumbrella\b|\bwatch(?:es)?\b|\bsneakers?\b|\bshoes?\b|\bheels?\b|\bboombox\b|\bspeakers?\b|\bcookers?\b|\bkitchen\b|\bgliders?\b|\brepellent\b|\blasers?\b|\bairwrap\b|\bdyson\b|\bbeauty\b|\bring\b|\bprojectors?\b)/i;

export function isHomeHandbag(product: { handle: string; title: string }): boolean {
  return !HOME_NON_BAG.test(`${product.handle} ${product.title}`);
}

/**
 * Dashboard products that belong in the home grid: handbags explicitly
 * flagged `show_on_home` (so electronics like the JBL Boombox stay out) and
 * not a kit bundle, which has its own home section.
 */
export function homeVisibleAdminProducts<T extends { handle: string; title: string; show_on_home: boolean }>(
  products: T[],
  bags: { key: string }[],
): T[] {
  return adminOnlyProducts(products, bags)
    .filter((p) => p.show_on_home !== false)
    .filter((p) => isHomeHandbag(p))
    .filter((p) => !/kit/i.test(p.title));
}

/**
 * Dashboard products allowed in the /bags collection grid: everything except
 * products hidden from the home grid (show_on_home: false) — standalone
 * landing pages like the JBL Boombox stay out of the bag catalogs.
 */
export function collectionAdminProducts<T extends { handle: string; show_on_home: boolean }>(
  products: T[],
  bags: { key: string }[],
): T[] {
  return adminOnlyProducts(products, bags).filter((p) => p.show_on_home !== false);
}
