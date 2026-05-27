import { MIND_BUNDLE_TIERS, BundleTier } from "@/lib/mindBundles";
import { Check } from "lucide-react";

type Props = {
  qty: number;
  onChange: (qty: number) => void;
  basePrice: number;
};

export const MindBundleSelector = ({ qty, onChange, basePrice }: Props) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[13px] font-bold tracking-wide">Bundle & Save</div>
        <span className="text-[11px] font-bold bg-sale/15 text-sale px-2 py-1 rounded-full">
          Up to 40% OFF
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {MIND_BUNDLE_TIERS.map((tier: BundleTier) => {
          const active = qty === tier.qty;
          const unitPrice = Math.round(basePrice * (1 - tier.discount) * 100) / 100;
          const total = Math.round(unitPrice * tier.qty * 100) / 100;
          return (
            <button
              key={tier.qty}
              type="button"
              onClick={() => onChange(tier.qty)}
              className={`relative text-left p-3 rounded-2xl border-2 transition-all ${
                active
                  ? "border-foreground bg-foreground/[0.04] shadow-[0_10px_25px_rgba(0,0,0,0.08)]"
                  : "border-border bg-background hover:border-foreground/50"
              } ${tier.qty === 4 ? "ring-1 ring-sale/40" : ""}`}
            >
              {tier.discount > 0 && (
                <span className="absolute -top-2 right-2 text-[10px] font-extrabold bg-sale text-sale-foreground px-2 py-0.5 rounded-full uppercase tracking-wider">
                  -{Math.round(tier.discount * 100)}%
                </span>
              )}
              <div className="flex items-center gap-2 mb-1">
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    active ? "border-foreground bg-foreground" : "border-border"
                  }`}
                >
                  {active && <Check className="w-2.5 h-2.5 text-background" />}
                </div>
                <span className="text-sm font-extrabold">{tier.label}</span>
              </div>
              <div className="text-[11px] text-muted-foreground font-semibold leading-tight">
                {tier.highlight}
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-sm font-extrabold">${unitPrice.toFixed(2)}</span>
                <span className="text-[10px] text-muted-foreground">/ pair</span>
              </div>
              {tier.qty > 1 && (
                <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">
                  Total: ${total.toFixed(2)}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
