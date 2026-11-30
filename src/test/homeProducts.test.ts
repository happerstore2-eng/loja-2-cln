import { describe, expect, it } from 'vitest';
import { homeVisibleAdminProducts, collectionAdminProducts, isHomeHandbag } from '@/lib/luxuryBagsCatalog';

type Row = { handle: string; title: string; show_on_home: boolean };

const BAGS = [{ key: 'chanel-25-mini-kit' }, { key: 'lv-boulogne' }];

const rows: Row[] = [
  { handle: 'jbl-boombox-4', title: 'JBL Boombox 4 · Blue', show_on_home: false },
  { handle: 'gucci-ophidia-mini-bag', title: 'Gucci Ophidia mini bag', show_on_home: true },
  { handle: 'ysl-heels-bag', title: 'YSL Heels + Handbag Kit', show_on_home: true },
  { handle: 'chanel-25-mini-kit', title: 'Chanel 25 Mini · Black + Earrings (Kit)', show_on_home: true },
  { handle: 'kids-clear-bubble-umbrella', title: 'Kids Clear Bubble Umbrella', show_on_home: true },
  { handle: 'blue-halo-bird-watch-br-129', title: 'TIFFANY & CO. Bird on a Flying Tourbillon', show_on_home: true },
  { handle: 'family-game-projector-gp-59', title: 'Family Game Projector GP-59', show_on_home: true },
  { handle: 'toddler-bee-floor-projector-bp-69', title: 'Toddler Bee Floor Projector BP-69', show_on_home: false },
];

describe('home grid product filter', () => {
  it('keeps the JBL Boombox out of the home grid', () => {
    const visible = homeVisibleAdminProducts(rows, BAGS);
    expect(visible.map((p) => p.handle)).not.toContain('jbl-boombox-4');
  });

  it('shows dashboard bags flagged for home', () => {
    const visible = homeVisibleAdminProducts(rows, BAGS);
    expect(visible.map((p) => p.handle)).toContain('gucci-ophidia-mini-bag');
  });

  it('leaves kit bundles to their own home section', () => {
    const visible = homeVisibleAdminProducts(rows, BAGS);
    expect(visible.map((p) => p.handle)).not.toContain('ysl-heels-bag');
    expect(visible.map((p) => p.handle)).not.toContain('chanel-25-mini-kit');
  });

  it('keeps umbrellas, watches, and shoes off the home grid', () => {
    const visible = homeVisibleAdminProducts(rows, BAGS);
    expect(visible.map((p) => p.handle)).not.toContain('kids-clear-bubble-umbrella');
    expect(visible.map((p) => p.handle)).not.toContain('blue-halo-bird-watch-br-129');
    expect(visible.map((p) => p.handle)).not.toContain('family-game-projector-gp-59');
    expect(visible.map((p) => p.handle)).not.toContain('toddler-bee-floor-projector-bp-69');
    expect(isHomeHandbag({ handle: 'toddler-bee-floor-projector-bp-69', title: 'Toddler Bee Floor Projector BP-69' })).toBe(false);
    expect(homeVisibleAdminProducts(
      [{ handle: 'toddler-bee-floor-projector-bp-69', title: 'Toddler Bee Floor Projector BP-69', show_on_home: true }],
      BAGS,
    )).toEqual([]);
    expect(isHomeHandbag({ handle: 'ysl-heels-bag', title: 'YSL Heels + Handbag Kit' })).toBe(false);
    expect(isHomeHandbag({ handle: 'gucci-ophidia-mini-bag', title: 'Gucci Ophidia mini bag' })).toBe(true);
  });
});

describe('/bags collection filter', () => {
  it('keeps standalone landing-page products (JBL) out of the bag collection', () => {
    const visible = collectionAdminProducts(rows, BAGS);
    expect(visible.map((p) => p.handle)).not.toContain('jbl-boombox-4');
    expect(visible.map((p) => p.handle)).not.toContain('toddler-bee-floor-projector-bp-69');
  });

  it('still lists every bag product flagged as visible', () => {
    const visible = collectionAdminProducts(rows, BAGS);
    expect(visible.map((p) => p.handle)).toContain('gucci-ophidia-mini-bag');
    expect(visible.map((p) => p.handle)).toContain('ysl-heels-bag');
  });
});
