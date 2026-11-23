import { useEffect, useState, type ReactNode } from "react";
import { Star, Truck } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useShippingCountryCode } from "@/components/LocalShippingLabel";
import { productDispatchDate } from "@/lib/productDispatch";
import { cn } from "@/lib/utils";
import { useLocaleStore } from "@/stores/localeStore";
import avatar1 from "@/assets/trust-avatars/avatar-1.jpg";
import avatar3 from "@/assets/trust-avatars/avatar-3.jpg";
import avatar5 from "@/assets/trust-avatars/avatar-5.jpg";

/** Owner requirement: female customer photos only. */
const TRUST_AVATARS = [avatar1, avatar3, avatar5];

/** `translatable` lets the page-wide auto-translator localize this block (worldwide pages); default stays fixed English/Japanese. */
function PurchaseBenefits({ trustLine, language = "en", translatable = false, shippingCountry }: { trustLine?: string; language?: "en" | "ja"; translatable?: boolean; shippingCountry?: string }) {
  const japanese = language === "ja";
  const visitorLanguage = useLocaleStore((s) => s.language);
  const detectedCountry = useShippingCountryCode();
  const country = shippingCountry ?? detectedCountry;
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const date = productDispatchDate(today).toLocaleDateString(japanese ? "ja-JP" : translatable ? visitorLanguage : "en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
  return (
    <div className="purchase-benefits mt-3 w-full space-y-2 text-foreground" data-no-translate={translatable ? undefined : true}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-border bg-secondary px-3 py-3 text-xs leading-relaxed">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-checkout-soft" />
          <span>{japanese ? "発送予定：" : "Ships by "}<strong data-no-translate>{date}</strong></span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5 shrink-0 text-checkout-soft" />
          {japanese ? "国内配送 · 日本" : `Local Shipping${country ? ` · ${country}` : ""}`}
        </span>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary px-3 py-3 text-left">
        <div className="flex shrink-0 items-center">
          {TRUST_AVATARS.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              width={56}
              height={56}
              className={cn(
                "h-9 w-9 rounded-full border-2 border-background object-cover",
                i > 0 && "-ml-3",
              )}
            />
          ))}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-bold leading-tight text-foreground">{japanese ? "10万人以上のお客様に選ばれています" : "Trusted by 100K+ customers"}</p>
            <span className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-amber-500 text-amber-500" />
              ))}
            </span>
          </div>
          <p className="mt-1 text-xs leading-snug text-muted-foreground">
            {trustLine ?? (japanese ? "Panthariでお気に入りのバッグを見つけたお客様。" : "who ordered their bag here and wear theirs every day.")}
          </p>
        </div>
      </div>
    </div>
  );
}

/** Main product CTA shows benefits; secondary/sticky CTAs only pulse. */
/** `shippingCountry` pins the "Local Shipping" label for fixed-market pages (e.g. "UK"). */
export function ProductPurchaseButton({ showBenefits = false, trustLine, benefitsLanguage, benefitsTranslatable, shippingCountry, belowButton, className, ...props }: ButtonProps & { showBenefits?: boolean; trustLine?: string; benefitsLanguage?: "en" | "ja"; benefitsTranslatable?: boolean; shippingCountry?: string; belowButton?: ReactNode }) {
  return (
    <>
      <Button {...props} className={cn("product-purchase-cta h-auto whitespace-normal font-sans", className)} />
      {belowButton}
      {showBenefits && <PurchaseBenefits trustLine={trustLine} language={benefitsLanguage} translatable={benefitsTranslatable} shippingCountry={shippingCountry} />}
    </>
  );
}
