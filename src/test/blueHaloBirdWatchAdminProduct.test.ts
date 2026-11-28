import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(path.resolve('drizzle/migrations/0008_register_blue_halo_bird_watch_admin_product.sql'), 'utf8');

describe('blue halo bird watch admin product registration', () => {
  it('inserts one admin_products row and does not touch the checkout variant', () => {
    expect(sql).toContain("INSERT INTO public.admin_products");
    expect(sql).toContain("'blue-halo-bird-watch-br-129'");
    expect(sql).toContain("'Blue Halo Bird Watch BR-129'");
    expect(sql).toContain('129.00');
    expect(sql).toContain("'/assets/blue-halo-bird-watch/blue-halo-bird-watch-3.jpg'");
    expect(sql).toContain("'/assets/blue-halo-bird-watch/blue-halo-bird-watch-1.jpg'");
    expect(sql).toContain("'/assets/blue-halo-bird-watch/blue-halo-bird-watch-2.jpg'");
    expect(sql.indexOf('blue-halo-bird-watch-3.jpg')).toBeLessThan(sql.indexOf('blue-halo-bird-watch-1.jpg'));
    expect(sql.indexOf('blue-halo-bird-watch-1.jpg')).toBeLessThan(sql.indexOf('blue-halo-bird-watch-2.jpg'));
    expect(sql).toContain('WHERE NOT EXISTS');
    expect(sql).not.toContain('checkout_configs');
    expect(sql).not.toContain('55039149768888');
    expect(sql.toLowerCase()).not.toMatch(/tiffany|chopard|cartier|chanel/);
  });
});
