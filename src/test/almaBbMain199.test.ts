import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(path.resolve('drizzle/migrations/0011_set_alma_bb_main_image_and_price_199.sql'), 'utf8');

describe('Alma BB /s page hero and USD 199', () => {
  it('updates only louis-vuitton-alma-bb-bag and keeps the old gallery behind the new hero', () => {
    expect(sql).toContain("handle = 'louis-vuitton-alma-bb-bag'");
    expect(sql).toContain('price = 199.00');
    expect(sql).toContain("'/assets/alma-bb-main.jpg'");
    expect(sql).toContain('jsonb_array_length(images) = 8');
    expect(sql).toContain('lv-bb-ttk-1');
    expect(sql).toContain('price = 189.00');
    expect(sql).not.toMatch(/update\s+public\.checkout_prices/i);
    expect(sql).not.toContain('lv-bb-ttk-1\'\n    AND title');
  });
});
