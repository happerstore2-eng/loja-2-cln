import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import KidsLaserTagBlasterSetPage from '@/pages/KidsLaserTagBlasterSetPage';
import { buildConfiguredLuxuryCheckoutUrl } from '@/lib/luxuryCheckout';
import { navigateSameTab } from '@/lib/navigateSameTab';

vi.mock('@/lib/luxuryCheckout', () => ({
  buildConfiguredLuxuryCheckoutUrl: vi.fn(),
}));

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

const CHECKOUT_URL = 'https://checkout.luxbagfinds.com/cart/55030919758008:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US';

function renderPage(search = '') {
  return render(
    <MemoryRouter initialEntries={[`/kids-laser-tag-blaster-set${search}`]}>
      <KidsLaserTagBlasterSetPage />
    </MemoryRouter>,
  );
}

describe('kids laser tag checkout navigation', () => {
  beforeEach(() => {
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockReset();
    vi.mocked(navigateSameTab).mockReset();
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue(CHECKOUT_URL);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['main buy button', 'Get Yours Before Christmas — $59'],
    ['sticky add to cart button', 'Add to Cart — $59'],
  ])('opens checkout in the same tab from the %s', async (_name, label) => {
    if (label.startsWith('Add to Cart')) {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
        x: 0, y: 0, top: -200, left: 0, bottom: -1, right: 0, width: 0, height: 0, toJSON() { return {}; },
      });
    }
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPage();
    fireEvent.click(screen.getAllByRole('button', { name: label })[0]);
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalledWith(CHECKOUT_URL));
    expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenCalledWith('kids-laser-tag-blaster-set', 1, 'USD', 'US');
    expect(open).not.toHaveBeenCalled();
  });

  it('prices Australia from the $59 tier and keeps the configured variant in the same tab', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPage('?country=AU');
    expect(screen.getAllByText('Local Shipping AU').length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('button', { name: 'Get Yours Before Christmas — $91' })[0]);
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalled());
    expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenCalledWith('kids-laser-tag-blaster-set', 1, 'AUD', 'AU');
    const url = vi.mocked(navigateSameTab).mock.calls[0][0];
    expect(url).toContain('/cart/55030919758008:1');
    expect(url).toContain('currency=AUD');
    expect(url).toContain('country=AU');
    expect(url).toContain('checkout&');
    expect(open).not.toHaveBeenCalled();
  });
});
