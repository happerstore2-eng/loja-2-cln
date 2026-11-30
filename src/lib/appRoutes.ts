/**
 * Single source of truth for app routes.
 * - <App> renders <Route> entries from this list
 * - /admin-pixels reads this list to show which pages a pixel can attach to
 *
 * When you add a new page, add it here and it will automatically appear
 * in the pixel dashboard at /admin-pixels.
 */
import { createElement, type ComponentType } from "react";
import ShopProductPage from "@/pages/ShopProductPage.tsx";
const AlmaBbTtk1 = () => createElement(ShopProductPage, { handle: "lv-bb-ttk-1" });
const AlmaBbTtk2 = () => createElement(ShopProductPage, { handle: "lv-bb-ttk-2" });
const AlmaBbTtk3 = () => createElement(ShopProductPage, { handle: "lv-bb-ttk-3" });
const AlmaBbTtk4 = () => createElement(ShopProductPage, { handle: "lv-bb-ttk-4" });
const AlmaBbTtk5 = () => createElement(ShopProductPage, { handle: "lv-bb-ttk-5" });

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
import KidsLaserTagBlasterSetPage from "@/pages/KidsLaserTagBlasterSetPage";
import BlueHaloBirdWatchPage from "@/pages/BlueHaloBirdWatchPage";
import FamilyGameProjectorPage from "@/pages/FamilyGameProjectorPage";
import ToddlerBeeFloorProjectorPage from "@/pages/ToddlerBeeFloorProjectorPage";
import Chanel25MiniStudioPage from "@/pages/Chanel25MiniStudioPage";
import Chanel25MiniFarfetchUkPage from "@/pages/Chanel25MiniFarfetchUkPage";
import Chanel25MiniJPPage from "@/pages/Chanel25MiniJPPage";
import ChanelJapanInfoPage from "@/pages/ChanelJapanInfoPage";
import Chanel25MiniGPage from "@/pages/Chanel25MiniGPage.tsx";
import Chanel25MiniDePage from "@/pages/Chanel25MiniDePage.tsx";
import Chanel25MiniUkPage from "@/pages/Chanel25MiniUkPage.tsx";
import Chanel25MiniWhitePage from "@/pages/Chanel25MiniWhitePage.tsx";
import Chanel25MiniSilverPage from "@/pages/Chanel25MiniSilverPage.tsx";
import Chanel25MiniBurgundyPage from "@/pages/Chanel25MiniBurgundyPage.tsx";
import Chanel25MiniCartPage from "@/pages/Chanel25MiniCartPage.tsx";
import Chanel25MiniWhopPage from "@/pages/Chanel25MiniWhopPage.tsx";
import Bga25Redirect from "@/pages/Bga25Redirect.tsx";
import PaidBagRedirect from "@/pages/PaidBagRedirect.tsx";
import WhopBagPage from "@/pages/WhopBagPage.tsx";
import BagsCollectionPage from "@/pages/BagsCollectionPage.tsx";
import LvNeverfullPage from "@/pages/LvNeverfullPage.tsx";
import LvNeverfullNoirPage from "@/pages/LvNeverfullNoirPage.tsx";
import LvBoulognePage from "@/pages/LvBoulognePage.tsx";
import CoachTabbyPage from "@/pages/CoachTabbyPage.tsx";
import LegacyBagRedirect from "@/pages/LegacyBagRedirect.tsx";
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
import WhiteBagPage from "@/pages/WhiteBagPage.tsx";
import WhiteShopPage from "@/pages/WhiteShopPage.tsx";
import DysonToothbrushPage from "@/pages/DysonToothbrushPage.tsx";
import RevyvePage from "@/pages/RevyvePage.tsx";
import RefundRequestPage from "@/pages/RefundRequestPage.tsx";
import ThankYouPage from "@/pages/ThankYouPage.tsx";
import AccountPage from "@/pages/AccountPage.tsx";
import ContactPage from "@/pages/ContactPage.tsx";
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
import EarringsKitPage from "@/pages/EarringsKitPage.tsx";
import JblBoomboxPage from "@/pages/JblBoomboxPage.tsx";
import WatchD2Page from "@/pages/WatchD2Page.tsx";
import DysonAirwrapPage from "@/pages/DysonAirwrapPage.tsx";
import GravityGliderPage from "@/pages/GravityGliderPage.tsx";
import FlyballPage from "@/pages/FlyballPage.tsx";
import EilikPage from "@/pages/EilikPage.tsx";
import NinjaCookerPage from "@/pages/NinjaCookerPage.tsx";
import RodentRepellentPage from "@/pages/RodentRepellentPage.tsx";
import BackBracePage from "@/pages/BackBracePage.tsx";
import BalconyLightsPage from "@/pages/BalconyLightsPage.tsx";
import { APP_ROUTE_META, pathMatchesPattern, type AppRouteMeta } from "@/lib/routeMeta";

export { pathMatchesPattern };

export type AppRoute = AppRouteMeta & {
  /** Component to render */
  component: ComponentType;
};

const routeComponents: Record<(typeof APP_ROUTE_META)[number]["path"], ComponentType> = {
  "/": HomeLegacyPage,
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
  "/ch-25": Chanel25MiniPage,
  "/kids-laser-tag-blaster-set": KidsLaserTagBlasterSetPage,
  "/blue-halo-bird-watch-br-129": BlueHaloBirdWatchPage,
  "/family-game-projector-gp-59": FamilyGameProjectorPage,
  "/toddler-bee-floor-projector-bp-69": ToddlerBeeFloorProjectorPage,
  "/ch-25-mini": Chanel25MiniStudioPage,
  "/ch-25-mini-uk": Chanel25MiniFarfetchUkPage,
  "/ch-25-jp": Chanel25MiniJPPage,
  "/ch-25-jp/shipping": ChanelJapanInfoPage,
  "/ch-25-jp/returns": ChanelJapanInfoPage,
  "/ch-25-jp/privacy": ChanelJapanInfoPage,
  "/ch-25-jp/terms": ChanelJapanInfoPage,
  "/ch-25-jp/contact": ChanelJapanInfoPage,
  "/ch-25-g": Chanel25MiniGPage,
  "/ch-25-de": Chanel25MiniDePage,
  "/ch-25-uk": Chanel25MiniUkPage,
  "/ch-25-wht": Chanel25MiniWhitePage,
  "/ch-25-slv": Chanel25MiniSilverPage,
  "/ch-25-brg": Chanel25MiniBurgundyPage,
  "/ch-25-cart": Chanel25MiniCartPage,
  "/earrings-kit": EarringsKitPage,
  "/jbl-boombox": JblBoomboxPage,
  "/watch-d2": WatchD2Page,
  "/dyson-airwrap": DysonAirwrapPage,
  "/gravity-glider": GravityGliderPage,
  "/flyball": FlyballPage,
  "/eilik": EilikPage,
  "/ninja-cooker": NinjaCookerPage,
  "/rodent-repellent": RodentRepellentPage,
  "/back-brace": BackBracePage,
  "/balcony-lights": BalconyLightsPage,
  "/ch-whop": Chanel25MiniWhopPage,
  "/bga25": Bga25Redirect,
  "/bgc": PaidBagRedirect,
  "/chbb": PaidBagRedirect,
  "/w/:slug": WhopBagPage,
  "/lv-nf-gm": LvNeverfullPage,
  "/lv-nf-nr": LvNeverfullNoirPage,
  "/lv-blg": LvBoulognePage,
  "/co-tb-20": CoachTabbyPage,
  "/lv-bb-ttk-1": AlmaBbTtk1,
  "/lv-bb-ttk-2": AlmaBbTtk2,
  "/lv-bb-ttk-3": AlmaBbTtk3,
  "/lv-bb-ttk-4": AlmaBbTtk4,
  "/lv-bb-ttk-5": AlmaBbTtk5,

  "/chanel-sneakers": ChanelSneakersPage,
  "/vomero": VomeroPage,
  "/vomero-co": VomeroColPage,
  "/proyector-co": ProyectorColPage,
  "/cloud-6-co": CloudSixColPage,
  "/tenis-blanco-co": TenisBlancoColPage,
  "/lx-bag": LuxeBagPage,
  "/ysl-hb": YslHeelsBagPage,
  "/ysl-heels": YslHeelsPage,
  "/pb": PanthariBagPage,
  "/pb-1": PanthariBagPage,
  "/pb-2": PanthariBagPage,
  "/pb-3": PanthariBagPage,
  "/pb-4": PanthariBagPage,
  "/pb-5": PanthariBagPage,
  "/pb-6": PanthariBagPage,
  "/pb-7": PanthariBagPage,
  "/pb-8": PanthariBagPage,
  "/pb-9": PanthariBagPage,
  "/pb-10": PanthariBagPage,
  "/wht-bags": WhiteBagsLandingPage,
  "/shop": WhiteShopPage,
  "/b/:slug": WhiteBagPage,
  "/track": TrackingPage,
  "/orders": AccountPage,
  "/support": ContactPage,
  "/refund": RefundRequestPage,
  "/p/:slug": PolicyPage,
  "/revyve": RevyvePage,
  "/refund-request": RefundRequestPage,
  "/thank-you": ThankYouPage,
  "/account": AccountPage,
  "/contact": ContactPage,
  "/reset-password": ResetPasswordPage,
  "/dashboard-cod": DashboardCodPage,
  "/admin": AdminHubPage,
  "/admin-pixels": AdminPixelsPage,
  "/admin-orders": AdminOrdersPage,
  "/admin-accounting": AdminAccountingPage,
  "/admin-reviews": AdminReviewsPage,
  "/admin-mastershop": AdminMastershopPage,
  "/visual-wellness/*": VisualWellness,
};

export const APP_ROUTES: AppRoute[] = APP_ROUTE_META.map((route) => ({
  ...route,
  component: routeComponents[route.path],
}));
