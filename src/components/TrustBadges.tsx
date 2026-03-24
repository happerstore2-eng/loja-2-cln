import { Truck, Shield, RotateCcw, CheckCircle } from "lucide-react";

const badges = [
  { icon: Truck, label: "Free Express Shipping" },
  { icon: RotateCcw, label: "30-Day Returns" },
  { icon: Shield, label: "Secure Checkout" },
  { icon: CheckCircle, label: "Premium Quality" },
];

export const TrustBadges = () => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-10 py-6 border-b border-border">
      {badges.map((b) => (
        <div key={b.label} className="flex items-center gap-2.5 text-muted-foreground">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
            <b.icon className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <span className="text-xs uppercase tracking-[0.1em] font-medium">{b.label}</span>
        </div>
      ))}
    </div>
  );
};