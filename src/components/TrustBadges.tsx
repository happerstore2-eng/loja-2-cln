import { Truck, Shield, RotateCcw, CheckCircle } from "lucide-react";

const badges = [
  { icon: Truck, label: "Free Express Shipping" },
  { icon: RotateCcw, label: "30-Day Returns" },
  { icon: Shield, label: "Secure Checkout" },
  { icon: CheckCircle, label: "Premium Quality" },
];

export const TrustBadges = () => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 py-4">
      {badges.map((b) => (
        <div key={b.label} className="flex items-center gap-2 text-muted-foreground">
          <b.icon className="h-4 w-4" strokeWidth={1.5} />
          <span className="text-xs uppercase tracking-[0.1em]">{b.label}</span>
        </div>
      ))}
    </div>
  );
};
