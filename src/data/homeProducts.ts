/**
 * Static sneaker products displayed on the home page.
 * Images are from public CDNs. Checkout is handled via checkoutMapping.ts.
 */

export interface HomeProduct {
  handle: string;
  title: string;
  vendor: string;
  price: number;
  compareAt: number;
  image: string;
}

export const homeProducts: HomeProduct[] = [
  {
    handle: "nike-dunk-low-retro",
    title: "Nike Dunk Low Retro",
    vendor: "Nike",
    price: 89,
    compareAt: 139,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/af407278-eab0-4860-87a2-e690f2c1ad78/NIKE+DUNK+LOW+RETRO.png",
  },
  {
    handle: "nike-air-force-1-07",
    title: "Nike Air Force 1 '07",
    vendor: "Nike",
    price: 89,
    compareAt: 139,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/350e7f3a-979a-402b-9396-a1e4aff7747f/AIR+FORCE+1+%2707.png",
  },
  {
    handle: "nike-p-6000",
    title: "Nike P-6000",
    vendor: "Nike",
    price: 89,
    compareAt: 149,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/81655bd3-4752-4a6e-b4d1-3b97e tried8d/NIKE+P-6000.png",
  },
  {
    handle: "nike-zoom-vomero-5",
    title: "Nike Zoom Vomero 5",
    vendor: "Nike",
    price: 99,
    compareAt: 169,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/e1be1969-3be4-4f88-bcfe-3e840f06e08c/ZOOM+VOMERO+5.png",
  },
  {
    handle: "nike-shox-tl",
    title: "Nike Shox TL",
    vendor: "Nike",
    price: 99,
    compareAt: 169,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/0f64e045-1789-44f2-a2f4-e1db1a2b2e2a/SHOX+TL.png",
  },
  {
    handle: "nike-total-90",
    title: "Nike Total 90 III",
    vendor: "Nike",
    price: 99,
    compareAt: 159,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/3c5b1f8e-7b5f-4d84-bb72-d4bc4eb12bc8/TOTAL+90+III.png",
  },
  {
    handle: "nike-pegasus-premium",
    title: "Nike Pegasus Premium",
    vendor: "Nike",
    price: 109,
    compareAt: 179,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/da0e0776-eb22-4f52-b189-fc54fb2d11a7/PEGASUS+PREMIUM.png",
  },
  {
    handle: "nike-v2k-run",
    title: "Nike V2K Run",
    vendor: "Nike",
    price: 89,
    compareAt: 149,
    image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/49abe3e5-4f9f-4f3b-88a0-07de562c8457/V2K+RUN.png",
  },
  {
    handle: "adidas-samba-og",
    title: "Adidas Samba OG",
    vendor: "Adidas",
    price: 79,
    compareAt: 129,
    image: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/7bee9484e70b4928b510af1800a55632_9366/Samba_OG_Shoes_White_B75806_01_standard.jpg",
  },
  {
    handle: "adidas-handball-spezial",
    title: "Adidas Handball Spezial",
    vendor: "Adidas",
    price: 79,
    compareAt: 129,
    image: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/5765e00a5b1f4dbea9c1aebb0100f700_9366/Handball_Spezial_Shoes_Blue_BD7633_01_standard.jpg",
  },
  {
    handle: "adidas-gazelle-indoor",
    title: "Adidas Gazelle Indoor",
    vendor: "Adidas",
    price: 79,
    compareAt: 129,
    image: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/2b0b2e2f0ea74f2e9eb5af5c00fd88c2_9366/Gazelle_Indoor_Shoes_Blue_IG1643_01_standard.jpg",
  },
  {
    handle: "adidas-sl-72",
    title: "Adidas SL 72",
    vendor: "Adidas",
    price: 69,
    compareAt: 119,
    image: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/c6e2e93e0e694e57b2e0af6a0126c380_9366/SL_72_OG_Shoes_Blue_IE3427_01_standard.jpg",
  },
  {
    handle: "adidas-campus-00s",
    title: "Adidas Campus 00s",
    vendor: "Adidas",
    price: 79,
    compareAt: 129,
    image: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/93e6c07b53db4c8dba16af4600e65e4a_9366/Campus_00s_Shoes_Black_HQ8708_01_standard.jpg",
  },
  {
    handle: "adidas-tokyo",
    title: "Adidas Tokyo",
    vendor: "Adidas",
    price: 69,
    compareAt: 119,
    image: "https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/6ad34dd5a06d4b6f8e07aebb0100e3c6_9366/Tokio_Vintage_Shoes_White_FY6593_01_standard.jpg",
  },
  {
    handle: "new-balance-530",
    title: "New Balance 530",
    vendor: "New Balance",
    price: 79,
    compareAt: 129,
    image: "https://nb.scene7.com/is/image/NB/mr530sg_nb_02_i?$dw_detail_main_lg$&bgc=f1f1f1&layer=1&bgcolor=f1f1f1&blendMode=mult&scale=10&wid=1600&hei=1600",
  },
  {
    handle: "new-balance-550",
    title: "New Balance 550",
    vendor: "New Balance",
    price: 89,
    compareAt: 139,
    image: "https://nb.scene7.com/is/image/NB/bb550wt1_nb_02_i?$dw_detail_main_lg$&bgc=f1f1f1&layer=1&bgcolor=f1f1f1&blendMode=mult&scale=10&wid=1600&hei=1600",
  },
  {
    handle: "new-balance-9060",
    title: "New Balance 9060",
    vendor: "New Balance",
    price: 109,
    compareAt: 179,
    image: "https://nb.scene7.com/is/image/NB/u9060gry_nb_02_i?$dw_detail_main_lg$&bgc=f1f1f1&layer=1&bgcolor=f1f1f1&blendMode=mult&scale=10&wid=1600&hei=1600",
  },
  {
    handle: "new-balance-2002r",
    title: "New Balance 2002R",
    vendor: "New Balance",
    price: 99,
    compareAt: 159,
    image: "https://nb.scene7.com/is/image/NB/m2002rho_nb_02_i?$dw_detail_main_lg$&bgc=f1f1f1&layer=1&bgcolor=f1f1f1&blendMode=mult&scale=10&wid=1600&hei=1600",
  },
  {
    handle: "new-balance-bb550",
    title: "New Balance BB550",
    vendor: "New Balance",
    price: 89,
    compareAt: 139,
    image: "https://nb.scene7.com/is/image/NB/bb550lsw_nb_02_i?$dw_detail_main_lg$&bgc=f1f1f1&layer=1&bgcolor=f1f1f1&blendMode=mult&scale=10&wid=1600&hei=1600",
  },
  {
    handle: "on-cloud-6",
    title: "On Cloud 6",
    vendor: "On",
    price: 99,
    compareAt: 159,
    image: "https://images.ctfassets.net/hnk2vsx53n6l/3PjaNhXOVFC56VOhJBMD2v/42f8b70e1e50be8c47c6e5a7cd07e293/fw23_cloud5_allwhite_m_hero.png",
  },
  {
    handle: "on-cloudrunner-2",
    title: "On Cloudrunner 2",
    vendor: "On",
    price: 109,
    compareAt: 169,
    image: "https://images.ctfassets.net/hnk2vsx53n6l/1LpCnYxVsgjkEj2bKh2qmM/8b4e5e8c5d8a4b6c4f7e8d9a0b1c2d3e/ss24_cloudrunner2_eclipse_m_hero.png",
  },
  {
    handle: "on-cloudsurfer-2",
    title: "On Cloudsurfer 2",
    vendor: "On",
    price: 109,
    compareAt: 169,
    image: "https://images.ctfassets.net/hnk2vsx53n6l/6gKLxN5V6gQ3k7g2q7Y6vK/3f4e5d6c7b8a9d0e1f2a3b4c5d6e7f8g/fw23_cloudsurfer_white_m_hero.png",
  },
  {
    handle: "new-balance-990v6",
    title: "New Balance 990v6",
    vendor: "New Balance",
    price: 119,
    compareAt: 199,
    image: "https://nb.scene7.com/is/image/NB/m990gl6_nb_02_i?$dw_detail_main_lg$&bgc=f1f1f1&layer=1&bgcolor=f1f1f1&blendMode=mult&scale=10&wid=1600&hei=1600",
  },
];

/**
 * Converts a HomeProduct into the ShopifyProduct format used by ProductCard.
 */
export function homeProductToShopifyFormat(product: HomeProduct) {
  return {
    node: {
      id: `gid://home/${product.handle}`,
      title: product.title,
      description: "",
      handle: product.handle,
      vendor: product.vendor,
      productType: "Sneakers",
      tags: [],
      priceRange: { minVariantPrice: { amount: String(product.price), currencyCode: "USD" } },
      images: { edges: [{ node: { url: product.image, altText: product.title } }] },
      variants: {
        edges: [
          {
            node: {
              id: `gid://shopify/ProductVariant/home-${product.handle}`,
              title: "Default",
              price: { amount: String(product.price), currencyCode: "USD" },
              compareAtPrice: { amount: String(product.compareAt), currencyCode: "USD" },
              availableForSale: true,
              selectedOptions: [{ name: "Size", value: "Default" }],
            },
          },
        ],
      },
      options: [{ name: "Size", values: ["Default"] }],
    },
  };
}
