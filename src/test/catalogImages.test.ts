import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { catalogImageUrl, homeBagCardImage } from '@/lib/catalogImages';

const sql = readFileSync(path.resolve('drizzle/migrations/0014_home_bags_and_working_images.sql'), 'utf8');

describe('catalog image urls', () => {
  it('rewrites Lovable preview paths to the public asset path', () => {
    expect(catalogImageUrl('/__l5e/assets-v1/2904b5fc-2a42-4c39-af54-280992ce7876/bag-main.png'))
      .toBe('/assets/2904b5fc-2a42-4c39-af54-280992ce7876/bag-main.png');
  });

  it('hosts the Celine and Pochette photos the browser cannot load from the brand CDN', () => {
    expect(catalogImageUrl('https://image.celine.com/asset/9154eb06-393a-40e5-9061-e4fad7e57542/187363BFN-04LU_1_LIB.jpg?V2&im=Resize=(1440)'))
      .toBe('/assets/celine-classique-triomphe.jpg');
    expect(catalogImageUrl('https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM2_Front%20view.png?wid=1090&hei=1090'))
      .toBe('/assets/lv-pochette-felicie-front.png');
  });

  it('leaves the Alma BB hero on images[0]', () => {
    expect(catalogImageUrl('/assets/alma-bb-main.jpg')).toBe('/assets/alma-bb-main.jpg');
  });
});

describe('home card image', () => {
  const almaImages = [
    '/assets/alma-bb-main.jpg',
    'https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM2_Front%20view.png?wid=1090&hei=1090',
  ];

  it('pins Louis Vuitton Alma BB to the hosted second image on the home card', () => {
    expect(homeBagCardImage({ handle: 'louis-vuitton-alma-bb-bag', images: almaImages })).toEqual({
      src: '/assets/alma-bb-front-view.png',
      fixed: true,
    });
  });

  it('keeps every other bag on its first image', () => {
    expect(homeBagCardImage({
      handle: 'gucci-ophidia-mini-bag',
      images: ['https://example.com/1.jpg', 'https://example.com/2.jpg'],
    })).toEqual({ src: 'https://example.com/1.jpg', fixed: false });
  });
});

describe('home bags migration', () => {
  it('hides the umbrella and repairs broken image urls without reordering Alma BB', () => {
    expect(sql).toContain("handle = 'kids-clear-bubble-umbrella'");
    expect(sql).toContain('show_on_home = false');
    expect(sql).toContain("'/__l5e/assets-v1/'");
    expect(sql).toContain("'/assets/'");
    expect(sql).toContain("'/assets/celine-classique-triomphe.jpg'");
    expect(sql).toContain("'/assets/lv-pochette-felicie-front.png'");
    expect(sql).toContain("'/assets/alma-bb-front-view.png'");
    expect(sql).toContain("images->>0 = '/assets/alma-bb-main.jpg'");
    expect(sql).toContain("images->>1 = '/assets/alma-bb-front-view.png'");
    expect(sql).toContain('jsonb_array_length(images) = 8');
    expect(sql).not.toMatch(/price\s*=/);
  });
});
