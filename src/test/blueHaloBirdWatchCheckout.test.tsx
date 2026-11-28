import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BlueHaloBirdWatchPage from '@/pages/BlueHaloBirdWatchPage';
import { buildConfiguredLuxuryCheckoutUrl } from '@/lib/luxuryCheckout';
import { navigateSameTab } from '@/lib/navigateSameTab';

vi.mock('@/lib/luxuryCheckout', () => ({
  buildConfiguredLuxuryCheckoutUrl: vi.fn(),
}));

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

const CHECKOUT_URL = 'https://checkout.luxbagfinds.com/cart/55039149768888:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US';

function renderPage(search = '') {
  return render(
    <MemoryRouter initialEntries={[`/blue-halo-bird-watch-br-129${search}`]}>
      <BlueHaloBirdWatchPage />
    </MemoryRouter>,
  );
}

function checkoutFor(currency: string, country: string) {
  return `https://checkout.luxbagfinds.com/cart/55039149768888:1?checkout&currency=${currency}&country=${country}&checkout%5Bshipping_address%5D%5Bcountry_code%5D=${country}`;
}

describe('blue halo bird watch page', () => {
  beforeEach(() => {
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockReset();
    vi.mocked(navigateSameTab).mockReset();
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue(CHECKOUT_URL);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses the product name as the title and shows the rating without a count', () => {
    renderPage();
    expect(document.title).toBe('Blue Halo Bird Watch BR-129');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Blue Halo Bird Watch BR-129');
    expect(screen.getByText('★★★★★')).toHaveClass('text-[#FACC15]');
    expect(screen.getAllByText(/4\.9\/5/).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/\breviews?\b/i);
    expect(document.body.textContent).not.toMatch(/tiffany|chopard|cartier|chanel/i);
    expect(screen.queryByText(/ages?\s+\d/i)).toBeNull();
  });

  it('opens the wrist close-up first in a carousel', () => {
    renderPage();
    expect(screen.getByRole('img', { name: 'Close-up of the Blue Halo Bird Watch BR-129 dial and navy strap' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Blue Halo Bird Watch BR-129 on a pale blue box' })).toBeNull();
    expect(document.querySelector('[target="_blank"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('img', { name: 'Blue Halo Bird Watch BR-129 on a pale blue box' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('img', { name: 'Blue Halo Bird Watch BR-129 beside its box' })).toBeInTheDocument();
  });

  it('keeps the header and footer free of home and product links', () => {
    renderPage();
    const hrefs = [...document.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['/policies/privacy', '/policies/terms', '/policies/shipping', '/policies/returns']));
    expect(hrefs.some((href) => href === '/' || href === '/home' || href === '/bags' || href === '/ch-25' || href === '/kids-laser-tag-blaster-set')).toBe(false);
  });

  it.each([
    ['', 'USD', 'US', '$129.00', 'Local Shipping US'],
    ['?country=AU', 'AUD', 'AU', '$197.00', 'Local Shipping AU'],
    ['?country=GB', 'GBP', 'GB', '£100.00', 'Local Shipping UK'],
    ['?country=UK', 'GBP', 'GB', '£100.00', 'Local Shipping UK'],
    ['?country=CA', 'CAD', 'CA', '$187.00', 'Local Shipping CA'],
    ['?country=DE', 'USD', 'US', '$129.00', 'Local Shipping US'],
  ])('opens %s checkout in the same tab', async (search, currency, country, price, shipping) => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPage(search);
    expect(screen.getAllByText(price).length).toBeGreaterThan(0);
    expect(screen.getAllByText(shipping).length).toBeGreaterThan(0);
    const buttons = screen.getAllByRole('button', { name: 'Secure Checkout' });
    expect(buttons.length).toBeGreaterThan(1);
    fireEvent.click(buttons[0]);
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalledWith(checkoutFor(currency, country)));
    expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenCalledWith('blue-halo-bird-watch-br-129', 1, currency, country);
    expect(open).not.toHaveBeenCalled();
    expect(document.querySelector('[target="_blank"]')).toBeNull();
  });

  it('opens the sticky add to cart button in the same tab', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0, y: 0, top: -200, left: 0, bottom: -1, right: 0, width: 0, height: 0, toJSON() { return {}; },
    });
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPage();
    const buttons = screen.getAllByRole('button', { name: 'Secure Checkout' });
    expect(buttons.length).toBe(3);
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalledWith(checkoutFor('USD', 'US')));
    expect(open).not.toHaveBeenCalled();
  });
});
