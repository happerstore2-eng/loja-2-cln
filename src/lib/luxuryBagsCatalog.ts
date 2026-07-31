import type { LuxuryProductKey } from '@/lib/luxuryCheckout';
import chanelBag from '@/assets/chanel25black/image-223.png.asset.json';
import chanelWhiteBag from '@/assets/chanel25white/bag-main.png.asset.json';
import chanelSilverBag from '@/assets/chanel25silver/bag-main.png.asset.json';
import chanelBurgundyBag from '@/assets/chanel25burgundy/bag-main.png.asset.json';
import lvBag from '@/assets/lv-neverfull/bag-main.png.asset.json';
import lvNoirBag from '@/assets/lv-neverfull-noir/bag-main.png.asset.json';
import coachBag from '@/assets/coach-tabby/bag-main-grey.jpg';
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
export const BAG_IMAGE_BLEND = "mix-blend-multiply";

/** Chanel 25 Mini fotos são um pouco menores — zoom sutil com base alinhada. */
export const CHANEL_ZOOM = "object-contain scale-110 origin-bottom object-bottom";
/** Louis Vuitton Boulogne — foto vem levemente menor; leve zoom pra padronizar a base. */
export const LV_BOULOGNE_ZOOM = "object-contain scale-105 origin-bottom object-bottom";
/** Coach Tabby — imagem menor que as demais; zoom leve com base alinhada. */
export const COACH_ZOOM = "object-contain scale-110 origin-bottom object-bottom";

export const LUXURY_BAGS: LuxuryBag[] = [
  { key: 'chanel-25-mini', name: 'Chanel 25 Mini - Black', brand: 'Chanel', image: chanelBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-cart', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-white', name: 'Chanel 25 Mini · White', brand: 'Chanel', image: chanelWhiteBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-white', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-silver', name: 'Chanel 25 Mini · Silver', brand: 'Chanel', image: chanelSilverBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-silver', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-burgundy', name: 'Chanel 25 Mini · Burgundy', brand: 'Chanel', image: chanelBurgundyBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-burgundy', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'lv-neverfull-gm', name: 'Louis Vuitton Neverfull GM · Beige', brand: 'Louis Vuitton', image: lvBag.url, price: 210, compare: 1100, href: '/lv-neverfull-gm', contain: true },
  { key: 'lv-neverfull-noir', name: 'Louis Vuitton Neverfull MM · Noir Empreinte', brand: 'Louis Vuitton', image: lvNoirBag.url, price: 280, compare: 3800, href: '/lv-neverfull-noir', contain: true },
  { key: 'lv-boulogne', name: 'Louis Vuitton Monogram Boulogne', brand: 'Louis Vuitton', image: lvBoulogneBag.url, price: 190, compare: 1875, href: '/lv-boulogne', contain: true, imageClass: LV_BOULOGNE_ZOOM },
  { key: 'coach-tabby-20', name: 'Coach Tabby Shoulder 20', brand: 'Coach', image: coachBag, price: 129, compare: 249, href: '/coach-tabby-20', contain: true, imageClass: COACH_ZOOM },
];


