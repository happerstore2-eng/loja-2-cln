import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(path.resolve('drizzle/migrations/0009_set_louis_vuitton_alma_bb_price_189.sql'), 'utf8');

describe('Louis Vuitton Alma BB Bag USD price', () => {
  it('sets the original handle and the five TTK copies to 189.00', () => {
    expect(sql).toContain('UPDATE public.admin_products');
    expect(sql).toContain('SET price = 189.00');
    for (const handle of [
      'louis-vuitton-alma-bb-bag',
      'lv-bb-ttk-1',
      'lv-bb-ttk-2',
      'lv-bb-ttk-3',
      'lv-bb-ttk-4',
      'lv-bb-ttk-5',
    ]) {
      expect(sql).toContain(`'${handle}'`);
    }
    expect(sql).toContain("title = 'Louis Vuitton Alma BB Bag'");
    expect(sql).toContain('updated_count <> 6');
    expect(sql).not.toMatch(/update\s+public\.checkout_configs/i);
    expect(sql).not.toMatch(/update\s+public\.checkout_prices/i);
    expect(sql).not.toContain('louis-vuitton-pochette-felicie');
  });
});
