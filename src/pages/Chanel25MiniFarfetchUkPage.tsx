import { useEffect, useState } from "react";
import Chanel25MiniPage from "@/pages/Chanel25MiniPage";
import { configuredVariantId, getActiveLuxuryConfig } from "@/lib/luxuryCheckout";
import { CHANEL_STUDIO_UK_OFFER, buildChanelStudioUkCheckoutUrl, formatStudioUkPounds } from "@/lib/chanelStudioUkOffer";
import headerLogo from "@/assets/chanel-mini-white/farfetch-logo-dark.png.asset.json";
import footerLogo from "@/assets/chanel-mini-white/farfetch-logo-light.png.asset.json";
import kitHero from "@/assets/chanel25black/bag-hero-new.png.asset.json";
import detail from "@/assets/chanel-mini-white/bag-303.png.asset.json";
import interior from "@/assets/chanel-mini-white/bag-304.png.asset.json";
import side from "@/assets/chanel-mini-white/bag-305.png.asset.json";
import front from "@/assets/chanel-mini-white/bag-306.png.asset.json";

/** The kit photo (bag + earrings + box) leads; the close-up shots follow it. */
const gallery = [kitHero.url, front.url, side.url, detail.url, interior.url];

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
      gallery={gallery}
      heroImageClass=""
      headerLogo={headerLogo.url}
      footerLogo={footerLogo.url}
      brandName="FARFETCH"
      hideColors
      simplified
      fixedPrice={{
        label: formatStudioUkPounds(CHANEL_STUDIO_UK_OFFER.price),
      }}
      stockUnits={CHANEL_STUDIO_UK_OFFER.units}
      ctaLabel="Complete Purchase"
      checkoutReady={ready}
      buildCheckoutUrl={buildChanelStudioUkCheckoutUrl}
    />
  );
}
