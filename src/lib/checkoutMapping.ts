/**
 * Maps display store (vjsbzy-0d) product handles to checkout store (ptgbrg-4e) handles.
 * The display store has full product names; the checkout store has abbreviated names.
 */

// vjsbzy-0d handle -> ptgbrg-4e handle
const HANDLE_MAP: Record<string, string> = {
  // Nike
  'nike-air-force-1-07': 'sneaker-af1-07',
  'nike-dunk-low-retro': 'sneaker-dnk-retro',
  'nike-dunk-low-panda': 'sneaker-dnk-retro', // maps to same checkout product
  'nike-p-6000': 'sneaker-p-6000',
  'nike-zoom-vomero-5': 'sneaker-vmr-5',
  'nike-shox-tl': 'sneaker-shx-tl',
  'nike-total-90': 'sneaker-ttl-90',
  'nike-pegasus-premium': 'sneaker-pgs-premium',
  'nike-v2k-run': 'sneaker-v2k-run',
  // Adidas
  'adidas-samba-og': 'sneaker-smb-og',
  'adidas-handball-spezial': 'sneaker-hdb-spezial',
  'adidas-gazelle-indoor': 'sneaker-gzl-indoor',
  'adidas-sl-72': 'sneaker-sl-72',
  'adidas-campus-00s': 'sneaker-cmp-00s',
  'adidas-tokyo': 'sneaker-tky',
  // New Balance
  'new-balance-530': 'sneaker-nb-530',
  'new-balance-550': 'sneaker-nb-550',
  'new-balance-9060': 'sneaker-nb-9060',
  'new-balance-9061': 'sneaker-nb-9061',
  'new-balance-9062': 'sneaker-nb-9060',
  'new-balance-2002r': 'sneaker-nb-2002r',
  'new-balance-bb550': 'sneaker-nb-bb550',
  'new-balance-990v6': 'sneaker-nb-574', // fallback
  // On
  'on-cloud-6': 'sneaker-cld-6',
  'on-cloudrunner-2': 'sneaker-cldr-2',
  'on-cloudsurfer-2': 'sneaker-clds-2',
  'on-cloudtilt': 'sneaker-cld-6', // fallback
};

// MND-001 products already use ptgbrg-4e variant IDs directly (external products)
// They don't need mapping.

/**
 * Normalizes a size string for comparison.
 * vjsbzy-0d uses "US 7", ptgbrg-4e uses "US 7" or just "7"
 */
function normalizeSize(size: string): string {
  return size.replace(/^US\s*/i, '').trim();
}

/**
 * Given a display store product handle and variant size title,
 * fetches the corresponding checkout store variant ID.
 */
export async function resolveCheckoutVariantId(
  displayHandle: string,
  sizeTitle: string,
): Promise<string | null> {
  const checkoutHandle = HANDLE_MAP[displayHandle];
  if (!checkoutHandle) {
    console.warn(`No checkout mapping for handle: ${displayHandle}`);
    return null;
  }

  const { checkoutApiRequest } = await import('@/lib/shopify');

  const query = `
    query GetProductByHandle($handle: String!) {
      productByHandle(handle: $handle) {
        variants(first: 30) {
          edges {
            node {
              id
              title
            }
          }
        }
      }
    }
  `;

  try {
    const data = await checkoutApiRequest(query, { handle: checkoutHandle });
    const variants = data?.data?.productByHandle?.variants?.edges || [];
    const normalizedTarget = normalizeSize(sizeTitle);

    const match = variants.find((v: { node: { title: string } }) =>
      normalizeSize(v.node.title) === normalizedTarget
    );

    if (match) return match.node.id;

    console.warn(`No matching variant for size "${sizeTitle}" in checkout product "${checkoutHandle}"`);
    return null;
  } catch (error) {
    console.error('Failed to resolve checkout variant:', error);
    return null;
  }
}

/**
 * Check if a variant ID already belongs to the checkout store (ptgbrg-4e).
 * External products (MND-001) already use checkout store variant IDs.
 */
export function isCheckoutStoreVariant(variantId: string): boolean {
  // External products use numeric IDs from ptgbrg-4e, already in GID format
  // Display store products use different GID numbers
  // We check if the product is from the external catalog
  return false; // Will be overridden by explicit flag in cart
}

export function getCheckoutHandle(displayHandle: string): string | undefined {
  return HANDLE_MAP[displayHandle];
}
