import { Link } from "react-router-dom";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";

import chuntaWhiteBlue from "@/assets/chunta-white-blue.png";
import chuntaBeigeOrange from "@/assets/chunta-beige-orange.png";
import chuntaGreen from "@/assets/chunta-green.png";
import chuntaMintPurple from "@/assets/chunta-mint-purple.png";
import chuntaOrange from "@/assets/chunta-orange.png";

import blackChrome1 from "@/assets/mnd001/black-chrome-1.webp";
import solarRed1 from "@/assets/mnd001/solar-red-1.webp";
import smokeGrey1 from "@/assets/mnd001/smoke-grey-1.webp";
import geodeTeal1 from "@/assets/mnd001/geode-teal-1.png";

import mnd002Grey from "@/assets/mnd002/grey-1.jpg";
import mnd002Black from "@/assets/mnd002/black-1.jpg";
import mnd002Pink from "@/assets/mnd002/pink-1.png";

interface Item {
  title: string;
  vendor: string;
  price: number;
  compareAt: number;
  image: string;
  href: string;
  badge?: string;
}

const CHUNTA_ITEMS: Item[] = [
  { title: "Ultra-Confort — Arctic Blue", vendor: "Panthari", price: 119, compareAt: 189, image: chuntaWhiteBlue, href: "/chunta", badge: "New" },
  { title: "Ultra-Confort — Flame Red", vendor: "Panthari", price: 119, compareAt: 189, image: chuntaBeigeOrange, href: "/chunta" },
  { title: "Ultra-Confort — Neon Green", vendor: "Panthari", price: 119, compareAt: 189, image: chuntaGreen, href: "/chunta" },
  { title: "Ultra-Confort — Blue Ice", vendor: "Panthari", price: 119, compareAt: 189, image: chuntaMintPurple, href: "/chunta" },
  { title: "Ultra-Confort — Sunset", vendor: "Panthari", price: 119, compareAt: 189, image: chuntaOrange, href: "/chunta" },
];

const MIND_ITEMS: Item[] = [
  { title: "Mind 001 Geode Teal", vendor: "Nike Mind", price: 99, compareAt: 383, image: geodeTeal1, href: "/product/external/mnd-001-geode-teal", badge: "New" },
  { title: "Mind 001 Black Chrome", vendor: "Nike Mind", price: 99, compareAt: 278, image: blackChrome1, href: "/product/external/mnd-001-black-chrome" },
  { title: "Mind 001 Solar Red", vendor: "Nike Mind", price: 99, compareAt: 293, image: solarRed1, href: "/product/external/mnd-001-solar-red" },
  { title: "Mind 001 Light Smoke Grey", vendor: "Nike Mind", price: 99, compareAt: 274, image: smokeGrey1, href: "/product/external/mnd-001-light-smoke-grey" },
  { title: "Mind 002 Grey", vendor: "Nike Mind", price: 99, compareAt: 359, image: mnd002Grey, href: "/nike-mind-002" },
  { title: "Mind 002 Black", vendor: "Nike Mind", price: 99, compareAt: 359, image: mnd002Black, href: "/nike-mind-002" },
  { title: "Mind 002 Pink", vendor: "Nike Mind", price: 99, compareAt: 359, image: mnd002Pink, href: "/nike-mind-002" },
];

const Card = ({ item }: { item: Item }) => {
  const currency = useLiveCurrency();
  const off = Math.round(((item.compareAt - item.price) / item.compareAt) * 100);
  return (
    <Link to={item.href} className="group block">
      <div className="relative aspect-square bg-secondary overflow-hidden mb-3 rounded-2xl">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <span className="absolute top-3 left-3 bg-sale text-sale-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
          -{off}%
        </span>
        {item.badge && (
          <span className="absolute top-3 right-3 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
            {item.badge}
          </span>
        )}
      </div>
      <div className="px-1">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">{item.vendor}</p>
        <h3 className="text-sm font-semibold leading-tight mb-1.5 group-hover:underline">{item.title}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground line-through">{formatPrice(item.compareAt, currency)}</span>
          <span className="text-sm font-bold text-sale">{formatPrice(item.price, currency)}</span>
        </div>
      </div>
    </Link>
  );
};

export const FeaturedSneakers = () => {
  return (
    <>
      {/* CHUNTA spotlight */}
      <section id="featured" className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
        <div className="flex items-end justify-between mb-10 gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 font-medium">Featured Drop</p>
            <h2 className="font-display text-4xl lg:text-5xl tracking-tight">PANTHARI Ultra-Confort</h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-xl">Carbon plate. Five colorways. Built to fly.</p>
          </div>
          <Link to="/chunta" className="hidden sm:inline-block btn-outline text-xs px-5 py-2.5 whitespace-nowrap">
            SHOP Ultra-Confort →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
          {CHUNTA_ITEMS.map((item) => (
            <Card key={item.title} item={item} />
          ))}
        </div>
      </section>

      {/* Mind 001 + 002 */}
      <section id="nike-mind" className="container mx-auto px-4 lg:px-8 pb-16 lg:pb-24">
        <div className="mb-10">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 font-medium">Also Trending</p>
          <h2 className="font-display text-4xl lg:text-5xl tracking-tight">NIKE MIND COLLECTION</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-xl">The 001 and 002 silhouettes — premium materials, signature comfort.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 lg:gap-6">
          {MIND_ITEMS.map((item) => (
            <Card key={item.title} item={item} />
          ))}
        </div>
      </section>
    </>
  );
};
