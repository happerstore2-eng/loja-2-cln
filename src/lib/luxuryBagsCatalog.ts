import type { LuxuryProductKey } from '@/lib/luxuryCheckout';
import chanelBag from '@/assets/chanel25black/bag-main.png.asset.json';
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
  image: string;
  price: number;
  compare: number;
  href: string;
  contain?: boolean;
  /** Optional class overrides for the card image (zoom / positioning fixes). */
  imageClass?: string;
}

/** Default image class for bag cards. Individual entries can override via `imageClass`. */
export const DEFAULT_BAG_IMAGE_CLASS = "object-contain p-3";
/** Chanel 25 Mini fotos são um pouco menores — dá um zoom pra igualar. */
const CHANEL_ZOOM = "object-contain scale-125";
/** LV Monogram Boulogne fica um pouco pra cima — empurra pro centro-baixo. */
const BOULOGNE_CENTER = "object-contain p-3 object-[center_62%]";

export const LUXURY_BAGS: LuxuryBag[] = [
  { key: 'chanel-25-mini', name: 'Chanel 25 Mini - Black', image: chanelBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-cart', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-white', name: 'Chanel 25 Mini · White', image: chanelWhiteBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-white', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-silver', name: 'Chanel 25 Mini · Silver', image: chanelSilverBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-silver', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'chanel-25-mini-burgundy', name: 'Chanel 25 Mini · Burgundy', image: chanelBurgundyBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-burgundy', contain: true, imageClass: CHANEL_ZOOM },
  { key: 'lv-neverfull-gm', name: 'Louis Vuitton Neverfull GM · Beige', image: lvBag.url, price: 210, compare: 1100, href: '/lv-neverfull-gm', contain: true },
  { key: 'lv-neverfull-noir', name: 'Louis Vuitton Neverfull MM · Noir Empreinte', image: lvNoirBag.url, price: 280, compare: 3800, href: '/lv-neverfull-noir', contain: true },
  { key: 'lv-boulogne', name: 'Louis Vuitton Monogram Boulogne', image: lvBoulogneBag.url, price: 190, compare: 1875, href: '/lv-boulogne', contain: true, imageClass: BOULOGNE_CENTER },
  { key: 'coach-tabby-20', name: 'Coach Tabby Shoulder 20', image: coachBag, price: 129, compare: 249, href: '/coach-tabby-20', contain: true },
];


