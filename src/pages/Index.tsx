import { Link } from "react-router-dom";
import { ArrowRight, Truck, ShieldCheck, RotateCcw, Sparkles } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";

import bannerCollection from "@/assets/luxe-bag/banner-collection.jpg";
import bagBlack from "@/assets/luxe-bag/bag-black.jpg";
import bagTan from "@/assets/luxe-bag/bag-tan.jpg";
import bagIvory from "@/assets/luxe-bag/bag-ivory.jpg";
import bagMain from "@/assets/luxe-bag/main.jpg";
import bagDetail from "@/assets/luxe-bag/detail.jpg";
import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";

const SHOP = "/luxe-bag2";

/* ============================ BAGS (no brands) ============================ */
const BAGS = [
  { name: "The Everyday Bag · Black", price: 129, compare: 249, image: bagBlack },
  { name: "The Everyday Bag · Tan", price: 129, compare: 249, image: bagTan },
  { name: "The Everyday Bag · Ivory", price: 129, compare: 249, image: bagIvory },
  { name: "The Structured Tote", price: 149, compare: 289, image: bagMain },
  { name: "The Soft Shoulder Bag", price: 139, compare: 269, image: bagDetail },
];

const PROMISES = [
  { icon: Truck, title: "Complimentary Shipping", text: "Free worldwide delivery on every order." },
  { icon: RotateCcw, title: "30-Day Returns", text: "Free returns and exchanges, no questions asked." },
  { icon: ShieldCheck, title: "Secure Payment", text: "SSL-encrypted checkout with trusted providers." },
  { icon: Sparkles, title: "Crafted With Care", text: "Made by hand in our atelier." },
];

const EDIT = [
  { title: "The Everyday Icon", text: "A quiet silhouette. Considered proportions. The one piece that finishes every look." },
  { title: "Crafted Slowly", text: "Cut, stitched and finished by hand. Each piece is inspected before it leaves our atelier." },
  { title: "Timeless By Design", text: "Neutral palettes and clean lines — pieces made to outlive a season." },
];

const Index = () => {
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);

  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader staticNav />

      <main className="bg-white">
        {/* BAG BANNER */}
        <section>
          <Link to={SHOP} className="block relative">
            <img src={bannerCollection} alt="The bag collection" className="w-full h-[46vh] md:h-[62vh] object-cover" />
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6">
              <p className="text-[10px] uppercase tracking-[0.5em] mb-4 opacity-90">The Bag Collection</p>
              <h1 className="font-serif text-4xl lg:text-6xl tracking-tight mb-6">Carry it every day.</h1>
              <span className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-8 py-4">
                Shop Bags <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </section>

        {/* BAGS GRID */}
        <section className="container mx-auto px-6 lg:px-10 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">The Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight">Featured Bags</h2>
            </div>
            <Link to={SHOP} className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:opacity-60">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {BAGS.map((b) => (
              <Link key={b.name} to={SHOP} className="group flex flex-col">
                <div className="aspect-square overflow-hidden bg-neutral-100 rounded-2xl mb-4">
                  <img src={b.image} alt={b.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                </div>
                <h3 className="font-serif text-base lg:text-lg tracking-tight mb-1">{b.name}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{fmt(b.price)}</span>
                  <span className="text-neutral-400 line-through text-xs">{fmt(b.compare)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* LIFESTYLE BANNER */}
        <section>
          <Link to={SHOP} className="block relative">
            <img src={lifestyle} alt="Bags worn every day" className="w-full h-[38vh] md:h-[52vh] object-cover" loading="lazy" />
          </Link>
        </section>

        {/* PROMISES */}
        <section className="border-t border-black/10">
          <div className="container mx-auto px-6 lg:px-10 py-16 grid grid-cols-2 lg:grid-cols-4 gap-10">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="text-center">
                <Icon className="w-5 h-5 mx-auto mb-4" strokeWidth={1.2} />
                <h3 className="text-[11px] uppercase tracking-[0.25em] mb-2">{title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* THREE PILLARS */}
        <section className="border-t border-black/10">
          <div className="container mx-auto px-6 lg:px-10 py-20 grid md:grid-cols-3 gap-10 md:gap-16">
            {EDIT.map((e) => (
              <div key={e.title}>
                <div className="w-8 h-px bg-black mb-5" />
                <h3 className="font-serif text-xl mb-3 tracking-tight">{e.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{e.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <MaisonFooter staticNav />
    </div>
  );
};

export default Index;
