import { describe, expect, it } from 'vitest';
import { convertPrice } from '@/lib/currency';
import { applyAdminOverrides } from '@/lib/luxuryBagsCatalog';
import { homeBagCardImage } from '@/lib/catalogImages';
import {
  findPublishedProduct,
  galleryFromAdmin,
  presentPublishedProduct,
  storefrontUnitPriceLabel,
} from '@/lib/publishedProduct';
import type { AdminProduct } from '@/lib/adminProducts';

function row(partial: Partial<AdminProduct> & Pick<AdminProduct, 'handle'>): AdminProduct {
  return {
    id: partial.handle,
    handle: partial.handle,
    title: partial.title ?? 'Untitled',
    vendor: partial.vendor ?? null,
    description: partial.description ?? null,
    price: partial.price ?? 0,
    compare_at: partial.compare_at ?? null,
    images: partial.images ?? [],
    cost: null,
    review_slot_key: null,
    show_on_home: partial.show_on_home ?? true,
    sort_order: 0,
    created_at: '',
    updated_at: '',
  };
}

describe('published admin product on the storefront', () => {
  const fallback = {
    title: 'Chanel 25 Mini - Black',
    vendor: 'Chanel',
    description: 'The icon, reimagined.',
    price: 349,
    compareAt: 6900,
    images: ['/gallery/hero.jpg', '/gallery/side.jpg', '/gallery/back.jpg'],
  };

  it('replaces title, price, description and compare with the saved row', () => {
    const view = presentPublishedProduct(row({
      handle: 'chanel-25-mini',
      title: 'Chanel Edited In Admin',
      vendor: 'Chanel',
      description: 'Published from the product editor.',
      price: 249,
      compare_at: 4200,
      images: ['/gallery/hero.jpg'],
    }), fallback);

    expect(view.title).toBe('Chanel Edited In Admin');
    expect(view.description).toBe('Published from the product editor.');
    expect(view.price).toBe(249);
    expect(view.compareAt).toBe(4200);
    expect(view.images[0]).toBe('/gallery/hero.jpg');
    expect(view.images.slice(1)).toEqual(['/gallery/side.jpg', '/gallery/back.jpg']);
  });

  it('keeps the designed copy and gallery when those admin fields are empty', () => {
    const view = presentPublishedProduct(row({
      handle: 'louis-vuitton-alma-bb-bag',
      title: 'Louis Vuitton Alma BB Bag',
      description: '   ',
      price: 229,
      images: [],
    }), {
      ...fallback,
      title: 'Louis Vuitton Alma BB Bag',
      description: 'A structured dome with a firm base.',
      price: 229,
      images: ['/assets/alma-bb-main.jpg', '/assets/alma-bb-front-view.png'],
    });

    expect(view.description).toBe('A structured dome with a firm base.');
    expect(view.images).toEqual(['/assets/alma-bb-main.jpg', '/assets/alma-bb-front-view.png']);
    expect(view.price).toBe(229);
  });

  it('uses a published gallery when the editor saved more than the hero', () => {
    expect(galleryFromAdmin(
      ['/new/1.jpg', '/new/2.jpg'],
      ['/old/1.jpg', '/old/2.jpg', '/old/3.jpg'],
    )).toEqual(['/new/1.jpg', '/new/2.jpg']);
  });

  it('resolves home kit colour keys to the admin row', () => {
    const products = [
      row({ handle: 'chanel-25-mini-white', title: 'Chanel 25 Mini · White', price: 249, compare_at: 6900 }),
      row({ handle: 'coach-tabby-20', title: 'Coach Tabby Shoulder 20', price: 300, compare_at: 349 }),
    ];
    expect(findPublishedProduct(products, 'chanel-25-mini-white-kit')?.price).toBe(249);
    expect(findPublishedProduct(products, 'coach-tabby')?.price).toBe(300);

    const [white, coach] = applyAdminOverrides([
      { key: 'chanel-25-mini-white-kit', name: 'White', brand: 'Chanel', price: 349, compare: 6900, image: '/old.png' },
      { key: 'coach-tabby-20', name: 'Tabby', brand: 'Coach', price: 155, compare: 349, image: '/tabby.png' },
    ], products);

    expect(white.price).toBe(249);
    expect(white.name).toBe('Chanel 25 Mini · White');
    expect(coach.price).toBe(300);
  });

  it('prices an edited USD amount and keeps measured prices when the base is unchanged', () => {
    expect(storefrontUnitPriceLabel({
      handle: 'chanel-25-mini',
      usd: 249,
      currency: 'USD',
      country: 'US',
    })).toBe('$249.00');
    expect(storefrontUnitPriceLabel({
      handle: 'chanel-25-mini',
      usd: 349,
      currency: 'USD',
      country: 'US',
    })).toBe('$349.00');
    expect(storefrontUnitPriceLabel({
      handle: 'chanel-25-mini',
      usd: 249,
      currency: 'GBP',
      country: 'GB',
    })).toBe(`£${convertPrice(249, 'GBP').toFixed(2)}`);

    expect(storefrontUnitPriceLabel({
      handle: 'louis-vuitton-alma-bb-bag',
      usd: 229,
      currency: 'USD',
      country: 'GB',
    })).toBe('£178.00');
    expect(storefrontUnitPriceLabel({
      handle: 'louis-vuitton-alma-bb-bag',
      usd: 199,
      currency: 'USD',
      country: 'GB',
    })).not.toBe('£178.00');

    expect(storefrontUnitPriceLabel({
      handle: 'coach-tabby-20',
      usd: 155,
      currency: 'GBP',
      country: 'GB',
    })).toBe('£179.00');
    expect(storefrontUnitPriceLabel({
      handle: 'coach-tabby-20',
      usd: 300,
      currency: 'USD',
      country: 'US',
    })).toBe('$300.00');

    expect(storefrontUnitPriceLabel({
      handle: 'blue-halo-bird-watch-br-129',
      usd: 129,
      currency: 'USD',
      country: 'GB',
    })).toBe('£100.00');
    expect(storefrontUnitPriceLabel({
      handle: 'blue-halo-bird-watch-br-129',
      usd: 149,
      currency: 'GBP',
      country: 'GB',
    })).toBe(`£${convertPrice(149, 'GBP').toFixed(2)}`);
  });

  it('keeps the Alma BB home card on the second image', () => {
    expect(homeBagCardImage({
      handle: 'louis-vuitton-alma-bb-bag',
      images: ['/assets/alma-bb-main.jpg', '/assets/alma-bb-front-view.png'],
    })).toEqual({ src: '/assets/alma-bb-front-view.png', fixed: true });
  });
});
