import { describe, expect, it } from 'vitest';
import { localShippingLabel } from '@/components/LocalShippingLabel';
import { readGeoCountry, shippingCountryName } from '@/lib/geoCountry';
import { formatTierDisplay, tierAmount, tierQuote, withCheckoutLocale } from '@/lib/geoPriceTiers';

describe('geo country', () => {
  it('prefers the country query, then the cookie, then the US', () => {
    expect(readGeoCountry('?country=au', 'panthari_geo=CA')).toBe('AU');
    expect(readGeoCountry('?country=UK', '')).toBe('GB');
    expect(readGeoCountry('', 'panthari_geo=CA')).toBe('CA');
    expect(readGeoCountry('?country=DE', 'panthari_geo=AU')).toBe('DE');
    expect(readGeoCountry('', '')).toBe('US');
  });

  it('labels US, UK, AU and CA, and falls back to US', () => {
    expect(shippingCountryName('US')).toBe('US');
    expect(shippingCountryName('GB')).toBe('UK');
    expect(shippingCountryName('UK')).toBe('UK');
    expect(shippingCountryName('AU')).toBe('AU');
    expect(shippingCountryName('CA')).toBe('CA');
    expect(shippingCountryName('DE')).toBe('US');
    expect(localShippingLabel('DE')).toBe('Local Shipping US');
    expect(localShippingLabel('GB')).toBe('Local Shipping UK');
    expect(localShippingLabel('AU')).toBe('Local Shipping AU');
    expect(localShippingLabel('CA')).toBe('Local Shipping CA');
  });
});

describe('$59 geo price tier', () => {
  it('uses the owner table and leaves other prices without a tier', () => {
    expect(tierQuote(59, 'US')).toMatchObject({ currency: 'USD', amount: 59, country: 'US' });
    expect(tierQuote(59, 'AU')).toMatchObject({ currency: 'AUD', amount: 91, country: 'AU' });
    expect(tierQuote(59, 'GB')).toMatchObject({ currency: 'GBP', amount: 46, symbol: '£', country: 'GB' });
    expect(tierQuote(59, 'UK')).toMatchObject({ currency: 'GBP', amount: 46, country: 'GB' });
    expect(tierQuote(59, 'CA')).toMatchObject({ currency: 'CAD', amount: 86, country: 'CA' });
    expect(tierQuote(59, 'DE')).toMatchObject({ currency: 'USD', amount: 59, country: 'US' });
    expect(tierQuote(89, 'AU')).toBeNull();
    expect(formatTierDisplay(89, 'AU')).toBeNull();
  });

  it('scales compare-at prices in proportion to the local sale price', () => {
    expect(tierAmount(199, 'AU', 59)).toBe(306.93);
    expect(tierAmount(199, 'GB', 59)).toBe(155.15);
    expect(tierAmount(199, 'CA', 59)).toBe(290.07);
    expect(tierAmount(159, 'AU', 59)).toBe(245.24);
    expect(formatTierDisplay(59, 'AU', 59, 0)).toBe('$91');
    expect(formatTierDisplay(59, 'GB', 59, 0)).toBe('£46');
    expect(formatTierDisplay(59, 'CA', 59, 0)).toBe('$86');
  });

  it('forces checkout currency and country without dropping the bare checkout flag or the variant', () => {
    const url = withCheckoutLocale(
      'https://checkout.luxbagfinds.com/cart/55030919758008:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US',
      'AU',
      'AUD',
    );
    expect(url).toBe('https://checkout.luxbagfinds.com/cart/55030919758008:1?checkout&currency=AUD&country=AU&checkout%5Bshipping_address%5D%5Bcountry_code%5D=AU');
  });
});
