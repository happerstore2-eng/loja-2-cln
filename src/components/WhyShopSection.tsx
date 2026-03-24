import { Truck, RotateCcw, Shield, Star } from "lucide-react";

const trustItems = [
  { icon: Star, title: "Curated Best Sellers", desc: "Hand-picked trending silhouettes from the world's top brands." },
  { icon: Truck, title: "Fast Shipping", desc: "Free express delivery on every order, no minimum required." },
  { icon: Shield, title: "Premium Quality", desc: "Every pair is authenticated and quality-checked before dispatch." },
  { icon: RotateCcw, title: "Easy Returns", desc: "Hassle-free 30-day returns on all unworn items." },
];

export const WhyShopSection = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
      <h2 className="font-display text-4xl lg:text-5xl tracking-tight mb-12 text-center">WHY SHOP PANTHARI</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {trustItems.map((item) => (
          <div key={item.title} className="text-center p-6 lg:p-8 bg-secondary rounded-2xl">
            <div className="w-14 h-14 mx-auto mb-4 bg-background rounded-2xl flex items-center justify-center shadow-sm">
              <item.icon className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.1em] mb-2">{item.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};