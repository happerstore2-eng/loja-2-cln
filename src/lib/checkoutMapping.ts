/**
 * Static checkout variant mapping.
 * Maps display-store handles + sizes to checkout-store (ptgbrg-4e) numeric variant IDs.
 * No API calls needed — checkout uses direct permalink URLs.
 */

const CHECKOUT_STORE_DOMAIN = 'ptgbrg-4e.myshopify.com';

// display handle -> checkout handle (for reference)
// Variant IDs: checkout store numeric IDs keyed by normalized size
type VariantMap = Record<string, number>;

const VARIANT_MAP: Record<string, VariantMap> = {
  'nike-air-force-1-07': { '7': 43112757231706, '8': 43112757264474, '9': 43112757297242, '10': 43112757330010, '11': 43112757362778, '12': 43112757395546 },
  'nike-dunk-low-retro': { '7': 43112759394394, '8': 43112759427162, '9': 43112759459930, '10': 43112759492698, '11': 43112759525466, '12': 43112759558234 },
  'nike-dunk-low-panda': { '7': 43112759394394, '8': 43112759427162, '9': 43112759459930, '10': 43112759492698, '11': 43112759525466, '12': 43112759558234 },
  'nike-p-6000': { '7': 43112759787610, '8': 43112759820378, '9': 43112759853146, '10': 43112759885914, '11': 43112759918682, '12': 43112759951450 },
  'nike-zoom-vomero-5': { '7': 43112763359322, '8': 43112763392090, '9': 43112763424858, '10': 43112763457626, '11': 43112763490394, '12': 43112763523162 },
  'nike-shox-tl': { '7': 43112765882458, '8': 43112765915226, '9': 43112765947994, '10': 43112765980762, '11': 43112766013530, '12': 43112766046298 },
  'nike-total-90': { '7': 43112766472282, '8': 43112766505050, '9': 43112766537818, '10': 43112766570586, '11': 43112766603354, '12': 43112766636122 },
  'nike-pegasus-premium': { '7': 43112766799962, '8': 43112766832730, '9': 43112766865498, '10': 43112766898266, '11': 43112766931034, '12': 43112766963802 },
  'nike-v2k-run': { '7': 43112767324250, '8': 43112767357018, '9': 43112767389786, '10': 43112767422554, '11': 43112767455322, '12': 43112767488090 },
  'adidas-samba-og': { '7': 43112768602202, '8': 43112768634970, '9': 43112768667738, '10': 43112768700506, '11': 43112768733274, '12': 43112768766042 },
  'adidas-handball-spezial': { '7': 43112770994266, '8': 43112771027034, '9': 43112771059802, '10': 43112771092570, '11': 43112771125338, '12': 43112771158106 },
  'adidas-gazelle-indoor': { '7': 43112771453018, '8': 43112771485786, '9': 43112771518554, '10': 43112771551322, '11': 43112771584090, '12': 43112771616858 },
  'adidas-sl-72': { '7': 43112771813466, '8': 43112771846234, '9': 43112771879002, '10': 43112771911770, '11': 43112771944538, '12': 43112771977306 },
  'adidas-campus-00s': { '7': 43112772239450, '8': 43112772272218, '9': 43112772304986, '10': 43112772337754, '11': 43112772370522, '12': 43112772403290 },
  'adidas-tokyo': { '7': 43112772927578, '8': 43112772960346, '9': 43112772993114, '10': 43112773025882, '11': 43112773058650, '12': 43112773091418 },
  'new-balance-530': { '7': 43112773451866, '8': 43112773484634, '9': 43112773517402, '10': 43112773550170, '11': 43112773582938, '12': 43112773615706 },
  'new-balance-550': { '7': 43112774828122, '8': 43112774860890, '9': 43112774893658, '10': 43112774926426, '11': 43112774959194, '12': 43112774991962 },
  'new-balance-9060': { '7': 43112775778394, '8': 43112775811162, '9': 43112775843930, '10': 43112775876698, '11': 43112775909466, '12': 43112775942234 },
  'new-balance-9061': { '7': 43112781316186, '8': 43112781348954, '9': 43112781381722, '10': 43112781414490, '11': 43112781447258, '12': 43112781480026 },
  'new-balance-9062': { '7': 43112775778394, '8': 43112775811162, '9': 43112775843930, '10': 43112775876698, '11': 43112775909466, '12': 43112775942234 },
  'new-balance-2002r': { '7': 43112776335450, '8': 43112776368218, '9': 43112776400986, '10': 43112776433754, '11': 43112776466522, '12': 43112776499290 },
  'new-balance-bb550': { '7': 43112780791898, '8': 43112780824666, '9': 43112780857434, '10': 43112780890202, '11': 43112780922970, '12': 43112780955738 },
  'new-balance-990v6': { '7': 43112781709402, '8': 43112781742170, '9': 43112781774938, '10': 43112781807706, '11': 43112781840474, '12': 43112781873242 },
  'on-cloud-6': { '7': 43112776728666, '8': 43112776761434, '9': 43112776794202, '10': 43112776826970, '11': 43112776859738, '12': 43112776892506 },
  'on-cloudrunner-2': { '7': 43112777646170, '8': 43112777678938, '9': 43112777711706, '10': 43112777744474, '11': 43112777777242, '12': 43112777810010 },
  'on-cloudsurfer-2': { '7': 43112778072154, '8': 43112778104922, '9': 43112778137690, '10': 43112778170458, '11': 43112778203226, '12': 43112778235994 },
  'on-cloudtilt': { '7': 43112776728666, '8': 43112776761434, '9': 43112776794202, '10': 43112776826970, '11': 43112776859738, '12': 43112776892506 },
};

// MND-001 external products — variant IDs are already numeric from externalProducts.ts
// They get added directly via their numeric ID.

/**
 * Normalizes a size string: "US 7", "US 7 | UK 6", "7" all become "7"
 */
function normalizeSize(size: string): string {
  return size.replace(/^US\s*/i, '').replace(/\s*\|.*$/, '').trim();
}

/**
 * Resolves a checkout variant ID from static mapping (no API call).
 */
export async function resolveCheckoutVariantId(
  displayHandle: string,
  sizeTitle: string,
): Promise<string | null> {
  const variants = VARIANT_MAP[displayHandle];
  if (!variants) {
    console.warn(`No checkout mapping for handle: ${displayHandle}`);
    return null;
  }

  const normalizedSize = normalizeSize(sizeTitle);
  const numericId = variants[normalizedSize];

  if (!numericId) {
    console.warn(`No matching variant for size "${sizeTitle}" in "${displayHandle}"`);
    return null;
  }

  return `gid://shopify/ProductVariant/${numericId}`;
}

/**
 * Builds a Shopify checkout permalink URL for all items.
 * Format: https://store.myshopify.com/cart/variantId:qty,variantId:qty
 */
export function buildCheckoutPermalink(
  items: Array<{ checkoutVariantId: string; quantity: number; isExternalProduct?: boolean }>
): string {
  const lineItems = items.map(item => {
    const numericId = item.checkoutVariantId.replace('gid://shopify/ProductVariant/', '');
    return `${numericId}:${item.quantity}`;
  }).join(',');

  const hasExternalProduct = items.some(item => item.isExternalProduct);
  const discountParam = hasExternalProduct ? '?discount=ONEFREE' : '';

  return `https://${CHECKOUT_STORE_DOMAIN}/cart/${lineItems}${discountParam}`;
}

export function getCheckoutHandle(displayHandle: string): string | undefined {
  return VARIANT_MAP[displayHandle] ? displayHandle : undefined;
}
