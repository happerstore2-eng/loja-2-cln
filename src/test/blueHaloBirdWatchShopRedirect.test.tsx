import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BlueHaloBirdWatchPage from '@/pages/BlueHaloBirdWatchPage';
import BlueHaloBirdWatchShopRedirect from '@/pages/BlueHaloBirdWatchShopRedirect';
import { buildConfiguredLuxuryCheckoutUrl } from '@/lib/luxuryCheckout';
import { navigateSameTab } from '@/lib/navigateSameTab';

vi.mock('@/lib/luxuryCheckout', () => ({
  buildConfiguredLuxuryCheckoutUrl: vi.fn(),
}));

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

const CHECKOUT_URL = 'https://checkout.luxbagfinds.com/cart/55039149768888:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US';

function renderShop(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/shop/blue-halo-bird-watch-br-129" element={<BlueHaloBirdWatchShopRedirect />} />
        <Route path="/shop/:handle" element={<div>generic shop add to cart</div>} />
        <Route path="/blue-halo-bird-watch-br-129" element={<BlueHaloBirdWatchPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function checkoutFor(currency: string, country: string) {
  return `https://checkout.luxbagfinds.com/cart/55039149768888:1?checkout&currency=${currency}&country=${country}&checkout%5Bshipping_address%5D%5Bcountry_code%5D=${country}`;
}

describe('shop bird watch redirect', () => {
  beforeEach(() => {
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockReset();
    vi.mocked(navigateSameTab).mockReset();
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue(CHECKOUT_URL);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['?country=US', 'USD', 'US', '$129.00', 'Local Shipping US'],
    ['?country=AU', 'AUD', 'AU', '$197.00', 'Local Shipping AU'],
    ['?country=GB', 'GBP', 'GB', '£100.00', 'Local Shipping UK'],
    ['?country=CA', 'CAD', 'CA', '$187.00', 'Local Shipping CA'],
  ])('sends /shop with %s straight to the isolated checkout', async (search, currency, country, price, shipping) => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderShop(`/shop/blue-halo-bird-watch-br-129${search}`);
    expect(screen.queryByText(/add to cart/i)).toBeNull();
    expect(screen.queryByText('generic shop add to cart')).toBeNull();
    expect(screen.getAllByText(price).length).toBeGreaterThan(0);
    expect(screen.getAllByText(shipping).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Secure Checkout' }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('button', { name: 'Secure Checkout' })[0]);
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalledWith(checkoutFor(currency, country)));
    expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenCalledWith('blue-halo-bird-watch-br-129', 1, currency, country);
    expect(open).not.toHaveBeenCalled();
    expect(document.querySelector('[target="_blank"]')).toBeNull();
  });

  it('leaves every other shop handle on the generic product page', () => {
    renderShop('/shop/kids-clear-bubble-umbrella');
    expect(screen.getByText('generic shop add to cart')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Secure Checkout' })).toBeNull();
  });
});
