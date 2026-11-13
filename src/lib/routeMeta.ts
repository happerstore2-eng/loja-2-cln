export type AppRouteMeta = {
  /** Route pattern as used by react-router (can contain :params and *) */
  path: string;
  /** Friendly label shown in the pixel dashboard */
  label: string;
  /** Hide from the pixel-dashboard page picker (still routed). */
  hideFromPixelDashboard?: boolean;
};

export const APP_ROUTE_META: readonly AppRouteMeta[] = [
  { path: "/", label: "Home" },
  { path: "/home", label: "Home (antiga · marcas e bolsas)" },
  { path: "/shop", label: "Shop All Bags (white)" },
  { path: "/b/:slug", label: "Bolsa (white)" },
  { path: "/track", label: "Rastreio (white)" },
  { path: "/orders", label: "Meus pedidos (white)" },
  { path: "/support", label: "Contato (white)" },
  { path: "/refund", label: "Reembolso (white)" },
  { path: "/p/:slug", label: "Políticas (white)" },
  { path: "/product/:handle", label: "Produto (Shopify)" },
  { path: "/s/:handle", label: "Produto (Loja)" },
  { path: "/w/:slug", label: "Bolsa (Whop)" },
  { path: "/policies/:slug", label: "Políticas" },
  { path: "/nike-mind-001", label: "Nike Mind 001 — Landing" },
  { path: "/nike-mind-001/shop", label: "Nike Mind 001 — Shop" },
  { path: "/nike-mind-001/all", label: "Nike Mind 001 — All" },
  { path: "/nike-mind-001/product/:handle", label: "Nike Mind 001 — Produto" },
  { path: "/nike-mind-001/tracking", label: "Nike Mind 001 — Tracking" },
  { path: "/nike-mind-001-jp", label: "Nike Mind 001 JP" },
  { path: "/product/external/:handle", label: "Produto Externo" },
  { path: "/tracking", label: "Tracking" },
  { path: "/unsubscribe", label: "Unsubscribe", hideFromPixelDashboard: true },
  { path: "/collection/:slug", label: "Coleção" },
  { path: "/quilted-luxe-ring", label: "Quilted Luxe Ring" },
  { path: "/bodylift-pro", label: "BodyLift Pro" },
  { path: "/qimgo-whitening-jp", label: "QimGo Whitening JP" },
  { path: "/kirari-whitening", label: "Kirari Whitening" },
  { path: "/chunta", label: "Chunta" },
  { path: "/cloud-max", label: "Cloud Max" },
  { path: "/dy-whop", label: "Dyson CameraJet" },
  { path: "/nike-mind-002", label: "Nike Mind 002" },
  { path: "/cellulift", label: "CelluLift" },
  { path: "/cellulift-jp", label: "CelluLift JP" },
  { path: "/bags", label: "All Bags Collection" },
  { path: "/ch-25", label: "Chanel 25 Mini" },
  { path: "/ch-25-mini", label: "CHANEL 25 Mini · White-background photos" },
  { path: "/ch-25-mini-uk", label: "CHANEL 25 Mini · FARFETCH UK £149" },
  { path: "/ch-25-jp", label: "CHANEL 25 Mini · Japão ¥34,900" },
  { path: "/ch-25-jp/shipping", label: "CH-25 Japão · 配送" },
  { path: "/ch-25-jp/returns", label: "CH-25 Japão · 返品" },
  { path: "/ch-25-jp/privacy", label: "CH-25 Japão · プライバシー" },
  { path: "/ch-25-jp/terms", label: "CH-25 Japão · 利用規約" },
  { path: "/ch-25-jp/contact", label: "CH-25 Japão · お問い合わせ" },
  { path: "/ch-25-g", label: "Chanel 25 Mini · G (Black + Gift)" },
  { path: "/ch-25-de", label: "Chanel 25 Mini · DE (Alemão)" },
  { path: "/ch-25-uk", label: "Chanel 25 Mini · UK (Inglês · €249)" },
  { path: "/ch-25-wht", label: "Chanel 25 Mini · White" },
  { path: "/ch-25-slv", label: "Chanel 25 Mini · Silver" },
  { path: "/ch-25-brg", label: "Chanel 25 Mini · Burgundy" },
  { path: "/ch-25-cart", label: "Chanel 25 Mini (Cart)" },
  { path: "/earrings-kit", label: "Chanel + Gucci Earrings Kit" },
  { path: "/jbl-boombox", label: "JBL Boombox 4 (Landing)" },
  { path: "/watch-d2", label: "Watch D2 (Landing)" },
  { path: "/dyson-airwrap", label: "Dyson Airwrap Co-anda2x (Landing · UK £129)" },
  { path: "/gravity-glider", label: "Gravity Glider (Isolated Landing)" },
  { path: "/flyball", label: "Flyball (Christmas · 3 for 1 · Worldwide)" },
  { path: "/eilik", label: "Eilik Desk Robot (US$79)" },
  { path: "/ninja-cooker", label: "Ninja PossibleCooker + Free Knife Set (US$99)" },
  { path: "/lv-nf-gm", label: "LV Neverfull GM" },
  { path: "/lv-nf-nr", label: "LV Neverfull MM Noir" },
  { path: "/lv-blg", label: "LV Monogram Boulogne" },
  { path: "/co-tb-20", label: "Coach Tabby Shoulder 20" },
  { path: "/chanel-sneakers", label: "Chanel Sneakers" },
  { path: "/vomero", label: "Vomero" },
  { path: "/vomero-co", label: "Vomero CO" },
  { path: "/proyector-co", label: "Proyector CO" },
  { path: "/cloud-6-co", label: "On Cloud 6 CO" },
  { path: "/tenis-blanco-co", label: "Tenis Blanco CO" },
  { path: "/lx-bag", label: "Luxe Bag (EN)" },
  { path: "/ysl-hb", label: "YSL Heels + Handbag" },
  { path: "/ysl-heels", label: "YSL Heels (só sapato)" },
  { path: "/wht-bags", label: "White Bags Landing" },
  { path: "/revyve", label: "Revyve" },
  { path: "/refund-request", label: "Refund Request" },
  { path: "/thank-you", label: "Thank You (EN)" },
  { path: "/account", label: "Customer Account" },
  { path: "/contact", label: "Contact" },
  { path: "/reset-password", label: "Reset Password", hideFromPixelDashboard: true },
  { path: "/dashboard-cod", label: "Dashboard COD", hideFromPixelDashboard: true },
  { path: "/admin", label: "Admin Hub", hideFromPixelDashboard: true },
  { path: "/admin-pixels", label: "Admin Pixels", hideFromPixelDashboard: true },
  { path: "/admin-checkouts", label: "Admin Checkouts", hideFromPixelDashboard: true },
  { path: "/admin-orders", label: "Admin Pedidos", hideFromPixelDashboard: true },
  { path: "/admin-accounting", label: "Admin Contabilidade", hideFromPixelDashboard: true },
  { path: "/admin-reviews", label: "Admin Reviews", hideFromPixelDashboard: true },
  { path: "/admin-mastershop", label: "Admin Mastershop", hideFromPixelDashboard: true },
  { path: "/visual-wellness/*", label: "Visual Wellness Journal" },
  { path: "/admin/cloaker", label: "Admin — Cloaker de Páginas", hideFromPixelDashboard: true },
  { path: "/pb", label: "Panthari Bag Landing", hideFromPixelDashboard: true },
  { path: "/pb-1", label: "Panthari Bag Landing 1", hideFromPixelDashboard: true },
  { path: "/pb-2", label: "Panthari Bag Landing 2", hideFromPixelDashboard: true },
  { path: "/pb-3", label: "Panthari Bag Landing 3", hideFromPixelDashboard: true },
  { path: "/pb-4", label: "Panthari Bag Landing 4", hideFromPixelDashboard: true },
  { path: "/pb-5", label: "Panthari Bag Landing 5", hideFromPixelDashboard: true },
  { path: "/pb-6", label: "Panthari Bag Landing 6", hideFromPixelDashboard: true },
  { path: "/pb-7", label: "Panthari Bag Landing 7", hideFromPixelDashboard: true },
  { path: "/pb-8", label: "Panthari Bag Landing 8", hideFromPixelDashboard: true },
  { path: "/pb-9", label: "Panthari Bag Landing 9", hideFromPixelDashboard: true },
  { path: "/pb-10", label: "Panthari Bag Landing 10", hideFromPixelDashboard: true },
];

/** Check if a real pathname matches a route pattern (with :params or trailing *). */
export function pathMatchesPattern(pathname: string, pattern: string): boolean {
  if (pattern === pathname) return true;
  const regex = new RegExp(
    "^" +
      pattern
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/:[^/]+/g, "[^/]+")
        .replace(/\*/g, ".*") +
      "$",
  );
  return regex.test(pathname);
}