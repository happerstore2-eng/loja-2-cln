import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Toaster } from '@/components/ui/sonner';
import type { AdminProduct } from '@/lib/adminProducts';
import { fetchAdminProductsAll } from '@/lib/adminProducts';
import { clearPublishedCatalogCache } from '@/hooks/usePublishedCatalog';
import FamilyGameProjectorPage from '@/pages/FamilyGameProjectorPage';
import { buildFamilyGameProjectorCheckoutUrl } from '@/lib/familyGameProjectorCheckout';
import { PROJECTOR_GAMES, PROJECTOR_PACKS, PROJECTOR_UPSELLS } from '@/lib/familyGameProjectorOffer';
import { navigateSameTab } from '@/lib/navigateSameTab';

vi.mock('@/lib/adminProducts', async () => {
  const actual = await vi.importActual<typeof import('@/lib/adminProducts')>('@/lib/adminProducts');
  return {
    ...actual,
    fetchAdminProductsAll: vi.fn().mockResolvedValue([]),
    fetchAdminProductsPublic: vi.fn().mockResolvedValue([]),
    fetchAdminProductByHandle: vi.fn().mockResolvedValue(null),
  };
});

vi.mock('@/lib/familyGameProjectorCheckout', () => ({
  buildFamilyGameProjectorCheckoutUrl: vi.fn(),
}));

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

const CHECKOUT_URL = 'https://checkout.luxbagfinds.com/cart/55063961338040:1?checkout&currency=USD&country=US';

function renderPage(search = '') {
  return render(
    <MemoryRouter initialEntries={[`/family-game-projector-gp-59${search}`]}>
      <Toaster />
      <FamilyGameProjectorPage />
    </MemoryRouter>,
  );
}

describe('family game projector page', () => {
  beforeEach(() => {
    clearPublishedCatalogCache();
    vi.mocked(fetchAdminProductsAll).mockReset();
    vi.mocked(fetchAdminProductsAll).mockResolvedValue([]);
    vi.mocked(buildFamilyGameProjectorCheckoutUrl).mockReset();
    vi.mocked(navigateSameTab).mockReset();
    vi.mocked(buildFamilyGameProjectorCheckoutUrl).mockResolvedValue(CHECKOUT_URL);
    HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  it('follows the landing section order and leaves out reviews', () => {
    renderPage();
    expect(document.title).toBe('Family Game Projector GP-59');
    expect([...document.querySelectorAll('[data-gp59]')].map((node) => node.getAttribute('data-gp59'))).toEqual([
      'ticker-top', 'buy', 'meet', 'games', 'setup', 'why', 'box', 'faq', 'ticker-mid', 'final',
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Family Game Projector GP-59' })).toBeInTheDocument();
    expect(screen.getAllByText(/4\.9\/5/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/reviews/i)).toBeNull();
    expect(screen.queryByText(/what families are saying/i)).toBeNull();
    expect(screen.queryByText(/joy\s*beam/i)).toBeNull();
    expect(document.body.textContent).not.toMatch(/joy\s*beam/i);
    expect(document.querySelectorAll('video')).toHaveLength(4);
    PROJECTOR_GAMES.forEach((game, index) => {
      const video = document.querySelectorAll('video')[index];
      expect(video).toHaveAttribute('src', game.video);
      expect(video).toHaveAttribute('autoplay');
      expect(video).toHaveAttribute('loop');
      expect(video.muted).toBe(true);
    });
  });

  it('keeps the header and footer free of home and product links', () => {
    renderPage();
    const hrefs = [...document.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['/policies/privacy', '/policies/terms', '/policies/shipping', '/policies/returns']));
    expect(hrefs.some((href) => href === '/' || href === '/home' || href === '/bags' || href === '/ch-25' || href === '/shop')).toBe(false);
    expect(document.querySelector('[target="_blank"]')).toBeNull();
  });

  it('swipes the gallery and outlines the active thumbnail', () => {
    renderPage();
    expect(screen.getAllByRole('img', { name: 'Family Game Projector GP-59 gift packaging' })[0]).toBeInTheDocument();
    const thumbs = screen.getAllByRole('button', { name: /View photo/ });
    expect(thumbs).toHaveLength(4);
    expect(thumbs[0].style.outline).toContain('#1E9BF0');
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(screen.getByRole('img', { name: 'Family Game Projector GP-59 retail box' })).toBeInTheDocument();
    expect(thumbs[1].style.outline).toContain('#1E9BF0');
  });

  it('updates the total when the pack and add-ons change', () => {
    renderPage();
    expect(screen.getByTestId('projector-total')).toHaveTextContent('$79.97');
    expect(screen.getByText('Save 40%')).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(3);

    fireEvent.click(screen.getByRole('radio', { name: /2× Pack/ }));
    expect(screen.getByText('Save 55%')).toBeInTheDocument();
    expect(screen.getByTestId('projector-total')).toHaveTextContent('$109.98');

    fireEvent.click(screen.getByRole('checkbox', { name: /Surprise Mystery Box MB-10/ }));
    expect(screen.getByTestId('projector-total')).toHaveTextContent('$99.98');

    fireEvent.click(screen.getByRole('radio', { name: /3× Pack/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Surprise Mystery Box MB-10/ }));
    expect(screen.getByText('Save 58%')).toBeInTheDocument();
    expect(screen.getByTestId('projector-total')).toHaveTextContent('$145.98');
  });

  it.each([
    ['', 'USD', 'US', 'Local Shipping US', '$59.99'],
    ['?country=GB', 'GBP', 'GB', 'Local Shipping UK', null],
    ['?country=UK', 'GBP', 'GB', 'Local Shipping UK', null],
    ['?country=AU', 'AUD', 'AU', 'Local Shipping AU', null],
    ['?country=CA', 'CAD', 'CA', 'Local Shipping CA', null],
    ['?country=DE', 'USD', 'US', 'Local Shipping US', '$59.99'],
  ] as const)('opens %s checkout in the same tab', async (search, currency, country, shipping, usdPrice) => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPage(search);
    expect(screen.getAllByText(shipping).length).toBeGreaterThan(0);
    if (usdPrice) expect(screen.getAllByText(usdPrice).length).toBeGreaterThan(0);
    else expect(screen.queryByText('$59.99')).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Secure Checkout' })[0]);
    await waitFor(() => expect(buildFamilyGameProjectorCheckoutUrl).toHaveBeenCalledWith(
      PROJECTOR_PACKS[0].key,
      PROJECTOR_UPSELLS.map((item) => item.key),
      currency,
      country,
    ));
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalled());
    const url = vi.mocked(navigateSameTab).mock.calls[0][0];
    expect(url).toContain(`currency=${currency}`);
    expect(url).toContain(`country=${country}`);
    expect(url).toContain('checkout&');
    expect(open).not.toHaveBeenCalled();
  });

  it('sends the selected pack and checked add-ons only', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('radio', { name: /2× Pack/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Surprise Mystery Box MB-10/ }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Secure Checkout' })[0]);
    await waitFor(() => expect(buildFamilyGameProjectorCheckoutUrl).toHaveBeenCalledWith(
      PROJECTOR_PACKS[1].key,
      [PROJECTOR_UPSELLS[0].key, PROJECTOR_UPSELLS[1].key],
      'USD',
      'US',
    ));
  });

  it('scrolls the closing button to the pack selector', () => {
    renderPage();
    const buttons = screen.getAllByRole('button', { name: 'Secure Checkout' });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]);
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalled();
    expect(buildFamilyGameProjectorCheckoutUrl).not.toHaveBeenCalled();
  });

  it('checks out from the sticky bar in the same tab', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0, y: 0, top: -200, left: 0, bottom: -1, right: 0, width: 0, height: 0, toJSON() { return {}; },
    });
    renderPage();
    expect(screen.getByText(/Arrives /)).toBeInTheDocument();
    const buttons = screen.getAllByRole('button', { name: 'Secure Checkout' });
    expect(buttons).toHaveLength(3);
    fireEvent.click(buttons[2]);
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalledWith(expect.stringContaining('country=US')));
  });

  it('reports a missing checkout configuration instead of navigating', async () => {
    vi.mocked(buildFamilyGameProjectorCheckoutUrl).mockRejectedValue(new Error('Checkout for this pack is not configured yet.'));
    renderPage();
    fireEvent.click(screen.getAllByRole('button', { name: 'Secure Checkout' })[0]);
    expect(await screen.findByText('Checkout for this pack is not configured yet.')).toBeInTheDocument();
    expect(navigateSameTab).not.toHaveBeenCalled();
  });

  it('shows the title, price, and gallery saved in admin', async () => {
    const product: AdminProduct = {
      id: 'family-game-projector-gp-59',
      handle: 'family-game-projector-gp-59',
      title: 'Family Game Projector · Living Room Edit',
      vendor: '',
      description: 'Published from the product editor.',
      price: 59.99,
      compare_at: 99.99,
      images: [
        '/assets/projector-gp59/gallery-4.jpg',
        '/assets/projector-gp59/gallery-1.jpg',
        '/assets/projector-gp59/gallery-2.jpg',
        '/assets/projector-gp59/gallery-3.jpg',
      ],
      cost: null,
      review_slot_key: null,
      show_on_home: false,
      sort_order: 0,
      created_at: '',
      updated_at: '',
    };
    vi.mocked(fetchAdminProductsAll).mockResolvedValue([product]);
    renderPage();
    expect(await screen.findByRole('heading', { level: 1, name: 'Family Game Projector · Living Room Edit' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Description' }));
    expect(screen.getByText('Published from the product editor.')).toBeInTheDocument();
    expect(screen.getAllByRole('img', { name: 'Family Game Projector GP-59 gift packaging' })[0]).toHaveAttribute('src', '/assets/projector-gp59/gallery-4.jpg');
    expect(screen.getByTestId('projector-total')).toHaveTextContent('$79.97');
  });
});
