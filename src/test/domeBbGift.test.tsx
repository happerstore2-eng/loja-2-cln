import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LuxuryCartDrawer } from '@/components/LuxuryCartDrawer';
import { WHOP_BAGS } from '@/lib/whopBags';
import { buildConfiguredLuxuryCheckoutUrl, getActiveLuxuryConfig, getConfigForVariant } from '@/lib/luxuryCheckout';
import { navigateSameTab } from '@/lib/navigateSameTab';
import WhopBagPage from '@/pages/WhopBagPage';
import { useLuxuryCart } from '@/stores/luxuryCartStore';

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

vi.mock('@/lib/luxuryCheckout', async () => {
  const actual = await vi.importActual<typeof import('@/lib/luxuryCheckout')>('@/lib/luxuryCheckout');
  return {
    ...actual,
    getActiveLuxuryConfig: vi.fn(),
    getConfigForVariant: vi.fn(),
    buildConfiguredLuxuryCheckoutUrl: vi.fn(),
  };
});

const CHECKOUT_URL = 'https://checkout.example/cart/111222:1?checkout';

function renderBag(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/w/${slug}`]}>
      <Routes>
        <Route path="/w/:slug" element={<WhopBagPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Dome BB free earrings gift', () => {
  beforeEach(() => {
    useLuxuryCart.setState({ items: [], isOpen: false });
    vi.mocked(navigateSameTab).mockReset();
    vi.mocked(getConfigForVariant).mockReset();
    vi.mocked(getConfigForVariant).mockResolvedValue(null);
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockReset();
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue(CHECKOUT_URL);
    vi.mocked(getActiveLuxuryConfig).mockReset();
    vi.mocked(getActiveLuxuryConfig).mockResolvedValue({
      id: 'store-1',
      name: 'Store',
      domain: 'checkout.example',
      variants: { 'louis-vuitton-alma-bb-bag': '111222' },
    });
  });

  it('stores the gift on dome-bb only', () => {
    expect(WHOP_BAGS.find((bag) => bag.slug === 'dome-bb')?.gift).toBe('Free Gift Included — LV Monogram Earrings');
    expect(WHOP_BAGS.find((bag) => bag.slug === 'sh-26-brn')?.gift).toBe('Free Gift: Exclusive Cherry Keychain');
    expect(WHOP_BAGS.filter((bag) => bag.gift).map((bag) => bag.slug).sort()).toEqual(['dome-bb', 'sh-26-brn']);
  });

  it('shows the earrings block on /w/dome-bb and keeps checkout to the single bag', async () => {
    renderBag('dome-bb');
    expect(await screen.findByRole('img', { name: 'LV Monogram Earrings' })).toBeInTheDocument();
    expect(screen.getByText('Free Gift Included')).toBeInTheDocument();
    expect(screen.getByText('LV Monogram Earrings')).toBeInTheDocument();

    const checkout = await screen.findAllByRole('button', { name: /secure checkout/i });
    await waitFor(() => expect(checkout[0]).toBeEnabled());
    fireEvent.click(checkout[0]);

    await waitFor(() => expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenCalledWith(
      'louis-vuitton-alma-bb-bag',
      1,
      expect.any(String),
      expect.any(String),
    ));
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalled());
    const url = vi.mocked(navigateSameTab).mock.calls.at(-1)?.[0] ?? '';
    expect(url.startsWith(CHECKOUT_URL)).toBe(true);
    expect(new URL(url).pathname).toBe('/cart/111222:1');
  });

  it('keeps the text gift on other bags', async () => {
    renderBag('sh-26-brn');
    expect(await screen.findByText('+ Free Gift: Exclusive Cherry Keychain')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'LV Monogram Earrings' })).not.toBeInTheDocument();
  });

  it('adds a visual FREE earrings line only while Dome BB is in the cart', async () => {
    useLuxuryCart.getState().addItem({
      key: 'louis-vuitton-alma-bb-bag',
      name: 'Louis Vuitton Alma BB',
      image: '/bag.png',
      price: 229,
      compare: 1900,
    });
    render(<LuxuryCartDrawer />);

    const gift = screen.getByTestId('lv-monogram-earrings-gift');
    expect(gift).toHaveTextContent('LV Monogram Earrings');
    expect(gift).toHaveTextContent('FREE');
    expect(gift).toHaveTextContent('1');
    expect(gift.querySelector('img')).toHaveAttribute('alt', 'LV Monogram Earrings');

    fireEvent.click(screen.getByRole('button', { name: /secure checkout/i }));
    await waitFor(() => expect(navigateSameTab).toHaveBeenCalled());
    const url = vi.mocked(navigateSameTab).mock.calls.at(-1)?.[0] ?? '';
    expect(new URL(url).pathname).toBe('/cart/111222:1');

    act(() => {
      useLuxuryCart.getState().removeItem('louis-vuitton-alma-bb-bag');
    });
    expect(screen.queryByTestId('lv-monogram-earrings-gift')).not.toBeInTheDocument();
  });

  it('shows the same visual line for the admin cart key and hides it for other bags', () => {
    const { unmount } = render(<LuxuryCartDrawer />);
    act(() => {
      useLuxuryCart.getState().addItem({
        key: 'admin:louis-vuitton-alma-bb-bag',
        name: 'Louis Vuitton Alma BB',
        image: '/bag.png',
        price: 229,
        compare: 1900,
      });
    });
    expect(screen.getByTestId('lv-monogram-earrings-gift')).toBeInTheDocument();
    unmount();
    act(() => {
      useLuxuryCart.setState({ items: [], isOpen: true });
    });

    render(<LuxuryCartDrawer />);
    act(() => {
      useLuxuryCart.getState().addItem({
        key: 'lv-boulogne',
        name: 'Louis Vuitton Monogram Boulogne',
        image: '/bag.png',
        price: 310,
        compare: 0,
      });
    });
    expect(screen.queryByTestId('lv-monogram-earrings-gift')).not.toBeInTheDocument();
    expect(screen.queryByText('LV Monogram Earrings')).not.toBeInTheDocument();
  });
});
