import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Toaster } from '@/components/ui/sonner';
import type { AdminProduct } from '@/lib/adminProducts';
import { fetchAdminProductsAll } from '@/lib/adminProducts';
import { clearPublishedCatalogCache } from '@/hooks/usePublishedCatalog';
import ToddlerBeeFloorProjectorPage from '@/pages/ToddlerBeeFloorProjectorPage';
import { buildToddlerBeeCheckoutUrl } from '@/lib/toddlerBeeFloorProjectorCheckout';
import { BEE_MYSTERY, BEE_PACKS, BEE_VIDEOS, TODDLER_BEE_DESCRIPTION } from '@/lib/toddlerBeeFloorProjectorOffer';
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

vi.mock('@/lib/toddlerBeeFloorProjectorCheckout', () => ({
  buildToddlerBeeCheckoutUrl: vi.fn(),
}));

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

const CHECKOUT_URL = 'https://checkout.luxbagfinds.com/cart/55064104861880:1,55064105255096:1?checkout&currency=USD&country=US';

function renderPage(search = '') {
  return render(
    <MemoryRouter initialEntries={[`/toddler-bee-floor-projector-bp-69${search}`]}>
      <Toaster />
      <ToddlerBeeFloorProjectorPage />
    </MemoryRouter>,
  );
}

describe('toddler bee floor projector page', () => {
  beforeEach(() => {
    clearPublishedCatalogCache();
    vi.mocked(fetchAdminProductsAll).mockReset();
    vi.mocked(fetchAdminProductsAll).mockResolvedValue([]);
    vi.mocked(buildToddlerBeeCheckoutUrl).mockReset();
    vi.mocked(navigateSameTab).mockReset();
    vi.mocked(buildToddlerBeeCheckoutUrl).mockResolvedValue(CHECKOUT_URL);
  });

  it('follows the landing section order and leaves out reviews', () => {
    renderPage();
    expect(document.title).toBe('Toddler Bee Floor Projector BP-69');
    expect([...document.querySelectorAll('[data-bp69]')].map((node) => node.getAttribute('data-bp69'))).toEqual([
      'countdown', 'ticker', 'buy', 'wave', 'videos', 'features', 'faq',
    ]);
    expect(screen.getByRole('heading', { level: 1, name: 'Toddler Bee Floor Projector BP-69' })).toBeInTheDocument();
    expect(screen.getAllByText(/4\.9\/5/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/reviews/i)).toBeNull();
    expect(screen.queryByText(/what families are saying/i)).toBeNull();
    expect(screen.queryByText(/add to cart/i)).toBeNull();
    expect(document.body.textContent).not.toMatch(/buzzlit|whiskerlit|™|🐭/i);
    expect(screen.getByText(/ENDS IN:/)).toBeInTheDocument();
    expect(screen.getByText('−50%')).toBeInTheDocument();
    expect(document.querySelectorAll('video')).toHaveLength(4);
    BEE_VIDEOS.forEach((src, index) => {
      const video = document.querySelectorAll('video')[index];
      expect(video).toHaveAttribute('src', src);
      expect(video).toHaveAttribute('autoplay');
      expect(video).toHaveAttribute('loop');
      expect(video.muted).toBe(true);
      expect(video).toHaveAttribute('playsinline');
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
    const thumbs = screen.getAllByRole('button', { name: /View photo/ });
    expect(thumbs).toHaveLength(7);
    expect(thumbs[0].style.outline).toContain('#F5B521');
    fireEvent.click(screen.getByRole('button', { name: 'Next photo' }));
    const second = screen.getByRole('img', { name: 'Toddler Bee Floor Projector BP-69 on the floor' });
    expect(thumbs[1].style.outline).toContain('#F5B521');
    fireEvent.touchStart(second.parentElement!, { touches: [{ clientX: 240 }] });
    fireEvent.touchEnd(second.parentElement!, { changedTouches: [{ clientX: 20 }] });
    expect(screen.getByRole('img', { name: 'How the Toddler Bee Floor Projector BP-69 works' })).toBeInTheDocument();
  });

  it('starts on Buy 2 with the mystery box and keeps that choice across packs', () => {
    renderPage();
    expect(screen.getByTestId('bee-price')).toHaveTextContent('$69.99');
    expect(screen.getAllByText('$119.99').length).toBeGreaterThan(0);
    expect(screen.getByText('SAVE 42%')).toBeInTheDocument();
    expect(screen.getByTestId('bee-savings')).toHaveTextContent("You're saving $114.00 on your bundle");
    expect(screen.getByTestId('bee-total')).toHaveTextContent('$135.97');
    expect(screen.getByRole('radio', { name: /Buy 2!/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Surprise Mystery Box/ })).toBeChecked();
    expect(screen.getByText(/FREE 30-Day Warranty/)).toHaveTextContent('$0.00');
    expect(screen.getByText(/FREE 30-Day Warranty/)).toHaveTextContent('$4.99');

    fireEvent.click(screen.getByRole('radio', { name: /Buy 1!/ }));
    expect(screen.getByRole('checkbox', { name: /Surprise Mystery Box/ })).toBeChecked();
    expect(screen.getByTestId('bee-total')).toHaveTextContent('$79.98');
    expect(screen.getByTestId('bee-savings')).toHaveTextContent("You're saving $50.00 on your bundle");

    fireEvent.click(screen.getByRole('checkbox', { name: /Surprise Mystery Box/ }));
    expect(screen.getByTestId('bee-total')).toHaveTextContent('$69.99');

    fireEvent.click(screen.getByRole('radio', { name: /Buy 3!/ }));
    expect(screen.getByRole('checkbox', { name: /Surprise Mystery Box/ })).not.toBeChecked();
    expect(screen.getByTestId('bee-total')).toHaveTextContent('$178.47');
    expect(screen.getByTestId('bee-savings')).toHaveTextContent("You're saving $181.50 on your bundle");

    fireEvent.click(screen.getByRole('checkbox', { name: /Surprise Mystery Box/ }));
    expect(screen.getByTestId('bee-total')).toHaveTextContent('$188.46');
  });

  it.each([
    ['', 'USD', 'US', 'Local Shipping US', '$69.99'],
    ['?country=GB', 'GBP', 'GB', 'Local Shipping UK', null],
    ['?country=UK', 'GBP', 'GB', 'Local Shipping UK', null],
    ['?country=AU', 'AUD', 'AU', 'Local Shipping AU', null],
    ['?country=CA', 'CAD', 'CA', 'Local Shipping CA', null],
    ['?country=DE', 'USD', 'US', 'Local Shipping US', '$69.99'],
  ] as const)('opens %s checkout in the same tab', async (search, currency, country, shipping, usdPrice) => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    renderPage(search);
    expect(screen.getAllByText(shipping).length).toBeGreaterThan(0);
    if (usdPrice) expect(screen.getAllByText(usdPrice).length).toBeGreaterThan(0);
    else expect(screen.queryByText('$69.99')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Secure Checkout/ }));
    await waitFor(() => expect(buildToddlerBeeCheckoutUrl).toHaveBeenCalledWith(
      BEE_PACKS[1].key,
      [BEE_MYSTERY.key],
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

  it('sends the selected pack and the mystery box only when it stays checked', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('radio', { name: /Buy 1!/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Surprise Mystery Box/ }));
    fireEvent.click(screen.getByRole('button', { name: /Secure Checkout/ }));
    await waitFor(() => expect(buildToddlerBeeCheckoutUrl).toHaveBeenCalledWith(
      BEE_PACKS[0].key,
      [],
      'USD',
      'US',
    ));
  });

  it('reports a missing checkout configuration instead of navigating', async () => {
    vi.mocked(buildToddlerBeeCheckoutUrl).mockRejectedValue(new Error('Checkout for this pack is not configured yet.'));
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /Secure Checkout/ }));
    expect(await screen.findByText('Checkout for this pack is not configured yet.')).toBeInTheDocument();
    expect(navigateSameTab).not.toHaveBeenCalled();
  });

  it('shows the title, price, description, and gallery saved in admin', async () => {
    const product: AdminProduct = {
      id: 'toddler-bee-floor-projector-bp-69',
      handle: 'toddler-bee-floor-projector-bp-69',
      title: 'Toddler Bee Floor Projector · Nursery Edit',
      vendor: '',
      description: 'Published from the product editor.',
      price: 64.99,
      compare_at: 109.99,
      images: [
        '/assets/projector-bp69/gallery-7.png',
        '/assets/projector-bp69/gallery-1.png',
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
    expect(await screen.findByRole('heading', { level: 1, name: 'Toddler Bee Floor Projector · Nursery Edit' })).toBeInTheDocument();
    expect(screen.getByTestId('bee-description')).toHaveTextContent('Published from the product editor.');
    expect(screen.getByTestId('bee-price')).toHaveTextContent('$64.99');
    expect(screen.getByText('SAVE 41%')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Toddler Bee Floor Projector BP-69' })).toHaveAttribute('src', '/assets/projector-bp69/gallery-7.png');
    expect(screen.getByTestId('bee-total')).toHaveTextContent('$135.97');
    expect(screen.queryByText(TODDLER_BEE_DESCRIPTION)).toBeNull();
  });
});
