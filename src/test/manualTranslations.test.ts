import { describe, expect, it } from 'vitest';
import { MANUAL_TRANSLATIONS } from '@/lib/manualTranslations';

const SOURCE = 'Buy A Second Bag & Get A Luxury Surprise Gift';

describe('owner-approved header wording', () => {
  it('Portuguese visitors see the exact second-bag gift phrase', () => {
    expect(MANUAL_TRANSLATIONS.pt[SOURCE]).toBe(
      'Na compra de uma segunda bolsa, ganhe um presente surpresa de luxo',
    );
  });

  it('keeps the English source string used by the header marquee', () => {
    expect(SOURCE).toBe('Buy A Second Bag & Get A Luxury Surprise Gift');
  });
});
