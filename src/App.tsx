import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useCartSync } from "@/hooks/useCartSync";
import { useLocaleStore } from "@/stores/localeStore";
import { PixelManager } from "@/components/PixelManager";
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
import BlueHaloBirdWatchShopRedirect from "@/pages/BlueHaloBirdWatchShopRedirect";
import Chanel25MiniStudioPage from "@/pages/Chanel25MiniStudioPage";
import Chanel25MiniFarfetchUkPage from "@/pages/Chanel25MiniFarfetchUkPage";
import Chanel25MiniJPPage from "@/pages/Chanel25MiniJPPage";
import ChanelJapanInfoPage from "@/pages/ChanelJapanInfoPage";
import Chanel25MiniGPage from "@/pages/Chanel25MiniGPage.tsx";
import Chanel25MiniCartPage from "@/pages/Chanel25MiniCartPage.tsx";
import Chanel25MiniWhopPage from "@/pages/Chanel25MiniWhopPage.tsx";
import Bga25Redirect from "@/pages/Bga25Redirect.tsx";
import PaidBagRedirect from "@/pages/PaidBagRedirect.tsx";
import WhopBagPage from "@/pages/WhopBagPage.tsx";
import Chanel25MiniDePage from "@/pages/Chanel25MiniDePage.tsx";
import Chanel25MiniUkPage from "@/pages/Chanel25MiniUkPage.tsx";
import Chanel25MiniWhitePage from "@/pages/Chanel25MiniWhitePage.tsx";
import Chanel25MiniSilverPage from "@/pages/Chanel25MiniSilverPage.tsx";
import Chanel25MiniBurgundyPage from "@/pages/Chanel25MiniBurgundyPage.tsx";
import BagsCollectionPage from "@/pages/BagsCollectionPage.tsx";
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
import PanthariBagPage from "@/pages/PanthariBagPage.tsx";
import LvNeverfullPage from "@/pages/LvNeverfullPage.tsx";
import LvNeverfullNoirPage from "@/pages/LvNeverfullNoirPage.tsx";
import LvBoulognePage from "@/pages/LvBoulognePage.tsx";
import CoachTabbyPage from "@/pages/CoachTabbyPage.tsx";
import LegacyBagRedirect from "@/pages/LegacyBagRedirect.tsx";
import RevyvePage from "@/pages/RevyvePage.tsx";
import RefundRequestPage from "@/pages/RefundRequestPage.tsx";
import ThankYouPage from "@/pages/ThankYouPage.tsx";
import AccountPage from "@/pages/AccountPage.tsx";
import ContactPage from "@/pages/ContactPage.tsx";
import ResetPasswordPage from "@/pages/ResetPasswordPage.tsx";
import DashboardCodPage from "@/pages/DashboardCodPage.tsx";
import VisualWellness from "@/pages/VisualWellness.tsx";
import AdminPixelsPage from "@/pages/AdminPixelsPage.tsx";
import AdminCheckoutsPage from "@/pages/AdminCheckoutsPage.tsx";
import AdminOrdersPage from "@/pages/AdminOrdersPage.tsx";
import AdminAccountingPage from "@/pages/AdminAccountingPage.tsx";
import AdminLiveViewPage from "@/pages/AdminLiveViewPage.tsx";

import AdminReviewsPage from "@/pages/AdminReviewsPage.tsx";
import AdminHubPage from "@/pages/AdminHubPage.tsx";
import AdminMastershopPage from "@/pages/AdminMastershopPage.tsx";
import AdminStoresPage from "@/pages/AdminStoresPage.tsx";
import AdminProductsPage from "@/pages/AdminProductsPage.tsx";
import AdminPageCloakPage from "@/pages/AdminPageCloakPage.tsx";
import AdminShippingPage from "@/pages/AdminShippingPage.tsx";
import AdminCostsPage from "@/pages/AdminCostsPage.tsx";
import AdminConnectionsPage from "@/pages/AdminConnectionsPage.tsx";
import ShopProductPage from "@/pages/ShopProductPage.tsx";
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
import AdminLayout from "@/components/admin/AdminLayout.tsx";
import AccessDeniedPage from "@/pages/AccessDeniedPage.tsx";
import DysonToothbrushPage from "@/pages/DysonToothbrushPage.tsx";
import { DesktopCloaker } from "@/components/DesktopCloaker.tsx";
import { PageCloakRouter } from "@/components/PageCloakRouter.tsx";
import { AutoTranslator } from "@/components/AutoTranslator.tsx";

import NotFound from "./pages/NotFound.tsx";


const queryClient = new QueryClient();

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppContent = () => {
  useCartSync();
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  useEffect(() => { detectLocale(); }, [detectLocale]);
  return (
    <>
      <ScrollToTop />
      <PixelManager />
      <AutoTranslator />
      <DesktopCloaker>
      <PageCloakRouter>
      {/*
        IMPORTANT: Routes are listed explicitly below so Lovable's page-picker
        can discover them. The pixel dashboard still reads the same list from
        src/lib/routeMeta.ts (APP_ROUTE_META) — keep both in sync when adding pages.
      */}
      <Routes>
        <Route path="/access-denied" element={<AccessDeniedPage />} />
        {/* Legacy bag URLs → short URLs */}
        <Route path="/chanel-25-mini" element={<Navigate to="/ch-25" replace />} />
        <Route path="/chanel-25-mini-g" element={<Navigate to="/ch-25-g" replace />} />
        <Route path="/chanel-25-mini-de" element={<Navigate to="/ch-25-de" replace />} />
        <Route path="/chanel-25-mini-uk" element={<Navigate to="/ch-25-uk" replace />} />
        <Route path="/chanel-25-mini-white" element={<Navigate to="/ch-25-wht" replace />} />
        <Route path="/chanel-25-mini-silver" element={<Navigate to="/ch-25-slv" replace />} />
        <Route path="/chanel-25-mini-burgundy" element={<Navigate to="/ch-25-brg" replace />} />
        <Route path="/chanel-25-mini-cart" element={<Navigate to="/ch-25-cart" replace />} />
        <Route path="/lv-neverfull-gm" element={<Navigate to="/lv-nf-gm" replace />} />
        <Route path="/lv-neverfull-noir" element={<Navigate to="/lv-nf-nr" replace />} />
        <Route path="/lv-boulogne" element={<Navigate to="/lv-blg" replace />} />
        <Route path="/coach-tabby-20" element={<Navigate to="/co-tb-20" replace />} />
        <Route path="/ysl-heels-bag" element={<Navigate to="/ysl-hb" replace />} />
        <Route path="/luxe-bag2" element={<Navigate to="/lx-bag" replace />} />
        <Route path="/white-bags" element={<Navigate to="/wht-bags" replace />} />
        <Route path="/" element={<HomeLegacyPage />} />
        <Route path="/home" element={<HomeLegacyPage />} />
        <Route path="/shop" element={<WhiteShopPage />} />
        <Route path="/b/:slug" element={<WhiteBagPage />} />
        <Route path="/track" element={<TrackingPage />} />
        <Route path="/orders" element={<AccountPage />} />
        <Route path="/support" element={<ContactPage />} />
        <Route path="/refund" element={<RefundRequestPage />} />
        <Route path="/p/:slug" element={<PolicyPage />} />

        <Route path="/product/:handle" element={<ProductPage />} />
        <Route path="/policies/:slug" element={<PolicyPage />} />
        <Route path="/nike-mind-001" element={<MindHomePage />} />
        <Route path="/nike-mind-001/shop" element={<NikeMindPage />} />
        <Route path="/nike-mind-001/all" element={<NikeMind001AllPage />} />
        <Route path="/nike-mind-001/product/:handle" element={<MindProductPage />} />
        <Route path="/nike-mind-001/tracking" element={<TrackingPage />} />
        <Route path="/nike-mind-001-jp" element={<NikeMindJPPage />} />
        <Route path="/product/external/:handle" element={<ExternalProductPage />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/collection/:slug" element={<CollectionPage />} />
        <Route path="/quilted-luxe-ring" element={<RingLandingPage />} />
        <Route path="/bodylift-pro" element={<BodyLiftProPage />} />
        <Route path="/qimgo-whitening-jp" element={<QimGoJPPage />} />
        <Route path="/kirari-whitening" element={<KirariPage />} />
        <Route path="/chunta" element={<ChuntaPage />} />
        <Route path="/cloud-max" element={<CloudMaxPage />} />
        <Route path="/nike-mind-002" element={<NikeMind002Page />} />
        <Route path="/cellulift" element={<CelluLiftPage />} />
        <Route path="/cellulift-jp" element={<CelluLiftJPPage />} />
        <Route path="/ch-25" element={<Chanel25MiniPage priceUsd={349} />} />
        <Route path="/kids-laser-tag-blaster-set" element={<KidsLaserTagBlasterSetPage />} />
        <Route path="/blue-halo-bird-watch-br-129" element={<BlueHaloBirdWatchPage />} />
        <Route path="/family-game-projector-gp-59" element={<FamilyGameProjectorPage />} />
        <Route path="/toddler-bee-floor-projector-bp-69" element={<ToddlerBeeFloorProjectorPage />} />
        <Route path="/ch-25-mini" element={<Chanel25MiniStudioPage />} />
        <Route path="/ch-25-mini-uk" element={<Chanel25MiniFarfetchUkPage />} />
        <Route path="/ch-25-jp" element={<Chanel25MiniJPPage />} />
        <Route path="/ch-25-jp/shipping" element={<ChanelJapanInfoPage />} />
        <Route path="/ch-25-jp/returns" element={<ChanelJapanInfoPage />} />
        <Route path="/ch-25-jp/privacy" element={<ChanelJapanInfoPage />} />
        <Route path="/ch-25-jp/terms" element={<ChanelJapanInfoPage />} />
        <Route path="/ch-25-jp/contact" element={<ChanelJapanInfoPage />} />
        <Route path="/ch-25-g" element={<Chanel25MiniGPage />} />
        <Route path="/ch-25-de" element={<Chanel25MiniDePage />} />
        <Route path="/ch-25-uk" element={<Chanel25MiniUkPage />} />
        <Route path="/ch-25-wht" element={<Chanel25MiniWhitePage />} />
        <Route path="/ch-25-slv" element={<Chanel25MiniSilverPage />} />
        <Route path="/ch-25-brg" element={<Chanel25MiniBurgundyPage />} />
        <Route path="/ch-25-cart" element={<Chanel25MiniCartPage />} />
        <Route path="/earrings-kit" element={<EarringsKitPage />} />
        <Route path="/jbl-boombox" element={<JblBoomboxPage />} />
        <Route path="/watch-d2" element={<WatchD2Page />} />
        <Route path="/dyson-airwrap" element={<DysonAirwrapPage />} />
        <Route path="/gravity-glider" element={<GravityGliderPage />} />
        <Route path="/flyball" element={<FlyballPage />} />
        <Route path="/eilik" element={<EilikPage />} />
        <Route path="/ninja-cooker" element={<NinjaCookerPage />} />
        <Route path="/rodent-repellent" element={<RodentRepellentPage />} />
        <Route path="/back-brace" element={<BackBracePage />} />
        <Route path="/balcony-lights" element={<BalconyLightsPage />} />
        <Route path="/ch-whop" element={<Chanel25MiniWhopPage />} />
        <Route path="/bga25" element={<Bga25Redirect />} />
        <Route path="/bgc" element={<PaidBagRedirect />} />
        <Route path="/chbb" element={<PaidBagRedirect />} />
        <Route path="/w/:slug" element={<WhopBagPage />} />
        <Route path="/bags" element={<BagsCollectionPage />} />
        <Route path="/chanel-sneakers" element={<ChanelSneakersPage />} />
        <Route path="/vomero" element={<VomeroPage />} />
        <Route path="/vomero-co" element={<VomeroColPage />} />
        <Route path="/proyector-co" element={<ProyectorColPage />} />
        <Route path="/cloud-6-co" element={<CloudSixColPage />} />
        <Route path="/tenis-blanco-co" element={<TenisBlancoColPage />} />
        <Route path="/lx-bag" element={<LuxeBagPage />} />
        <Route path="/ysl-hb" element={<YslHeelsBagPage />} />
        <Route path="/ysl-heels" element={<YslHeelsPage />} />
        <Route path="/wht-bags" element={<WhiteBagsLandingPage />} />
        <Route path="/pb" element={<PanthariBagPage />} />
        <Route path="/pb-1" element={<PanthariBagPage />} />
        <Route path="/pb-2" element={<PanthariBagPage />} />
        <Route path="/pb-3" element={<PanthariBagPage />} />
        <Route path="/pb-4" element={<PanthariBagPage />} />
        <Route path="/pb-5" element={<PanthariBagPage />} />
        <Route path="/pb-6" element={<PanthariBagPage />} />
        <Route path="/pb-7" element={<PanthariBagPage />} />
        <Route path="/pb-8" element={<PanthariBagPage />} />
        <Route path="/pb-9" element={<PanthariBagPage />} />
        <Route path="/pb-10" element={<PanthariBagPage />} />
        {/* legacy */}
        <Route path="/panthari-bag" element={<Navigate to="/pb" replace />} />
        <Route path="/panthari-bags" element={<Navigate to="/pb" replace />} />
        <Route path="/panthari-bag-1" element={<Navigate to="/pb-1" replace />} />
        <Route path="/panthari-bag-2" element={<Navigate to="/pb-2" replace />} />
        <Route path="/panthari-bag-3" element={<Navigate to="/pb-3" replace />} />
        <Route path="/panthari-bag-4" element={<Navigate to="/pb-4" replace />} />
        <Route path="/panthari-bag-5" element={<Navigate to="/pb-5" replace />} />
        <Route path="/panthari-bag-6" element={<Navigate to="/pb-6" replace />} />
        <Route path="/panthari-bag-7" element={<Navigate to="/pb-7" replace />} />
        <Route path="/panthari-bag-8" element={<Navigate to="/pb-8" replace />} />
        <Route path="/panthari-bag-9" element={<Navigate to="/pb-9" replace />} />
        <Route path="/panthari-bag-10" element={<Navigate to="/pb-10" replace />} />
        <Route path="/lv-nf-gm" element={<LvNeverfullPage />} />
        <Route path="/lv-nf-nr" element={<LvNeverfullNoirPage />} />
        <Route path="/lv-blg" element={<LvBoulognePage />} />
        <Route path="/co-tb-20" element={<CoachTabbyPage />} />
        <Route path="/lv-bb-ttk-1" element={<ShopProductPage handle="lv-bb-ttk-1" />} />
        <Route path="/lv-bb-ttk-2" element={<ShopProductPage handle="lv-bb-ttk-2" />} />
        <Route path="/lv-bb-ttk-3" element={<ShopProductPage handle="lv-bb-ttk-3" />} />
        <Route path="/lv-bb-ttk-4" element={<ShopProductPage handle="lv-bb-ttk-4" />} />
        <Route path="/lv-bb-ttk-5" element={<ShopProductPage handle="lv-bb-ttk-5" />} />

        <Route path="/dy-whop" element={<DysonToothbrushPage />} />
        <Route path="/revyve" element={<RevyvePage />} />
        <Route path="/refund-request" element={<RefundRequestPage />} />
        <Route path="/thank-you" element={<ThankYouPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/dashboard-cod" element={<DashboardCodPage />} />
        <Route path="/visual-wellness/*" element={<VisualWellness />} />
        <Route path="/s/:handle" element={<ShopProductPage />} />
        <Route path="/shop/blue-halo-bird-watch-br-129" element={<BlueHaloBirdWatchShopRedirect />} />
        <Route path="/shop/:handle" element={<ShopProductPage />} />
        {/* Unified admin shell — sidebar + shared header + rotation ticker */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHubPage />} />
          <Route path="live" element={<AdminLiveViewPage />} />
          <Route path="accounting" element={<AdminAccountingPage />} />

          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="cod" element={<DashboardCodPage />} />
          <Route path="checkouts" element={<AdminCheckoutsPage />} />
          <Route path="stores" element={<AdminStoresPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="pixels" element={<AdminPixelsPage />} />
          <Route path="mastershop" element={<AdminMastershopPage />} />
          <Route path="cloaker" element={<AdminPageCloakPage />} />
          <Route path="shipping" element={<AdminShippingPage />} />
          <Route path="costs" element={<AdminCostsPage />} />
          <Route path="connections" element={<AdminConnectionsPage />} />
        </Route>
        {/* Legacy /admin-* routes removed: access admin only via /admin */}

        <Route path="*" element={<NotFound />} />

      </Routes>
      </PageCloakRouter>
      </DesktopCloaker>
    </>
  );
};


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
