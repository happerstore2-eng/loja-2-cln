import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminProduct } from '@/lib/adminProducts';
import { fetchAdminProductByHandle, fetchAdminProductsAll } from '@/lib/adminProducts';
import { clearPublishedCatalogCache } from '@/hooks/usePublishedCatalog';
import ShopProductPage from '@/pages/ShopProductPage';
import BlueHaloBirdWatchPage from '@/pages/BlueHaloBirdWatchPage';
import { buildConfiguredLuxuryCheckoutUrl } from '@/lib/luxuryCheckout';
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

vi.mock('@/lib/luxuryCheckout', () => ({
  buildConfiguredLuxuryCheckoutUrl: vi.fn(),
}));

vi.mock('@/lib/navigateSameTab', () => ({
  navigateSameTab: vi.fn(),
}));

function product(partial: Partial<AdminProduct> & Pick<AdminProduct, 'handle' | 'title' | 'price'>): AdminProduct {
  return {
    id: partial.handle,
    vendor: partial.vendor ?? 'Panthari',
    description: partial.description ?? '',
    compare_at: partial.compare_at ?? null,
    images: partial.images ?? ['/assets/edited.jpg'],
    cost: null,
    review_slot_key: null,
    show_on_home: true,
    sort_order: 0,
    created_at: '',
    updated_at: '',
    ...partial,
  };
}

describe('admin edits render on the product page', () => {
  beforeEach(() => {
    clearPublishedCatalogCache();
    vi.mocked(fetchAdminProductsAll).mockReset();
    vi.mocked(fetchAdminProductsAll).mockResolvedValue([]);
    vi.mocked(fetchAdminProductByHandle).mockReset();
    vi.mocked(fetchAdminProductByHandle).mockResolvedValue(null);
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockReset();
    vi.mocked(navigateSameTab).mockReset();
  });

  it('shows the title, description and price saved in admin on /s/:handle', async () => {
    vi.mocked(fetchAdminProductByHandle).mockResolvedValue(product({
      handle: 'chanel-25-mini',
      title: 'Chanel Edited In Admin',
      description: 'This description was published from the product editor.',
      price: 249,
      compare_at: 4200,
      images: ['/assets/chanel-edited.jpg'],
    }));

    render(
      <MemoryRouter initialEntries={['/s/chanel-25-mini']}>
        <Routes>
          <Route path="/s/:handle" element={<ShopProductPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Chanel Edited In Admin' })).toBeInTheDocument();
    expect(screen.getByText('This description was published from the product editor.')).toBeInTheDocument();
    const buy = document.getElementById('buy-section');
    expect(buy?.textContent).toContain('$249.00');
    expect(buy?.textContent).not.toContain('$349.00');
  });

  it('shows an edited Alma BB description and keeps the measured UK price at $229', async () => {
    vi.mocked(fetchAdminProductByHandle).mockResolvedValue(product({
      handle: 'louis-vuitton-alma-bb-bag',
      title: 'Louis Vuitton Alma BB Bag',
      description: 'Admin rewrote the Alma blurb.',
      price: 229,
      compare_at: 1900,
    }));

    render(
      <MemoryRouter initialEntries={['/shop/louis-vuitton-alma-bb-bag?country=GB']}>
        <Routes>
          <Route path="/shop/:handle" element={<ShopProductPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Admin rewrote the Alma blurb.')).toBeInTheDocument();
    expect(screen.queryByText(/A structured dome with a firm base/)).toBeNull();
    expect(screen.getAllByText('£178.00').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /Secure Checkout/i }).length).toBeGreaterThan(0);
  });

  it('shows an edited bird-watch title and still opens direct checkout', async () => {
    vi.mocked(fetchAdminProductsAll).mockResolvedValue([product({
      handle: 'blue-halo-bird-watch-br-129',
      title: 'Blue Halo Bird Watch · Evening Edit',
      description: 'Published subtitle from admin.',
      price: 129,
      images: [
        '/assets/blue-halo-bird-watch/blue-halo-bird-watch-3.jpg',
        '/assets/blue-halo-bird-watch/blue-halo-bird-watch-1.jpg',
        '/assets/blue-halo-bird-watch/blue-halo-bird-watch-2.jpg',
      ],
    })]);
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue('https://checkout.example/cart/55039149768888:1?checkout');

    render(
      <MemoryRouter initialEntries={['/blue-halo-bird-watch-br-129']}>
        <BlueHaloBirdWatchPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Blue Halo Bird Watch · Evening Edit' })).toBeInTheDocument();
    expect(screen.getByText('Published subtitle from admin.')).toBeInTheDocument();
    expect(screen.getAllByText('$129.00').length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('button', { name: 'Secure Checkout' })[0]);
    await waitFor(() => expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenCalledWith(
      'blue-halo-bird-watch-br-129',
      1,
      'USD',
      'US',
    ));
    expect(navigateSameTab).toHaveBeenCalled();
  });
});
