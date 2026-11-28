/**
 * Static checkout variant mapping.
 * Maps display-store handles + sizes to checkout-store (ptgbrg-4e) numeric variant IDs.
 * No API calls needed — checkout uses direct permalink URLs.
 */
import { useLocaleStore } from '@/stores/localeStore';
import { readGeoCountry } from '@/lib/geoCountry';
import { tierQuote } from '@/lib/geoPriceTiers';

// Reads the buyer's detected country/currency/language so we can pre-select
// them on Shopify's checkout page (e.g. BR buyer → BRL + Brazil region).
function getBuyerLocaleParams(): { country?: string; currency?: string; locale?: string } {
  try {
    const { country, currency, language } = useLocaleStore.getState();
    return {
      country: country || undefined,
      currency: currency || undefined,
      locale: country && language ? `${language}-${country}` : language || undefined,
    };
  } catch {
    return {};
  }
}


const CHECKOUT_STORE_DOMAIN = 'ptgbrg-4e.myshopify.com';
const MND_SLOT_DOMAINS: string[] = [
  'pantharisportus.com',   // Slot 0
];

// Legacy variant IDs saved in persisted carts -> current checkout-store variant IDs
const LEGACY_VARIANT_ID_REMAP: Record<string, string> = {
  '4447994740826': '43209147449434',
  '4447994773594': '43209147482202',
  '4447994806362': '43209147514970',
  'cloudmax-smartwatch-gift': '59407872229457',
};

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
  // KIRARI whitening strips
  'kirari-14strips': { '14 Strips': 43206583615578 },
  'kirari-28strips': { '28 Strips': 43206583648346 },
  'kirari-42strips': { '42 Strips': 43206583681114 },
  'kirari-whitening-strips': { '14枚入り（7回分）': 43206583615578, '28枚入り（14回分）': 43206583648346, '42枚入り（21回分）★一番人気': 43206583681114 },
  // CHUNTA — Arctic Blue (panthari-chunta-sneakers)
  'chunta-arctic-blue': { '7': 59391001821265, '7.5': 59391001854033, '8': 59391001886801, '8.5': 59391001919569, '9': 59391001952337, '9.5': 59391001985105, '10': 59391002017873, '10.5': 59391002050641, '11': 59391002083409, '11.5': 59391002116177, '12': 59391002148945, '13': 59391002181713 },
  // CHUNTA — Beige Orange (Flame Red, same IDs as chunta-flame-red)
  'chunta-desert-flame': { '7': 59391001428049, '7.5': 59391001460817, '8': 59391001493585, '8.5': 59391001526353, '9': 59391001559121, '9.5': 59391001591889, '10': 59391001624657, '10.5': 59391001657425, '11': 59391001690193, '11.5': 59391001722961, '12': 59391001755729, '13': 59391001788497 },
  // CHUNTA — Neon Green
  'chunta-neon-green': { '7': 59391001034833, '7.5': 59391001067601, '8': 59391001100369, '8.5': 59391001133137, '9': 59391001165905, '9.5': 59391001198673, '10': 59391001231441, '10.5': 59391001264209, '11': 59391001296977, '11.5': 59391001329745, '12': 59391001362513, '13': 59391001395281 },
  // CHUNTA — Blue Ice
  'chunta-blue-ice': { '7': 59391000641617, '7.5': 59391000674385, '8': 59391000707153, '8.5': 59391000739921, '9': 59391000772689, '9.5': 59391000805457, '10': 59391000838225, '10.5': 59391000870993, '11': 59391000903761, '11.5': 59391000936529, '12': 59391000969297, '13': 59391001002065 },
  // CHUNTA — Flame Red
  'chunta-flame-red': { '7': 59391001428049, '7.5': 59391001460817, '8': 59391001493585, '8.5': 59391001526353, '9': 59391001559121, '9.5': 59391001591889, '10': 59391001624657, '10.5': 59391001657425, '11': 59391001690193, '11.5': 59391001722961, '12': 59391001755729, '13': 59391001788497 },
  // MND-002 Grey
  'mnd-002-grey': { '7': 43215805022298, '8': 43215805055066, '9': 43215805087834, '10': 43215805120602, '11': 43215805153370, '12': 43215805186138, '13': 43215805218906 },
  'mnd-002-black': { '7': 43215801090138, '8': 43215801122906, '9': 43215801155674, '10': 43215801188442, '11': 43215801221210, '12': 43215801253978, '13': 43215801286746 },
  'mnd-002-pink': { '7': 43215806693466, '8': 43215806726234, '9': 43215806759002, '10': 43215806791770, '11': 43215806824538, '12': 43215806857306, '13': 43215806890074 },
  // Smartwatch Gift (CHUNTA)
  'chunta-smartwatch': { '1': 43208643117146 },
  // ─── Cloud Max (pantharioficialus.com) ───
  'cloudmax-earth-brown': {
    '7': 59407837560913, '7.5': 59407837593681, '8': 59407837626449, '8.5': 59407837659217,
    '9': 59407837691985, '9.5': 59407837724753, '10': 59407837757521, '10.5': 59407837790289,
    '11': 59407837823057, '11.5': 59407837855825, '12': 59407837888593, '13': 59407837921361,
  },
  'cloudmax-lake-mint': {
    '7': 59407835594833, '7.5': 59407835627601, '8': 59407835660369, '8.5': 59407835693137,
    '9': 59407835725905, '9.5': 59407835758673, '10': 59407835791441, '10.5': 59407835824209,
    '11': 59407835856977, '11.5': 59407835889745, '12': 59407835922513, '13': 59407835955281,
  },
  'cloudmax-pure-white': {
    '7': 59407835070545, '7.5': 59407835103313, '8': 59407835136081, '8.5': 59407835168849,
    '9': 59407835201617, '9.5': 59407835234385, '10': 59407835267153, '10.5': 59407835299921,
    '11': 59407835332689, '11.5': 59407835365457, '12': 59407835398225, '13': 59407835430993,
  },
  'cloudmax-volt-gray': {
    '7': 59407836282961, '7.5': 59407836315729, '8': 59407836348497, '8.5': 59407836381265,
    '9': 59407836414033, '9.5': 59407836446801, '10': 59407836479569, '10.5': 59407836512337,
    '11': 59407836545105, '11.5': 59407836577873, '12': 59407836610641, '13': 59407836643409,
  },
  'cloudmax-stealth-black': {
    '7': 59407834382417, '7.5': 59407834415185, '8': 59407834447953, '8.5': 59407834480721,
    '9': 59407834513489, '9.5': 59407834546257, '10': 59407834579025, '10.5': 59407834611793,
    '11': 59407834644561, '11.5': 59407834677329, '12': 59407834710097, '13': 59407834742865,
  },
  // Cloud Max free smartwatch gift bundle
  'cloudmax-smartwatch': { '1': 59407872229457, 'Pro X': 59407872229457 },
  // CelluLift Pro
  'cellulift-pro': { 'Pearl White': 43282144690266, 'Default': 43282144690266 },
  // Vomero Premium (pantharisportus.com store)
  'vomero-premium': {
    '7': 47986142150914, '7.5': 47986142183682, '8': 47986142216450, '8.5': 47986142249218,
    '9': 47986142281986, '9.5': 47986142314754, '10': 47986142347522, '10.5': 47986142380290,
    '11': 47986142413058, '11.5': 47986142445826, '12': 47986142478594, '13': 47986142511362,
  },
};

// CHUNTA $59 PROMO product variants used only for extra-pair upsells.
export const CHUNTA_PROMO_VARIANTS: Record<string, Record<string, string>> = {
  'white-blue': { '7': '59581619961937', '7.5': '59581619994705', '8': '59581620027473', '8.5': '59581620060241', '9': '59581620093009', '9.5': '59581620125777', '10': '59581620158545', '10.5': '59581620191313', '11': '59581620224081', '11.5': '59581620256849', '12': '59581620289617', '13': '59581620322385' },
  'beige-orange': { '7': '59581621305425', '7.5': '59581621338193', '8': '59581621370961', '8.5': '59581621403729', '9': '59581621436497', '9.5': '59581621469265', '10': '59581621502033', '10.5': '59581621534801', '11': '59581621567569', '11.5': '59581621600337', '12': '59581621633105', '13': '59581621665873' },
  'green': { '7': '59581622157393', '7.5': '59581622190161', '8': '59581622222929', '8.5': '59581622255697', '9': '59581622288465', '9.5': '59581622321233', '10': '59581622354001', '10.5': '59581622386769', '11': '59581622419537', '11.5': '59581622452305', '12': '59581622485073', '13': '59581622517841' },
  'mint-purple': { '7': '59581624746065', '7.5': '59581624778833', '8': '59581624811601', '8.5': '59581624844369', '9': '59581624877137', '9.5': '59581624909905', '10': '59581624942673', '10.5': '59581624975441', '11': '59581625008209', '11.5': '59581625040977', '12': '59581625073745', '13': '59581625106513' },
  'orange': { '7': '59581619503185', '7.5': '59581619535953', '8': '59581619568721', '8.5': '59581619601489', '9': '59581619634257', '9.5': '59581619667025', '10': '59581619699793', '10.5': '59581619732561', '11': '59581619765329', '11.5': '59581619798097', '12': '59581619830865', '13': '59581619863633' },
};

const CHUNTA_PROMO_HANDLE_TO_COLOR_ID: Record<string, string> = {
  'chunta-arctic-blue': 'white-blue',
  'chunta-desert-flame': 'beige-orange',
  'chunta-flame-red': 'beige-orange',
  'chunta-neon-green': 'green',
  'chunta-blue-ice': 'mint-purple',
};


/**
 * MND-001 checkout link rotation.
 * Each product handle maps to an array of "slots".
 * Each slot contains a full set of variant IDs (keyed by size title).
 * The active slot rotates every hour based on UTC time.
 *
 * Slot 0 = current IDs from externalProducts.ts.
 * Add more slots to rotate between different checkout store listings.
 */
type RotationSlot = Record<string, number>; // sizeTitle -> variantId

const MND_ROTATION: Record<string, RotationSlot[]> = {
  'mnd-001-black-chrome': [
    // pantharioficialus.com — Sneakers Slide Black ($99)
    {
      'US 7': 59628089376849, 'US 7.5': 59628089409617, 'US 8': 59628089442385, 'US 8.5': 59628089475153,
      'US 9': 59628089507921, 'US 9.5': 59628089540689, 'US 10': 59628089573457, 'US 10.5': 59628089606225,
      'US 11': 59628089638993, 'US 11.5': 59628089671761, 'US 12': 59628089704529, 'US 13': 59628089737297,
    },
  ],
  'mnd-001-solar-red': [
    {
      'US 7': 59628096847953, 'US 7.5': 59628096880721, 'US 8': 59628096913489, 'US 8.5': 59628096946257,
      'US 9': 59628096979025, 'US 9.5': 59628097011793, 'US 10': 59628097044561, 'US 10.5': 59628097077329,
      'US 11': 59628097110097, 'US 11.5': 59628097142865, 'US 12': 59628097175633, 'US 13': 59628097208401,
    },
  ],
  'mnd-001-red': [
    {
      'US 7': 59628096847953, 'US 7.5': 59628096880721, 'US 8': 59628096913489, 'US 8.5': 59628096946257,
      'US 9': 59628096979025, 'US 9.5': 59628097011793, 'US 10': 59628097044561, 'US 10.5': 59628097077329,
      'US 11': 59628097110097, 'US 11.5': 59628097142865, 'US 12': 59628097175633, 'US 13': 59628097208401,
    },
  ],
  'mnd-001-light-smoke-grey': [
    {
      'US 7': 59628095340625, 'US 7.5': 59628095373393, 'US 8': 59628095406161, 'US 8.5': 59628095438929,
      'US 9': 59628095471697, 'US 9.5': 59628095504465, 'US 10': 59628095537233, 'US 10.5': 59628095570001,
      'US 11': 59628095602769, 'US 11.5': 59628095635537, 'US 12': 59628095668305, 'US 13': 59628095701073,
    },
  ],
  'mnd-001-grey': [
    {
      'US 7': 59628095340625, 'US 7.5': 59628095373393, 'US 8': 59628095406161, 'US 8.5': 59628095438929,
      'US 9': 59628095471697, 'US 9.5': 59628095504465, 'US 10': 59628095537233, 'US 10.5': 59628095570001,
      'US 11': 59628095602769, 'US 11.5': 59628095635537, 'US 12': 59628095668305, 'US 13': 59628095701073,
    },
  ],
  'mnd-001-geode-teal': [
    {
      'US 7': 59628098912337, 'US 7.5': 59628098945105, 'US 8': 59628098977873, 'US 8.5': 59628099010641,
      'US 9': 59628099043409, 'US 9.5': 59628099076177, 'US 10': 59628099108945, 'US 10.5': 59628099141713,
      'US 11': 59628099174481, 'US 11.5': 59628099207249, 'US 12': 59628099240017, 'US 13': 59628099272785,
    },
  ],
  'mnd-001-green': [
    {
      'US 7': 59628098912337, 'US 7.5': 59628098945105, 'US 8': 59628098977873, 'US 8.5': 59628099010641,
      'US 9': 59628099043409, 'US 9.5': 59628099076177, 'US 10': 59628099108945, 'US 10.5': 59628099141713,
      'US 11': 59628099174481, 'US 11.5': 59628099207249, 'US 12': 59628099240017, 'US 13': 59628099272785,
    },
  ],
  'mnd-001-blue': [
    {
      'US 7': 59628081872977, 'US 7.5': 59628081905745, 'US 8': 59628081938513, 'US 8.5': 59628081971281,
      'US 9': 59628082004049, 'US 9.5': 59628082036817, 'US 10': 59628082069585, 'US 10.5': 59628082102353,
      'US 11': 59628082135121, 'US 11.5': 59628082167889, 'US 12': 59628082200657, 'US 13': 59628082233425,
    },
  ],
  'mnd-001-black-blue': [
    {
      'US 7': 59628081872977, 'US 7.5': 59628081905745, 'US 8': 59628081938513, 'US 8.5': 59628081971281,
      'US 9': 59628082004049, 'US 9.5': 59628082036817, 'US 10': 59628082069585, 'US 10.5': 59628082102353,
      'US 11': 59628082135121, 'US 11.5': 59628082167889, 'US 12': 59628082200657, 'US 13': 59628082233425,
    },
  ],
  'mnd-001-white': [
    {
      'US 7': 59628102484049, 'US 7.5': 59628102516817, 'US 8': 59628102549585, 'US 8.5': 59628102582353,
      'US 9': 59628102615121, 'US 9.5': 59628102647889, 'US 10': 59628102680657, 'US 10.5': 59628102713425,
      'US 11': 59628102746193, 'US 11.5': 59628102778961, 'US 12': 59628102811729, 'US 13': 59628102844497,
    },
  ],
};

// All MND-001 colorways checkout on pantharioficialus.com.
// MND-002 (not in this set) continues to route to pantharisportus.com via
// hasOtherMndProduct in buildCheckoutPermalink.
export const MND_001_PANTHAR_OFICIAL_HANDLES = new Set<string>([
  'mnd-001-black-chrome',
  'mnd-001-solar-red',
  'mnd-001-red',
  'mnd-001-light-smoke-grey',
  'mnd-001-grey',
  'mnd-001-geode-teal',
  'mnd-001-green',
  'mnd-001-blue',
  'mnd-001-black-blue',
  'mnd-001-white',
]);

/**
 * Promo upsell variant IDs for Mind 001 colorways still on pantharisportus.com.
 * All colorways migrated to pantharioficialus.com → empty; upsells now use the
 * MAIN $99 variant via getRotatedMndVariantId.
 */
export const MND_001_PROMO_79_VARIANTS: Record<string, Record<string, number>> = {
  'mnd-001-green': {
    'US 7': 47954678513922,
    'US 7.5': 47954678546690,
    'US 8': 47954678579458,
    'US 8.5': 47954678612226,
    'US 9': 47954678644994,
    'US 9.5': 47954678677762,
    'US 10': 47954678710530,
    'US 10.5': 47954678743298,
    'US 11': 47954678776066,
    'US 11.5': 47954678808834,
    'US 12': 47954678841602,
    'US 13': 47954678874370,
  },
  'mnd-001-red': {
    'US 7': 47954685755650,
    'US 7.5': 47954685788418,
    'US 8': 47954685821186,
    'US 8.5': 47954685853954,
    'US 9': 47954685886722,
    'US 9.5': 47954685919490,
    'US 10': 47954685952258,
    'US 10.5': 47954685985026,
    'US 11': 47954686017794,
    'US 11.5': 47954686050562,
    'US 12': 47954686083330,
    'US 13': 47954686116098,
  },
  'mnd-001-white': {
    'US 7': 47954680119554,
    'US 7.5': 47954680152322,
    'US 8': 47954680185090,
    'US 8.5': 47954680217858,
    'US 9': 47954680250626,
    'US 9.5': 47954680283394,
    'US 10': 47954680316162,
    'US 10.5': 47954680348930,
    'US 11': 47954680381698,
    'US 11.5': 47954680414466,
    'US 12': 47954680447234,
    'US 13': 47954680480002,
  },
  'mnd-001-grey': {
    'US 7': 47954681528578,
    'US 7.5': 47954681561346,
    'US 8': 47954681594114,
    'US 8.5': 47954681626882,
    'US 9': 47954681659650,
    'US 9.5': 47954681692418,
    'US 10': 47954681725186,
    'US 10.5': 47954681757954,
    'US 11': 47954681790722,
    'US 11.5': 47954681823490,
    'US 12': 47954681856258,
    'US 13': 47954681889026,
  },
  'mnd-001-black-blue': {
    'US 7': 47954679300354,
    'US 7.5': 47954679333122,
    'US 8': 47954679365890,
    'US 8.5': 47954679398658,
    'US 9': 47954679431426,
    'US 9.5': 47954679464194,
    'US 10': 47954679496962,
    'US 10.5': 47954679529730,
    'US 11': 47954679562498,
    'US 11.5': 47954679595266,
    'US 12': 47954679628034,
    'US 13': 47954679660802,
  },
  'mnd-001-black-chrome': {
    'US 7': 47954681954562,
    'US 7.5': 47954681987330,
    'US 8': 47954682020098,
    'US 8.5': 47954682052866,
    'US 9': 47954682085634,
    'US 9.5': 47954682118402,
    'US 10': 47954682151170,
    'US 10.5': 47954682183938,
    'US 11': 47954682216706,
    'US 11.5': 47954682249474,
    'US 12': 47954682282242,
    'US 13': 47954682315010,
  },
};

/**
 * Returns the currently active rotation slot index for a given handle.
 * Rotates every 30 minutes based on UTC epoch.
 */
function getActiveSlotIndex(handle: string): number {
  const slots = MND_ROTATION[handle];
  if (!slots || slots.length <= 1) return 0;
  const halfHoursSinceEpoch = Math.floor(Date.now() / 1_800_000);
  return halfHoursSinceEpoch % slots.length;
}

/**
 * Returns the checkout domain for the currently active MND slot.
 */
export function getActiveMndCheckoutDomain(): string {
  // All MND handles share the same slot index, pick any
  const handle = 'mnd-001-black-chrome';
  const slotIndex = getActiveSlotIndex(handle);
  return MND_SLOT_DOMAINS[slotIndex] || MND_SLOT_DOMAINS[0];
}

/**
 * Resolves the rotated variant ID for an MND-001 external product.
 * Returns the numeric variant ID for the active hourly slot.
 */
export function getRotatedMndVariantId(handle: string, sizeTitle: string): number | null {
  const slots = MND_ROTATION[handle];
  if (!slots) return null;
  const slotIndex = getActiveSlotIndex(handle);
  const slot = slots[slotIndex];
  const normalizedSize = normalizeSize(sizeTitle);
  return slot[sizeTitle] ?? slot[normalizedSize] ?? slot[`US ${normalizedSize}`] ?? null;
}

/**
 * Normalizes a size string: "US 7", "US 7", "7" all become "7"
 */
function normalizeSize(size: string): string {
  return size.replace(/^US\s*/i, '').replace(/\s*\|.*$/, '').trim();
}

/**
 * Sync resolver: returns the main checkout variant gid for a display handle + size,
 * or null if no mapping exists. Useful when we need to promote an upsell line to
 * the main-price variant during cart mutations.
 */
export function getMainCheckoutVariantId(
  displayHandle: string,
  sizeTitle: string,
): string | null {
  const variants = VARIANT_MAP[displayHandle];
  if (!variants) return null;
  const normalizedSize = normalizeSize(sizeTitle);
  const numericId = variants[normalizedSize];
  if (!numericId) return null;
  return `gid://shopify/ProductVariant/${numericId}`;
}

export function getChuntaPromoCheckoutVariantId(
  colorOrHandle: string,
  sizeTitle: string,
): string | null {
  const colorId = CHUNTA_PROMO_VARIANTS[colorOrHandle]
    ? colorOrHandle
    : CHUNTA_PROMO_HANDLE_TO_COLOR_ID[colorOrHandle];
  if (!colorId) return null;
  const numericId = CHUNTA_PROMO_VARIANTS[colorId]?.[normalizeSize(sizeTitle)];
  return numericId ? `gid://shopify/ProductVariant/${numericId}` : null;
}

/**
 * Resolves a checkout variant ID from static mapping (no API call).
 */
export async function resolveCheckoutVariantId(
  displayHandle: string,
  sizeTitle: string,
): Promise<string | null> {
  return getMainCheckoutVariantId(displayHandle, sizeTitle);
}

/**
 * Builds a Shopify checkout permalink URL for all items.
 * Format: https://store.myshopify.com/cart/variantId:qty,variantId:qty
 */
export function buildCheckoutPermalink(
  items: Array<{ checkoutVariantId: string; quantity: number; isExternalProduct?: boolean; handle?: string }>,
  options?: { currency?: string }
): string {
  const hasMndProduct = items.some(item => item.handle?.startsWith('mnd-001') || item.handle?.startsWith('mnd-002'));
  // Mind 001 colorways migrated to pantharioficialus.com (black/red/grey/white/blue).
  const hasMndOficialProduct = items.some(item =>
    MND_001_PANTHAR_OFICIAL_HANDLES.has(item.handle || '')
  );
  // MND-001 colorways still on pantharisportus.com (geode-teal/green) + all MND-002.
  const hasOtherMndProduct = items.some(item => {
    const h = item.handle || '';
    if (!h.startsWith('mnd-001') && !h.startsWith('mnd-002')) return false;
    return !MND_001_PANTHAR_OFICIAL_HANDLES.has(h);
  });
  // Backwards-compat alias used further down.
  const hasMndBlueProduct = hasMndOficialProduct;
  const hasChanelProduct = items.some(item => item.handle === 'chanel-sneakers');
  const hasKirariProduct = items.some(item => item.handle?.startsWith('kirari'));
  const hasChuntaProduct = items.some(item => item.handle?.startsWith('chunta-'));
  const hasCloudMaxProduct = items.some(item => item.handle?.startsWith('cloudmax-'));
  const hasCelluLiftProduct = items.some(item => item.handle?.startsWith('cellulift'));
  const hasCelluLiftJpProduct = items.some(item => item.handle?.endsWith('-jp') && item.handle?.startsWith('cellulift'));
  const hasVomeroProduct = items.some(item => item.handle?.startsWith('vomero'));
  const hasRevyveProduct = items.some(item => item.handle?.startsWith('revyve-'));


  // Shipping Protection, Ultra Max Insoles and 6x Cloud Comfort Socks
  // checkout on pantharisportus.com (same store as MND-001).
  const PANTHARI_SPORTS_FORCED_VARIANT_IDS = new Set([
    // New IDs (pantharisportus.com store — shared with MND-001)
    '47954689392898', // Shipping Protection
    '47954697879810', // Ultra Max Insoles US 5-5.5
    '47954697912578', // Ultra Max Insoles US 6-7
    '47954697945346', // Ultra Max Insoles US 7.5-8
    '47954697978114', // Ultra Max Insoles US 8.5-9
    '47954698010882', // Ultra Max Insoles US 9.5-10
    '47954698043650', // Ultra Max Insoles US 11-12
    '47954697322754', // 6x Cloud Comfort Socks
    // Legacy IDs (kept for older persisted carts) — Mind 001 store only.
    // NOTE: Chunta upsell IDs (5956344..., 5956344420...) intentionally NOT
    // listed here — they belong to the Chunta store (pantharioficialus.com)
    // and must route there via hasChuntaProduct, not pantharisportus.com.
    '43077967216730',
    '43379292864602', '43379292897370', '43379292930138',
    '43379292962906', '43379292995674', '43379293028442',
    '43379292635226',
  ]);
  const hasPantharSportsForcedItem = items.some(item => {
    const raw = item.checkoutVariantId.replace('gid://shopify/ProductVariant/', '');
    return PANTHARI_SPORTS_FORCED_VARIANT_IDS.has(raw);
  });

  // Routing:
  // - mnd-001-blue (alone, no other MND) + CHUNTA / CelluLift / Cloud Max → pantharioficialus.com
  // - Other MND-001/002 + shipping/insoles/socks upsell → pantharisportus.com
  // - Default → ptgbrg-4e
  let domain: string;
  if (hasOtherMndProduct || hasVomeroProduct || (hasPantharSportsForcedItem && !hasMndBlueProduct && !hasCloudMaxProduct && !hasChuntaProduct && !hasCelluLiftProduct && !hasRevyveProduct)) {
    domain = 'pantharisportus.com';
  } else if (hasMndBlueProduct || hasCloudMaxProduct || hasChuntaProduct || hasCelluLiftProduct || hasChanelProduct || hasRevyveProduct) {
    domain = 'pantharioficialus.com';
  } else {
    domain = CHECKOUT_STORE_DOMAIN;
  }

  // When checkout is on pantharioficialus.com (Chunta store), remap the
  // pantharisportus.com shipping-protection / insoles / socks variant IDs
  // to their Chunta-store equivalents so they actually resolve.
  const PANTHARI_SPORTS_TO_CHUNTA_REMAP: Record<string, string> = {
    '47954689392898': '59563444535377', // Shipping Protection
    '47954697322754': '59563444207697', // 6x Cloud Comfort Socks
    '47954697879810': '59563442077777', // Insoles US 5-5.5
    '47954697912578': '59563442110545', // Insoles US 6-7
    '47954697945346': '59563442143313', // Insoles US 7.5-8
    '47954697978114': '59563442176081', // Insoles US 8.5-9
    '47954698010882': '59563442208849', // Insoles US 9.5-10
    '47954698043650': '59563442241617', // Insoles US 11-12
  };
  const remapForChuntaStore = domain === 'pantharioficialus.com';



  const lineItems = items.map(item => {
    const rawNumericId = item.checkoutVariantId.replace('gid://shopify/ProductVariant/', '');
    let numericId = LEGACY_VARIANT_ID_REMAP[rawNumericId] || rawNumericId;
    if (remapForChuntaStore && PANTHARI_SPORTS_TO_CHUNTA_REMAP[numericId]) {
      numericId = PANTHARI_SPORTS_TO_CHUNTA_REMAP[numericId];
    }
    return `${numericId}:${item.quantity}`;
  }).join(',');

  // Build checkout query params. No discount codes are added here.
  const queryParts: string[] = [];
  const hasKey = (k: string) => queryParts.some((p) => p.startsWith(k + '='));

  const exclusiveKirari59 = items.length > 0 && items.every((item) => (
    (item.handle || '').startsWith('kirari')
    && item.checkoutVariantId.replace('gid://shopify/ProductVariant/', '') === '43206583615578'
  ));
  if (exclusiveKirari59) {
    const quote = tierQuote(59, readGeoCountry(
      typeof window === 'undefined' ? '' : window.location.search,
      typeof document === 'undefined' ? '' : document.cookie,
    ));
    if (quote) queryParts.push(`currency=${quote.currency}`, `country=${quote.country}`);
  } else if ((hasKirariProduct && !hasMndProduct && !hasCloudMaxProduct) || hasCelluLiftJpProduct) {
    queryParts.push('locale=ja', 'currency=JPY');
  } else if (hasCloudMaxProduct) {
    queryParts.push('currency=GBP', 'country=GB', 'locale=en-GB', 'skip_shop_pay=true');
  } else if (options?.currency === 'EUR') {
    queryParts.push('currency=EUR');
  }

  // Always pre-select the buyer's detected country/currency/locale on the
  // Shopify checkout page (unless a product-specific override above already
  // pinned it). BR buyer → BRL + Brazil region, GB buyer → GBP + UK, etc.
  {
    const buyer = getBuyerLocaleParams();
    if (buyer.country && !hasKey('country')) queryParts.push(`country=${buyer.country}`);
    if (buyer.currency && !hasKey('currency')) queryParts.push(`currency=${buyer.currency}`);
    if (buyer.locale && !hasKey('locale')) queryParts.push(`locale=${buyer.locale}`);
  }


  if (hasCloudMaxProduct) {
    // Cada item do Cloud Max (main ou upsell) vira uma linha distinta no checkout,
    // resolvendo o variantId correto a partir do handle + tamanho.
    const consolidated: Array<{ variantId: string; quantity: number }> = [];

    items.forEach(item => {
      const handle = item.handle || '';
      const isCloudMax = handle.startsWith('cloudmax-');
      let numericId: string | undefined;

      if (isCloudMax) {
        // Para upsell, mapeia "cloudmax-upsell-<id>" para o handle real "cloudmax-<colorMap>"
        const realHandle = handle.replace('cloudmax-upsell-', 'cloudmax-');
        // Map de id de cor (usado no upsell) para handle oficial
        const UPSELL_ID_TO_HANDLE: Record<string, string> = {
          'cloudmax-white': 'cloudmax-pure-white',
          'cloudmax-black': 'cloudmax-stealth-black',
          'cloudmax-lake-blue': 'cloudmax-lake-mint',
          'cloudmax-gray': 'cloudmax-volt-gray',
          'cloudmax-brown': 'cloudmax-earth-brown',
        };
        const resolvedHandle = UPSELL_ID_TO_HANDLE[realHandle] || realHandle;
        const variants = VARIANT_MAP[resolvedHandle];
        // Tenta extrair tamanho do variantId atual; fallback "9"
        const rawId = item.checkoutVariantId.replace('gid://shopify/ProductVariant/', '');
        const sizeMatch = rawId.match(/-(\d+(?:\.\d+)?)$/);
        const sizeKey = sizeMatch ? sizeMatch[1] : '9';
        const mapped = variants?.[sizeKey];
        if (mapped) {
          numericId = String(mapped);
        } else {
          // Fallback: usa o que já estava (pode ser numérico se for um main)
          numericId = LEGACY_VARIANT_ID_REMAP[rawId] || rawId;
        }
      } else {
        const rawId = item.checkoutVariantId.replace('gid://shopify/ProductVariant/', '');
        numericId = LEGACY_VARIANT_ID_REMAP[rawId] || rawId;
      }

      // Agrupa quantidades de mesmo variantId
      const existing = consolidated.find(c => c.variantId === numericId);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        consolidated.push({ variantId: numericId!, quantity: item.quantity });
      }
    });

    const checkoutParams = [
      ...consolidated.map(c => `updates[${c.variantId}]=${c.quantity}`),
      ...queryParts,
    ].join('&');
    const finalUrl = `https://${domain}/checkout?${checkoutParams}`;
    console.log('[buildCheckoutPermalink:CloudMax]', { domain, finalUrl, consolidated });
    return finalUrl;
  }

  // CHUNTA discount codes are added by the cart drawer (OFFCHONTA2/3/4/5)


  // MND-001: no automatic discount codes — upsell items already use the
  // PROMO $79 variants, so applying an extra bundle coupon would double-discount.


  // Auto-apply SUNFREE coupon for CHUNTA carts (free sunglasses gift).
  if (hasChuntaProduct) {
    queryParts.push('discount=SUNFREE');
  }

  const params = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
  const finalUrl = `https://${domain}/cart/${lineItems}${params}`;
  console.log('[buildCheckoutPermalink]', { domain, hasMndProduct, hasChuntaProduct, finalUrl, items: items.map(i => ({ handle: i.handle, qty: i.quantity })) });
  return finalUrl;
}

export function getCheckoutHandle(displayHandle: string): string | undefined {
  return VARIANT_MAP[displayHandle] ? displayHandle : undefined;
}
