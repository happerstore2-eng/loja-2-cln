import { describe, expect, it } from 'vitest';
import { LUXURY_BAGS } from '@/lib/luxuryBagsCatalog';
import { WHOP_BAGS } from '@/lib/whopBags';
import { WHITE_BAGS } from '@/lib/whiteBags';

describe('one-time handbag price increase', () => {
  it('adds exactly 120 USD to all non-Chanel bags', () => {
    const previous: Record<string, number> = {
      'lv-neverfull-gm': 210, 'lv-neverfull-noir': 280, 'lv-boulogne': 190,
      'coach-tabby-26-brown': 220, 'ysl-heels-bag': 289,
      'medium-le-city-bag-in-black-balenciaga': 340,
      'celine-classique-triomphe-bag-in-natural-calfskin-leather': 290,
      'gucci-dionysus-super-mini-supreme-bag': 210, 'gucci-ophidia-mini-bag': 240,
      'louis-vuitton-pochette-felicie': 210,
      'mini-rowan-crossbody-bag-in-signature-canvas-coach': 180,
      'mini-ysl-vanity-bag-in-lambskin-leather': 205,
      'prada-bonnie-medium-suede-handbag': 220,
      'saint-laurent-le-37-leather-bucket-bag': 340,
      'saint-laurent-le-5-a-7-hobo-bag': 260,
      'saint-laurent-le-5-a-7-hobo-bag-black': 280,
      'saint-laurent-medium-kate-shoulder-bag': 220,
    };
    for (const [key, price] of Object.entries(previous)) {
      expect(WHOP_BAGS.find(b => b.catalogKey === key)?.price, key).toBe(price + 120);
      const luxuryKey = key === 'coach-tabby' ? 'coach-tabby-20' : key;
      const luxury = LUXURY_BAGS.find(b => b.key === luxuryKey);
      if (luxury) expect(luxury.price, luxuryKey).toBe(price + 120);
      for (const white of WHITE_BAGS.filter(b => b.checkoutKey === luxuryKey)) {
        expect(white.price, white.slug).toBe(price + 120);
      }
    }
  });

  it('keeps Chanel 25 Mini and its kits at 349 USD', () => {
    const chanel = [...LUXURY_BAGS.filter(b => b.key.startsWith('chanel-25')),
      ...WHOP_BAGS.filter(b => b.catalogKey.startsWith('chanel-25'))];
    expect(chanel).toHaveLength(8);
    for (const bag of chanel) expect(bag.price).toBe(349);
    // Legacy white-label aliases retain their pre-existing exempt prices.
    expect(WHITE_BAGS.filter(b => b.checkoutKey.startsWith('chanel-25')).map(b => b.price)).toEqual([349, 349]);
  });
});
describe('Alma BB owner price', () => {
  it('sells for US$242', () => {
    expect(WHOP_BAGS.find(b => b.catalogKey === 'louis-vuitton-alma-bb-bag')?.price).toBe(242);
  });
});
describe('Coach Tabby 20 owner price', () => {
  it('sells for US$155 on every listing that uses its checkout', () => {
    expect(WHOP_BAGS.find(b => b.catalogKey === 'coach-tabby')?.price).toBe(155);
    expect(LUXURY_BAGS.find(b => b.key === 'coach-tabby-20')?.price).toBe(155);
    expect(WHITE_BAGS.filter(b => b.checkoutKey === 'coach-tabby-20').map(b => b.price)).toEqual([155]);
  });
});
