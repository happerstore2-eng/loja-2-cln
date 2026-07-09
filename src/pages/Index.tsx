import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Star, ChevronLeft, ChevronRight, Truck, ShieldCheck, RotateCcw, Sparkles, ShoppingBag, Gift, Loader2 } from "lucide-react";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { type LuxuryProductKey } from "@/lib/luxuryCheckout";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LuxuryCartDrawer } from "@/components/LuxuryCartDrawer";


import hero from "@/assets/luxe-bag/hero-editorial.jpg";
import bagBlack from "@/assets/luxe-bag/bag-black.jpg";
import bagTan from "@/assets/luxe-bag/bag-tan.jpg";
import bagIvory from "@/assets/luxe-bag/bag-ivory.jpg";
import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";
import bannerCollection from "@/assets/luxe-bag/banner-collection.jpg";
import ugc1 from "@/assets/luxe-bag/ugc-1.jpg";
import ugc2 from "@/assets/luxe-bag/ugc-2.jpg";
import ugc3 from "@/assets/luxe-bag/ugc-3.jpg";
import ugc4 from "@/assets/luxe-bag/ugc-4.jpg";
import ugc5 from "@/assets/luxe-bag/ugc-5.jpg";
import ugc6 from "@/assets/luxe-bag/ugc-6.jpg";
import chanelBag from "@/assets/chanel25black/bag-main.png";
import lvBag from "@/assets/lv-neverfull/bag-main.png.asset.json";
import lvNoirBag from "@/assets/lv-neverfull-noir/bag-main.png.asset.json";
import coachBag from "@/assets/coach-tabby/bag-main.png.asset.json";
import lvBoulogneBag from "@/assets/lv-boulogne/bag-main.png.asset.json";


/* ============================ CATEGORY TILES ============================ */
const CATEGORIES: { name: string; productName: string; image: string; href: string; key: LuxuryProductKey; price: number; compare: number }[] = [
  { name: "Handbags", productName: "Chanel 25 Mini", image: chanelBag, href: "/chanel-25-mini", key: "chanel-25-mini", price: 249, compare: 6900 },
  { name: "Totes", productName: "Louis Vuitton Neverfull GM · Beige", image: lvBag.url, href: "/lv-neverfull-gm", key: "lv-neverfull-gm", price: 210, compare: 1100 },
  { name: "Shoulder", productName: "Louis Vuitton Monogram Boulogne", image: lvBoulogneBag.url, href: "/lv-boulogne", key: "lv-boulogne", price: 190, compare: 1875 },
  { name: "Clutches", productName: "Chanel 25 Mini", image: bagBlack, href: "/chanel-25-mini", key: "chanel-25-mini", price: 249, compare: 6900 },
];

/* ============================ FEATURED BAGS ============================ */
const BAGS: { name: string; tag: string; price: number; compare: number; image: string; href: string; key: LuxuryProductKey }[] = [
  { name: "Chanel 25 Mini", tag: "Bestseller", price: 249, compare: 6900, image: chanelBag, href: "/chanel-25-mini", key: "chanel-25-mini" },
  { name: "Louis Vuitton Neverfull GM · Beige", tag: "New In", price: 210, compare: 1100, image: lvBag.url, href: "/lv-neverfull-gm", key: "lv-neverfull-gm" },
  { name: "Louis Vuitton Neverfull MM · Noir Empreinte", tag: "New In", price: 280, compare: 3800, image: lvNoirBag.url, href: "/lv-neverfull-noir", key: "lv-neverfull-noir" },
  { name: "Louis Vuitton Monogram Boulogne", tag: "New In", price: 190, compare: 1875, image: lvBoulogneBag.url, href: "/lv-boulogne", key: "lv-boulogne" },
  { name: "Coach Tabby Shoulder 20", tag: "Bestseller", price: 129, compare: 249, image: coachBag.url, href: "/coach-tabby-20", key: "coach-tabby-20" },
];

/* ============================ ADD TO CART BUTTON ============================ */
const AddToCartButton = ({
  productKey,
  name,
  image,
  price,
  compare,
  className = "",
  label = "Add to Cart",
}: {
  productKey: LuxuryProductKey;
  name: string;
  image: string;
  price: number;
  compare: number;
  className?: string;
  label?: string;
}) => {
  const addItem = useLuxuryCart((s) => s.addItem);
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ key: productKey, name, image, price, compare });
  };
  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 bg-black text-white text-[10px] uppercase tracking-[0.25em] px-4 py-3 hover:bg-neutral-800 transition ${className}`}
    >
      <ShoppingBag className="w-3.5 h-3.5" />
      {label}
    </button>
  );
};



/* ============================ UGC TESTIMONIAL CAROUSEL ============================ */
const UGC = [
  { img: ugc1, name: "Emily R.", city: "New York", text: "The finish is impeccable. Better than bags I've paid ten times more for." },
  { img: ugc2, name: "Sophia M.", city: "London", text: "I take mine everywhere. It has aged so gracefully." },
  { img: ugc3, name: "Isabella G.", city: "Toronto", text: "Elegant, understated, and beautifully made. Obsessed." },
  { img: ugc4, name: "Chloe D.", city: "Sydney", text: "Perfect proportions, gorgeous leather. Feels like a real investment piece." },
  { img: ugc5, name: "Ava L.", city: "Los Angeles", text: "Wore my clutch to a wedding — I got compliments all night." },
  { img: ugc6, name: "Mia P.", city: "Dublin", text: "The tote fits everything and still looks refined at the office." },
];

const UgcCarousel = () => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div
        ref={ref}
        className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-6 lg:-mx-10 px-6 lg:px-10 pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {UGC.map((u, i) => (
          <figure
            key={i}
            className="snap-start shrink-0 w-[75%] sm:w-[45%] md:w-[32%] lg:w-[24%] bg-neutral-100"
          >
            <div className="aspect-[4/5] overflow-hidden">
              <img src={u.img} alt={u.name} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <figcaption className="p-4">
              <div className="flex mb-2">{[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-black text-black" />)}</div>
              <p className="text-xs leading-relaxed mb-3">"{u.text}"</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">{u.name} · {u.city}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-6">
        <button onClick={() => scroll(-1)} className="w-10 h-10 border border-black flex items-center justify-center hover:bg-black hover:text-white transition" aria-label="Previous"><ChevronLeft className="w-4 h-4" /></button>
        <button onClick={() => scroll(1)} className="w-10 h-10 border border-black flex items-center justify-center hover:bg-black hover:text-white transition" aria-label="Next"><ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

/* ============================ SERVICE PROMISES ============================ */
const PROMISES = [
  { icon: Truck, title: "Complimentary Shipping", text: "Free worldwide delivery on every order." },
  { icon: RotateCcw, title: "30-Day Returns", text: "Free returns and exchanges, no questions asked." },
  { icon: ShieldCheck, title: "Secure Payment", text: "SSL-encrypted checkout with trusted providers." },
  { icon: Sparkles, title: "Crafted With Care", text: "Made by hand in our European atelier." },
];

/* ============================ EDIT PILLARS ============================ */
const EDIT = [
  { title: "The Everyday Icon", text: "A quiet silhouette. Considered proportions. The one bag that finishes every look." },
  { title: "Crafted Slowly", text: "Cut, stitched and finished by hand. Each piece is inspected before it leaves our atelier." },
  { title: "Timeless By Design", text: "Neutral palettes and clean lines — pieces made to outlive a season." },
];

/* ============================ INDEX ============================ */
const Index = () => {
  return (
    <div className="min-h-screen bg-white text-black">
      <TopBar />
      <MaisonHeader />

      <main>
        {/* HERO */}
        <section className="relative">
          <div className="relative w-full h-[75vh] md:h-[88vh] max-h-[900px] overflow-hidden">
            <img src={hero} alt="Panthari editorial" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/15 to-transparent md:bg-gradient-to-r md:from-black/40 md:via-transparent" />
            <div className="relative container mx-auto px-6 lg:px-10 h-full flex items-end pb-16 md:items-center md:pb-0">
              <div className="max-w-xl text-white">
                <p className="text-[10px] uppercase tracking-[0.5em] mb-5 opacity-90">Summer Collection · 2026</p>
                <h1 className="font-serif text-5xl sm:text-6xl lg:text-8xl leading-[0.95] tracking-tight mb-6">
                  The Art<br />of the Bag.
                </h1>
                <p className="text-sm lg:text-base opacity-90 max-w-md mb-8 leading-relaxed">
                  A quiet edit of leather goods — timeless silhouettes, crafted with intention in our European atelier.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/chanel-25-mini" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-8 py-4 hover:opacity-90 transition">
                    Discover <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <a href="#featured" className="inline-flex items-center gap-2 border border-white text-white text-[11px] uppercase tracking-[0.3em] px-8 py-4 hover:bg-white hover:text-black transition">
                    The Collection
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SERVICE STRIP */}
        <section className="border-b border-black/5">
          <div className="container mx-auto px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4 divide-x divide-black/5">
            {PROMISES.map((p, i) => (
              <div key={i} className="flex items-center gap-3 py-5 px-3 md:px-6">
                <p.icon className="w-5 h-5 shrink-0" strokeWidth={1.3} />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.15em] font-medium">{p.title}</p>
                  <p className="text-[10px] text-neutral-500 hidden md:block">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PROMO — BENEFITS + GIFT */}
        <section className="bg-black text-white">
          <div className="container mx-auto px-6 lg:px-10 py-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center">
            <span className="inline-flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.25em]">
              <Truck className="w-3.5 h-3.5" strokeWidth={1.5} /> Free Shipping
            </span>
            <span className="hidden md:inline text-white/30">·</span>
            <span className="inline-flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.25em]">
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} /> 30-Day Returns
            </span>
            <span className="hidden md:inline text-white/30">·</span>
            <span className="inline-flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.25em]">
              <Gift className="w-3.5 h-3.5" strokeWidth={1.5} /> On Your Second Bag — Receive an Exclusive Gift
            </span>
          </div>
        </section>

        {/* CATEGORIES */}
        <section id="categories" className="container mx-auto px-6 lg:px-10 py-20">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">Explore</p>
            <h2 className="font-serif text-3xl lg:text-5xl tracking-tight">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {CATEGORIES.map((c) => (
              <div key={c.name} className="group block">
                <Link to={c.href} className="block">
                  <div className="aspect-[3/4] overflow-hidden bg-neutral-100 mb-4">
                    <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[900ms]" loading="lazy" />
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-serif text-lg tracking-tight">{c.name}</h3>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </div>
                </Link>
                <AddToCartButton productKey={c.key} name={c.productName} image={c.image} price={c.price} compare={c.compare} className="w-full" />
              </div>
            ))}
          </div>
        </section>

        {/* EDITORIAL STATEMENT */}
        <section id="house" className="bg-neutral-50 border-y border-black/5">
          <div className="container mx-auto px-6 lg:px-10 py-24 text-center max-w-3xl">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-5">Panthari</p>
            <h2 className="font-serif text-3xl lg:text-5xl leading-tight tracking-tight mb-6">
              A wardrobe of icons —<br />quiet, refined, enduring.
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed mb-3">
              We design bags the way jewelry is made: slowly, with precision, and with the certainty that they will still feel modern in ten years.
            </p>
            <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 mt-6">— Established in Paris</p>
          </div>
        </section>

        {/* FEATURED BAGS */}
        <section id="featured" className="container mx-auto px-6 lg:px-10 py-20">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">The Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight">Featured Bags</h2>
            </div>
            <Link to="/chanel-25-mini" className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:opacity-60">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex items-center gap-2 mb-8 text-[11px] text-neutral-600">
            <Gift className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Add a second bag to your order and receive an exclusive gift.</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {BAGS.map((b) => (
              <div key={b.name} className="group block">
                <Link to={b.href} className="block">
                  <div className="aspect-[4/5] overflow-hidden bg-neutral-100 mb-4 relative">
                    <img src={b.image} alt={b.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[900ms]" loading="lazy" />
                    <span className="absolute top-3 left-3 bg-white text-black text-[9px] uppercase tracking-[0.2em] px-2.5 py-1">{b.tag}</span>
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500 mb-1">Panthari</p>
                  <h3 className="font-serif text-base lg:text-lg tracking-tight mb-1">{b.name}</h3>
                  <div className="flex items-center gap-2 text-sm mb-3">
                    <span className="font-medium">${b.price}</span>
                    <span className="text-neutral-400 line-through text-xs">${b.compare}</span>
                  </div>
                </Link>
                <AddToCartButton productKey={b.key} name={b.name} image={b.image} price={b.price} compare={b.compare} className="w-full" />
              </div>
            ))}
          </div>
        </section>


        {/* SPLIT — craft */}
        <section id="craft" className="bg-neutral-100">
          <div className="container mx-auto px-6 lg:px-10 py-20 grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-[4/5] overflow-hidden bg-white order-2 md:order-1">
              <img src={bagIvory} alt="Craft" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="order-1 md:order-2">
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">Savoir-Faire</p>
              <h2 className="font-serif text-3xl lg:text-5xl tracking-tight mb-6 leading-tight">
                Made by hand.<br />Made to last.
              </h2>
              <p className="text-sm text-neutral-600 mb-8 leading-relaxed">
                Every bag begins with a single hide, chosen and cut by our master leather artisans. From the first stitch to the final polish, our pieces pass through more than forty hands before reaching yours.
              </p>
              <Link to="/chanel-25-mini" className="inline-flex items-center gap-2 border border-black text-black text-[11px] uppercase tracking-[0.3em] px-7 py-3.5 hover:bg-black hover:text-white transition">
                Explore Craftsmanship <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* THREE PILLARS */}
        <section className="container mx-auto px-6 lg:px-10 py-20">
          <div className="grid md:grid-cols-3 gap-10 md:gap-16">
            {EDIT.map((e) => (
              <div key={e.title}>
                <div className="w-8 h-px bg-black mb-5" />
                <h3 className="font-serif text-xl mb-3 tracking-tight">{e.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{e.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* COLLECTION BANNER */}
        <section className="relative h-[420px] md:h-[560px] overflow-hidden">
          <img src={bannerCollection} alt="Boutique collection" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-black/30" />
          <div className="relative h-full flex items-center justify-center text-center px-6">
            <div className="text-white max-w-xl">
              <p className="text-[10px] uppercase tracking-[0.5em] opacity-80 mb-4">Campaign · Summer</p>
              <h2 className="font-serif text-4xl lg:text-6xl tracking-tight mb-6 leading-tight">A signature you carry with you.</h2>
              <Link to="/chanel-25-mini" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-8 py-4 hover:opacity-90 transition">
                Shop the Story <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>


        {/* LIFESTYLE BANNER */}
        <section className="relative h-[480px] md:h-[600px] overflow-hidden">
          <img src={lifestyle} alt="Lifestyle" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="relative container mx-auto px-6 lg:px-10 h-full flex items-end pb-14">
            <div className="max-w-lg text-white">
              <p className="text-[10px] uppercase tracking-[0.5em] mb-4 opacity-80">The Street</p>
              <h2 className="font-serif text-4xl lg:text-5xl tracking-tight mb-6 leading-tight">Style, quietly.</h2>
              <Link to="/chanel-25-mini" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-7 py-3.5 hover:opacity-90 transition">
                Shop the Look <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* PRESS QUOTE */}
        <section id="press" className="container mx-auto px-6 lg:px-10 py-24 text-center max-w-3xl">
          <div className="flex justify-center mb-5">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-black text-black" />)}</div>
          <p className="font-serif text-2xl lg:text-4xl italic leading-relaxed mb-6">
            "Understated luxury done right — the kind of bag you reach for every single day."
          </p>
          <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500">— The Editorial</p>

          <div className="grid grid-cols-3 md:grid-cols-5 gap-6 md:gap-10 items-center mt-16 opacity-60">
            {["VOGUE", "ELLE", "HARPER'S", "L'OFFICIEL", "MARIE C."].map((n) => (
              <p key={n} className="font-serif text-sm tracking-[0.25em]">{n}</p>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-black text-white">
          <div className="container mx-auto px-6 lg:px-10 py-24 text-center">
            <p className="text-[10px] uppercase tracking-[0.5em] opacity-70 mb-4">The Collection</p>
            <h2 className="font-serif text-4xl lg:text-6xl tracking-tight mb-5">Find your icon.</h2>
            <p className="text-sm opacity-75 max-w-md mx-auto mb-9">Complimentary shipping and 30-day returns on every order.</p>
            <Link to="/chanel-25-mini" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-9 py-4 hover:opacity-90 transition">
              Shop the Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <MaisonFooter />
      <LuxuryCartDrawer />
    </div>
  );
};

export default Index;
