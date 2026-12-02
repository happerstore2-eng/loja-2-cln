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
import dionysus1 from '@/assets/dionysus/dionysus-super-mini-1.png.asset.json';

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
  { key: 'chanel-25-mini-kit', name: 'Chanel 25 Mini - Black', brand: 'Chanel', image: chanelBag.url, price: 1229, compare: 0, href: '/ch-25-cart', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-white', name: 'Chanel 25 Mini · White', brand: 'Chanel', image: chanelWhiteBag.url, price: 1229, compare: 0, href: '/ch-25-wht', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-silver', name: 'Chanel 25 Mini · Silver', brand: 'Chanel', image: chanelSilverBag.url, price: 1229, compare: 0, href: '/ch-25-slv', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-burgundy', name: 'Chanel 25 Mini · Burgundy', brand: 'Chanel', image: chanelBurgundyBag.url, price: 1229, compare: 0, href: '/ch-25-brg', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'lv-neverfull-gm', name: 'Louis Vuitton Neverfull GM · Beige', brand: 'Louis Vuitton', image: lvBag.url, price: 1210, compare: 0, href: '/lv-nf-gm', contain: true },
  { key: 'lv-neverfull-noir', name: 'Louis Vuitton Neverfull MM · Noir Empreinte', brand: 'Louis Vuitton', image: lvNoirBag.url, price: 1280, compare: 0, href: '/lv-nf-nr', contain: true },
  { key: 'lv-boulogne', name: 'Louis Vuitton Monogram Boulogne', brand: 'Louis Vuitton', image: lvBoulogneBag.url, price: 1190, compare: 0, href: '/lv-blg', contain: true, imageClass: LV_BOULOGNE_ZOOM },
  { key: 'coach-tabby-20', name: 'Coach Tabby Shoulder 20', brand: 'Coach', image: coachBag, price: 1035, compare: 0, href: '/co-tb-20', contain: true, imageClass: COACH_ZOOM },
  { key: 'coach-tabby-26-brown', name: 'Coach Tabby 26 + Cherry Keychain Gift', brand: 'Coach', image: tabby26Main.url, price: 1220, compare: 0, href: '/w/sh-26-brn', contain: true },
  // Extra bags matching usepanthari.com/bags catalog
  { key: 'louis-vuitton-alma-bb-bag', name: 'Louis Vuitton Alma BB', brand: 'Louis Vuitton', image: 'https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM2_Front%20view.png?wid=1090&hei=1090', price: 1109, compare: 0, href: '/w/dome-bb', contain: true },
  { key: 'louis-vuitton-pochette-felicie', name: 'Louis Vuitton Pochette Félicie', brand: 'Louis Vuitton', image: 'https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM2_Front%20view.png?wid=1090&hei=1090', price: 1210, compare: 0, href: '/w/chn-poch', contain: true },
  { key: 'medium-le-city-bag-in-black-balenciaga', name: 'Balenciaga Medium City Bag · Black', brand: 'Balenciaga', image: 'https://balenciaga.dam.kering.com/asset/79c9b8b0-4605-42cf-83c7-290499bf1983/Large/8657602ACLR1000_F.jpg?v=1', price: 1340, compare: 0, href: '/w/city-blk', contain: true },
  { key: 'celine-classique-triomphe-bag-in-natural-calfskin-leather', name: 'Celine Classique Shoulder Bag', brand: 'Celine', image: 'https://image.celine.com/asset/9154eb06-393a-40e5-9061-e4fad7e57542/187363BFN-04LU_1_LIB.jpg?V2&im=Resize=(1440)', price: 1290, compare: 0, href: '/w/clsq-sh-nat', contain: true },
  { key: 'gucci-dionysus-super-mini-supreme-bag', name: 'Gucci Super Mini Chain Bag', brand: 'Gucci', image: dionysus1.url, price: 1210, compare: 0, href: '/w/smc-bag', contain: true },
  { key: 'gucci-ophidia-mini-bag', name: 'Gucci Mini Web Stripe Bag', brand: 'Gucci', image: 'https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/7/6/764960facjt9641_1.jpg?ts=20260506022536', price: 1240, compare: 0, href: '/w/web-str', contain: true },
  { key: 'mini-rowan-crossbody-bag-in-signature-canvas-coach', name: 'Coach Mini Signature Canvas Crossbody', brand: 'Coach', image: 'https://s7d2.scene7.com/is/image/Coach/cw329_imxaq_a0?$desktopProduct$', price: 1180, compare: 0, href: '/w/sig-cross', contain: true },
  { key: 'mini-ysl-vanity-bag-in-lambskin-leather', name: 'Saint Laurent Mini Vanity Bag', brand: 'Saint Laurent', image: 'https://saint-laurent.dam.kering.com/m/595663833628267/Large-7667311EL076195_A.jpg?v=2', price: 1205, compare: 0, href: '/w/vanity-lmb', contain: true },
  { key: 'prada-bonnie-medium-suede-handbag', name: 'Prada Medium Suede Handbag', brand: 'Prada', image: 'https://cdn-images.farfetch-contents.com/24/40/17/58/24401758_54399139_1000.jpg', price: 1220, compare: 0, href: '/w/suede-md', contain: true },
  { key: 'saint-laurent-le-37-leather-bucket-bag', name: 'Saint Laurent Leather Bucket Bag 37', brand: 'Saint Laurent', image: 'https://cdn-images.farfetch-contents.com/19/36/10/54/19361054_54566612_1000.jpg', price: 1340, compare: 0, href: '/w/bucket-37', contain: true },
  { key: 'saint-laurent-le-5-a-7-hobo-bag', name: 'Saint Laurent Hobo Shoulder Bag', brand: 'Saint Laurent', image: 'https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w6413_1.jpg?ts=20260417022558', price: 1260, compare: 0, href: '/w/hobo-sh', contain: true },
  { key: 'saint-laurent-le-5-a-7-hobo-bag-black', name: 'Saint Laurent Hobo Shoulder Bag · Black', brand: 'Saint Laurent', image: 'https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w1000_1.jpg?ts=20250411040514', price: 1280, compare: 0, href: '/w/hobo-sh-blk', contain: true },
  { key: 'saint-laurent-medium-kate-shoulder-bag', name: 'Saint Laurent Medium Chain Shoulder Bag', brand: 'Saint Laurent', image: 'https://cdn-images.farfetch-contents.com/12/51/32/33/12513233_36486715_1000.jpg', price: 1220, compare: 0, href: '/w/chain-sh-md', contain: true },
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
 * Dashboard products allowed in the /bags collection grid: all handbags
 * (regardless of show_on_home) except non-bag categories like electronics,
 * shoes, appliances etc.
 */
export function collectionAdminProducts<T extends { handle: string; title: string; show_on_home: boolean }>(
  products: T[],
  bags: { key: string }[],
): T[] {
  return adminOnlyProducts(products, bags).filter((p) => isHomeHandbag(p));
}
