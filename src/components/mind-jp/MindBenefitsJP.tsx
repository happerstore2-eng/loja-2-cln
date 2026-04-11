import { Shield, Award, Gem, Truck } from "lucide-react";

const benefits = [
  { icon: Gem, label: "プレミアム素材" },
  { icon: Shield, label: "正規品保証" },
  { icon: Award, label: "最高品質" },
  { icon: Truck, label: "送料無料" },
];

export const MindBenefitsJP = () => (
  <div className="flex flex-wrap justify-center gap-3 sm:gap-4 my-10">
    {benefits.map((b, i) => (
      <div
        key={i}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-secondary border border-border text-xs font-semibold tracking-wide"
      >
        <b.icon className="w-4 h-4 text-muted-foreground" />
        <span>{b.label}</span>
      </div>
    ))}
  </div>
);
