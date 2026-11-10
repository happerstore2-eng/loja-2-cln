import { useEffect, useState } from "react";
import Chanel25MiniPage from "@/pages/Chanel25MiniPage";
import { configuredVariantId, getActiveLuxuryConfig } from "@/lib/luxuryCheckout";
import {
  CHANEL_STUDIO_UK_GALLERY,
  CHANEL_STUDIO_UK_HERO_IMAGE_CLASS,
  CHANEL_STUDIO_UK_OFFER,
  buildChanelStudioUkCheckoutUrl,
  formatStudioUkPounds,
} from "@/lib/chanelStudioUkOffer";
import headerLogo from "@/assets/chanel-mini-white/farfetch-logo-dark.png.asset.json";
import footerLogo from "@/assets/chanel-mini-white/farfetch-logo-light.png.asset.json";

export default function Chanel25MiniFarfetchUkPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getActiveLuxuryConfig().then((cfg) => {
      if (!cancelled) setReady(Boolean(configuredVariantId(cfg, CHANEL_STUDIO_UK_OFFER.key)));
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <Chanel25MiniPage
      gallery={CHANEL_STUDIO_UK_GALLERY}
      heroImageClass={CHANEL_STUDIO_UK_HERO_IMAGE_CLASS}
      headerLogo={headerLogo.url}
      footerLogo={footerLogo.url}
      brandName="FARFETCH"
      hideColors
      simplified
      fixedPrice={{ label: formatStudioUkPounds(CHANEL_STUDIO_UK_OFFER.price) }}
      stockUnits={CHANEL_STUDIO_UK_OFFER.units}
      ctaLabel="Complete Purchase"
      checkoutReady={ready}
      buildCheckoutUrl={buildChanelStudioUkCheckoutUrl}
    />
  );
}
