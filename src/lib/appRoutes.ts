/**
 * Single source of truth for app routes.
 * - <App> renders <Route> entries from this list
 * - /admin-pixels reads this list to show which pages a pixel can attach to
 *
 * When you add a new page, add it here and it will automatically appear
 * in the pixel dashboard at /admin-pixels.
 */
import type { ComponentType } from "react";
import Index from "@/pages/Index.tsx";
import ProductPage from "@/pages/ProductPage.tsx";
import PolicyPage from "@/pages/PolicyPage.tsx";
import NikeMindPage from "@/pages/NikeMindPage.tsx";
import MindHomePage from "@/pages/MindHomePage.tsx";
import MindProductPage from "@/pages/MindProductPage.tsx";
import NikeMindJPPage from "@/pages/NikeMindJPPage.tsx";
import ExternalProductPage from "@/pages/ExternalProductPage.tsx";
import TrackingPage from "@/pages/TrackingPage.tsx";
import UnsubscribePage from "@/pages/UnsubscribePage.tsx";
import CollectionPage from "@/pages/CollectionPage.tsx";
import RingLandingPage from "@/pages/RingLandingPage.tsx";
import BodyLiftProPage from "@/pages/BodyLiftProPage.tsx";
import QimGoJPPage from "@/pages/QimGoJPPage.tsx";
import KirariPage from "@/pages/KirariPage.tsx";
import ChuntaPage from "@/pages/ChuntaPage.tsx";
import CloudMaxPage from "@/pages/CloudMaxPage.tsx";
import NikeMind002Page from "@/pages/NikeMind002Page.tsx";
import CelluLiftPage from "@/pages/CelluLiftPage.tsx";
import CelluLiftJPPage from "@/pages/CelluLiftJPPage.tsx";
import NikeMind001AllPage from "@/pages/NikeMind001AllPage.tsx";
import Chanel25MiniPage from "@/pages/Chanel25MiniPage.tsx";
import ChanelSneakersPage from "@/pages/ChanelSneakersPage.tsx";
import VomeroPage from "@/pages/VomeroPage.tsx";
import VomeroColPage from "@/pages/VomeroColPage.tsx";
import ProyectorColPage from "@/pages/ProyectorColPage.tsx";
import RevyvePage from "@/pages/RevyvePage.tsx";
import DashboardCodPage from "@/pages/DashboardCodPage.tsx";
import AdminPixelsPage from "@/pages/AdminPixelsPage.tsx";

export type AppRoute = {
  /** Route pattern as used by react-router (can contain :params and *) */
  path: string;
  /** Friendly label shown in the pixel dashboard */
  label: string;
  /** Component to render */
  component: ComponentType;
  /** Hide from the pixel-dashboard page picker (still routed). */
  hideFromPixelDashboard?: boolean;
};

export const APP_ROUTES: AppRoute[] = [
  { path: "/", label: "Home", component: Index },
  { path: "/product/:handle", label: "Produto (Shopify)", component: ProductPage },
  { path: "/policies/:slug", label: "Políticas", component: PolicyPage },
  { path: "/nike-mind-001", label: "Nike Mind 001 — Landing", component: MindHomePage },
  { path: "/nike-mind-001/shop", label: "Nike Mind 001 — Shop", component: NikeMindPage },
  { path: "/nike-mind-001/all", label: "Nike Mind 001 — All", component: NikeMind001AllPage },
  { path: "/nike-mind-001/product/:handle", label: "Nike Mind 001 — Produto", component: MindProductPage },
  { path: "/nike-mind-001/tracking", label: "Nike Mind 001 — Tracking", component: TrackingPage },
  { path: "/nike-mind-001-jp", label: "Nike Mind 001 JP", component: NikeMindJPPage },
  { path: "/product/external/:handle", label: "Produto Externo", component: ExternalProductPage },
  { path: "/tracking", label: "Tracking", component: TrackingPage },
  { path: "/unsubscribe", label: "Unsubscribe", component: UnsubscribePage, hideFromPixelDashboard: true },
  { path: "/collection/:slug", label: "Coleção", component: CollectionPage },
  { path: "/quilted-luxe-ring", label: "Quilted Luxe Ring", component: RingLandingPage },
  { path: "/bodylift-pro", label: "BodyLift Pro", component: BodyLiftProPage },
  { path: "/qimgo-whitening-jp", label: "QimGo Whitening JP", component: QimGoJPPage },
  { path: "/kirari-whitening", label: "Kirari Whitening", component: KirariPage },
  { path: "/chunta", label: "Chunta", component: ChuntaPage },
  { path: "/cloud-max", label: "Cloud Max", component: CloudMaxPage },
  { path: "/nike-mind-002", label: "Nike Mind 002", component: NikeMind002Page },
  { path: "/cellulift", label: "CelluLift", component: CelluLiftPage },
  { path: "/cellulift-jp", label: "CelluLift JP", component: CelluLiftJPPage },
  { path: "/chanel-25-mini", label: "Chanel 25 Mini", component: Chanel25MiniPage },
  { path: "/chanel-sneakers", label: "Chanel Sneakers", component: ChanelSneakersPage },
  { path: "/vomero", label: "Vomero", component: VomeroPage },
  { path: "/vomero-co", label: "Vomero CO", component: VomeroColPage },
  { path: "/proyector-co", label: "Proyector CO", component: ProyectorColPage },
  { path: "/revyve", label: "Revyve", component: RevyvePage },
  { path: "/dashboard-cod", label: "Dashboard COD", component: DashboardCodPage, hideFromPixelDashboard: true },
  { path: "/admin-pixels", label: "Admin Pixels", component: AdminPixelsPage, hideFromPixelDashboard: true },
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
