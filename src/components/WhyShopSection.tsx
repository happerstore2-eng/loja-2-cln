import { Truck, RotateCcw, Shield, Star } from "lucide-react";

const trustItems = [
  { icon: Star, title: "Curated Best Sellers", desc: "Hand-picked trending silhouettes from the world's top brands." },
  { icon: Truck, title: "Fast Shipping", desc: "Free express delivery on every order, no minimum required." },
  { icon: Shield, title: "Premium Quality", desc: "Every pair is authenticated and quality-checked before dispatch." },
  { icon: RotateCcw, title: "Clean Streetwear Style", desc: "Sneakers curated for modern, everyday style versatility." },
];

export const WhyShopSection = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
      <h2 className="font-display text-4xl lg:text-5xl tracking-tight mb-10 text-center">WHY SHOP PANTHARI</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {trustItems.map((item) => (
          <div key={item.title} className="text-center p-6 border border-border">
            <item.icon className="h-8 w-8 mx-auto mb-4" strokeWidth={1.5} />
            <h3 className="text-sm font-semibold uppercase tracking-[0.1em] mb-2">{item.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
