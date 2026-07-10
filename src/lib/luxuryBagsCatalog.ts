import type { LuxuryProductKey } from '@/lib/luxuryCheckout';
import chanelBag from '@/assets/chanel25black/bag-main.png.asset.json';
import chanelWhiteBag from '@/assets/chanel25white/bag-main.png.asset.json';
import chanelSilverBag from '@/assets/chanel25silver/bag-main.png.asset.json';
import chanelBurgundyBag from '@/assets/chanel25burgundy/bag-main.png.asset.json';
import lvBag from '@/assets/lv-neverfull/bag-main.png.asset.json';
import lvNoirBag from '@/assets/lv-neverfull-noir/bag-main.png.asset.json';
import coachBag from '@/assets/coach-tabby/bag-main.png.asset.json';
import lvBoulogneBag from '@/assets/lv-boulogne/bag-main.png.asset.json';

export interface LuxuryBag {
  key: LuxuryProductKey;
  name: string;
  image: string;
  price: number;
  compare: number;
  href: string;
  contain?: boolean;
}

export const LUXURY_BAGS: LuxuryBag[] = [
  { key: 'chanel-25-mini', name: 'Chanel 25 Mini', image: chanelBag.url, price: 249, compare: 6900, href: '/chanel-25-mini', contain: true },
  { key: 'chanel-25-mini-white', name: 'Chanel 25 Mini · White', image: chanelWhiteBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-white', contain: true },
  { key: 'chanel-25-mini-silver', name: 'Chanel 25 Mini · Silver', image: chanelSilverBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-silver', contain: true },
  { key: 'chanel-25-mini-burgundy', name: 'Chanel 25 Mini · Burgundy', image: chanelBurgundyBag.url, price: 249, compare: 6900, href: '/chanel-25-mini-burgundy', contain: true },
  { key: 'lv-neverfull-gm', name: 'Louis Vuitton Neverfull GM · Beige', image: lvBag.url, price: 210, compare: 1100, href: '/lv-neverfull-gm', contain: true },
  { key: 'lv-neverfull-noir', name: 'Louis Vuitton Neverfull MM · Noir Empreinte', image: lvNoirBag.url, price: 280, compare: 3800, href: '/lv-neverfull-noir', contain: true },
  { key: 'lv-boulogne', name: 'Louis Vuitton Monogram Boulogne', image: lvBoulogneBag.url, price: 190, compare: 1875, href: '/lv-boulogne', contain: true },
  { key: 'coach-tabby-20', name: 'Coach Tabby Shoulder 20', image: coachBag.url, price: 129, compare: 249, href: '/coach-tabby-20', contain: true },
];

