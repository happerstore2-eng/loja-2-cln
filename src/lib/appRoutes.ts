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
import HomeLegacyPage from "@/pages/HomeLegacyPage.tsx";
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
import Chanel25MiniGPage from "@/pages/Chanel25MiniGPage.tsx";
import Chanel25MiniDePage from "@/pages/Chanel25MiniDePage.tsx";
import Chanel25MiniUkPage from "@/pages/Chanel25MiniUkPage.tsx";
import Chanel25MiniWhitePage from "@/pages/Chanel25MiniWhitePage.tsx";
import Chanel25MiniSilverPage from "@/pages/Chanel25MiniSilverPage.tsx";
import Chanel25MiniBurgundyPage from "@/pages/Chanel25MiniBurgundyPage.tsx";
import Chanel25MiniCartPage from "@/pages/Chanel25MiniCartPage.tsx";
import Chanel25MiniWhopPage from "@/pages/Chanel25MiniWhopPage.tsx";
import WhopBagPage from "@/pages/WhopBagPage.tsx";
import BagsCollectionPage from "@/pages/BagsCollectionPage.tsx";
import LvNeverfullPage from "@/pages/LvNeverfullPage.tsx";
import LvNeverfullNoirPage from "@/pages/LvNeverfullNoirPage.tsx";
import LvBoulognePage from "@/pages/LvBoulognePage.tsx";
import CoachTabbyPage from "@/pages/CoachTabbyPage.tsx";
import ChanelSneakersPage from "@/pages/ChanelSneakersPage.tsx";
import VomeroPage from "@/pages/VomeroPage.tsx";
import VomeroColPage from "@/pages/VomeroColPage.tsx";
import ProyectorColPage from "@/pages/ProyectorColPage.tsx";
import CloudSixColPage from "@/pages/CloudSixColPage.tsx";
import TenisBlancoColPage from "@/pages/TenisBlancoColPage.tsx";
import LuxeBagPage from "@/pages/LuxeBagPage.tsx";
import YslHeelsBagPage from "@/pages/YslHeelsBagPage.tsx";
import YslHeelsPage from "@/pages/YslHeelsPage.tsx";
import WhiteBagsLandingPage from "@/pages/WhiteBagsLandingPage.tsx";
import DysonToothbrushPage from "@/pages/DysonToothbrushPage.tsx";
import RevyvePage from "@/pages/RevyvePage.tsx";
import RefundRequestPage from "@/pages/RefundRequestPage.tsx";
import ThankYouPage from "@/pages/ThankYouPage.tsx";
import AccountPage from "@/pages/AccountPage.tsx";
import ResetPasswordPage from "@/pages/ResetPasswordPage.tsx";
import DashboardCodPage from "@/pages/DashboardCodPage.tsx";
import AdminPixelsPage from "@/pages/AdminPixelsPage.tsx";
import AdminOrdersPage from "@/pages/AdminOrdersPage.tsx";
import AdminAccountingPage from "@/pages/AdminAccountingPage.tsx";
import AdminReviewsPage from "@/pages/AdminReviewsPage.tsx";
import AdminMastershopPage from "@/pages/AdminMastershopPage.tsx";
import AdminHubPage from "@/pages/AdminHubPage.tsx";
import VisualWellness from "@/pages/VisualWellness.tsx";
import PanthariBagPage from "@/pages/PanthariBagPage.tsx";
import { APP_ROUTE_META, pathMatchesPattern, type AppRouteMeta } from "@/lib/routeMeta";

export { pathMatchesPattern };

export type AppRoute = AppRouteMeta & {
  /** Component to render */
  component: ComponentType;
};

const routeComponents: Record<(typeof APP_ROUTE_META)[number]["path"], ComponentType> = {
  "/": Index,
  "/home": HomeLegacyPage,
  "/product/:handle": ProductPage,
  "/policies/:slug": PolicyPage,
  "/nike-mind-001": MindHomePage,
  "/nike-mind-001/shop": NikeMindPage,
  "/nike-mind-001/all": NikeMind001AllPage,
  "/nike-mind-001/product/:handle": MindProductPage,
  "/nike-mind-001/tracking": TrackingPage,
  "/nike-mind-001-jp": NikeMindJPPage,
  "/product/external/:handle": ExternalProductPage,
  "/tracking": TrackingPage,
  "/unsubscribe": UnsubscribePage,
  "/collection/:slug": CollectionPage,
  "/quilted-luxe-ring": RingLandingPage,
  "/bodylift-pro": BodyLiftProPage,
  "/qimgo-whitening-jp": QimGoJPPage,
  "/kirari-whitening": KirariPage,
  "/chunta": ChuntaPage,
  "/cloud-max": CloudMaxPage,
  "/dy-whop": DysonToothbrushPage,
  "/nike-mind-002": NikeMind002Page,
  "/cellulift": CelluLiftPage,
  "/cellulift-jp": CelluLiftJPPage,
  "/bags": BagsCollectionPage,
  "/chanel-25-mini": Chanel25MiniPage,
  "/chanel-25-mini-g": Chanel25MiniGPage,
  "/chanel-25-mini-de": Chanel25MiniDePage,
  "/chanel-25-mini-uk": Chanel25MiniUkPage,
  "/chanel-25-mini-white": Chanel25MiniWhitePage,
  "/chanel-25-mini-silver": Chanel25MiniSilverPage,
  "/chanel-25-mini-burgundy": Chanel25MiniBurgundyPage,
  "/chanel-25-mini-cart": Chanel25MiniCartPage,
  "/ch-whop": Chanel25MiniWhopPage,
  "/w/:slug": WhopBagPage,
  "/lv-neverfull-gm": LvNeverfullPage,
  "/lv-neverfull-noir": LvNeverfullNoirPage,
  "/lv-boulogne": LvBoulognePage,
  "/coach-tabby-20": CoachTabbyPage,
  "/chanel-sneakers": ChanelSneakersPage,
  "/vomero": VomeroPage,
  "/vomero-co": VomeroColPage,
  "/proyector-co": ProyectorColPage,
  "/cloud-6-co": CloudSixColPage,
  "/tenis-blanco-co": TenisBlancoColPage,
  "/luxe-bag2": LuxeBagPage,
  "/ysl-heels-bag": YslHeelsBagPage,
  "/ysl-heels": YslHeelsPage,
  "/white-bags": WhiteBagsLandingPage,
  "/revyve": RevyvePage,
  "/refund-request": RefundRequestPage,
  "/thank-you": ThankYouPage,
  "/account": AccountPage,
  "/reset-password": ResetPasswordPage,
  "/dashboard-cod": DashboardCodPage,
  "/admin": AdminHubPage,
  "/admin-pixels": AdminPixelsPage,
  "/admin-orders": AdminOrdersPage,
  "/admin-accounting": AdminAccountingPage,
  "/admin-reviews": AdminReviewsPage,
  "/admin-mastershop": AdminMastershopPage,
  "/visual-wellness/*": VisualWellness,
  "/panthari-bag": PanthariBagPage,
  "/panthari-bag-1": PanthariBagPage,
  "/panthari-bag-2": PanthariBagPage,
  "/panthari-bag-3": PanthariBagPage,
  "/panthari-bag-4": PanthariBagPage,
  "/panthari-bag-5": PanthariBagPage,
  "/panthari-bag-6": PanthariBagPage,
  "/panthari-bag-7": PanthariBagPage,
  "/panthari-bag-8": PanthariBagPage,
  "/panthari-bag-9": PanthariBagPage,
  "/panthari-bag-10": PanthariBagPage,
};

export const APP_ROUTES: AppRoute[] = APP_ROUTE_META.map((route) => ({
  ...route,
  component: routeComponents[route.path],
}));
