import { useEffect, useState } from "react";
import { Heart, Truck } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useShippingCountryCode } from "@/components/LocalShippingLabel";
import { productDispatchDate } from "@/lib/productDispatch";
import { cn } from "@/lib/utils";

function PurchaseBenefits() {
  const country = useShippingCountryCode();
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const date = productDispatchDate(today).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
  return (
    <div className="purchase-benefits mt-3 w-full space-y-2 text-foreground" data-no-translate>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-border bg-secondary px-3 py-3 text-xs leading-relaxed">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-checkout-soft" />
          <span>Ships by <strong>{date}</strong></span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5 shrink-0 text-checkout-soft" />
          Local Shipping{country ? ` · ${country}` : ""}
        </span>
      </div>
      <div className="flex items-center justify-center gap-2 rounded-xl bg-offer-soft px-3 py-3 text-sm font-semibold text-offer-foreground">
        <Heart className="h-4 w-4 shrink-0" /> Satisfied customers
      </div>
    </div>
  );
}

/** Main product CTA shows benefits; secondary/sticky CTAs only pulse. */
export function ProductPurchaseButton({ showBenefits = false, className, ...props }: ButtonProps & { showBenefits?: boolean }) {
  return (
    <>
      <Button {...props} className={cn("product-purchase-cta h-auto whitespace-normal font-sans", className)} />
      {showBenefits && <PurchaseBenefits />}
    </>
  );
}