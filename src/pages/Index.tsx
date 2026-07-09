import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, User, Heart, Menu, X, Star, ChevronLeft, ChevronRight, Instagram, Facebook, Youtube, Truck, ShieldCheck, RotateCcw, Sparkles } from "lucide-react";
import { CartDrawer } from "@/components/CartDrawer";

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

/* ============================ TOP BAR ============================ */
const TopBar = () => {
  const msgs = [
    "Complimentary shipping on every order",
    "Free 30-day returns worldwide",
    "New arrivals — Summer Collection",
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % msgs.length), 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="bg-black text-white text-[10px] tracking-[0.25em] uppercase">
      <div className="container mx-auto flex items-center justify-center h-9 px-4">
        <span className="opacity-90">{msgs[i]}</span>
      </div>
    </div>
  );
};

/* ============================ HEADER (Chanel-style) ============================ */
const MaisonHeader = () => {
  const [open, setOpen] = useState(false);
  const NAV = [
    { l: "New In", h: "/luxe-bag" },
    { l: "Handbags", h: "/luxe-bag" },
    { l: "Icons", h: "/luxe-bag" },
    { l: "The Maison", h: "#house" },
    { l: "Journal", h: "#press" },
    { l: "Contact", h: "#footer" },
  ];
  return (
    <header className="bg-white text-black border-b border-black/5 sticky top-0 z-40">
      {/* Row 1: icons + wordmark centered */}
      <div className="container mx-auto relative flex items-center justify-between px-4 lg:px-8 h-16">
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="hidden lg:flex items-center gap-5 text-[11px] uppercase tracking-[0.2em]">
          <button className="flex items-center gap-1.5 hover:opacity-60"><Search className="w-4 h-4" /> Search</button>
        </div>

        <Link to="/" className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
          <span className="font-serif text-2xl lg:text-[28px] tracking-[0.35em] leading-none">MAISON</span>
          <span className="text-[8px] tracking-[0.5em] mt-1 opacity-70">— PARIS —</span>
        </Link>

        <div className="flex items-center gap-5">
          <button aria-label="Wishlist" className="hidden sm:block hover:opacity-60"><Heart className="w-5 h-5" /></button>
          <button aria-label="Account" className="hover:opacity-60"><User className="w-5 h-5" /></button>
          <CartDrawer />
        </div>
      </div>

      {/* Row 2: category nav */}
      <nav className="hidden lg:flex items-center justify-center gap-10 border-t border-black/5 h-11 text-[11px] uppercase tracking-[0.22em]">
        {NAV.map((n) => (
          <a key={n.l} href={n.h} className="hover:opacity-60 transition-opacity">{n.l}</a>
        ))}
      </nav>

      {open && (
        <div className="lg:hidden border-t border-black/5 px-6 py-6 space-y-4">
          {NAV.map((n) => (
            <a key={n.l} href={n.h} onClick={() => setOpen(false)} className="block text-sm uppercase tracking-[0.2em]">{n.l}</a>
          ))}
        </div>
      )}
    </header>
  );
};

/* ============================ FOOTER ============================ */
const MaisonFooter = () => (
  <footer id="footer" className="bg-neutral-950 text-neutral-300">
    {/* Newsletter */}
    <div className="border-b border-white/10">
      <div className="container mx-auto px-6 lg:px-10 py-14 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">Newsletter</p>
          <h3 className="font-serif text-2xl lg:text-3xl text-white leading-tight">
            Stay close to the Maison.
          </h3>
          <p className="text-sm text-neutral-400 mt-3 max-w-md">Receive first access to new arrivals, private events and campaigns.</p>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="flex border-b border-white/30 pb-2">
          <input type="email" placeholder="Your email address" className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none py-2" />
          <button className="text-[11px] uppercase tracking-[0.25em] text-white hover:opacity-70">Subscribe →</button>
        </form>
      </div>
    </div>

    {/* Columns */}
    <div className="container mx-auto px-6 lg:px-10 py-16 grid grid-cols-2 md:grid-cols-5 gap-8">
      <div className="col-span-2 md:col-span-1">
        <p className="font-serif text-xl tracking-[0.35em] text-white">MAISON</p>
        <p className="text-[9px] tracking-[0.5em] mt-1 text-neutral-500">— PARIS —</p>
        <p className="text-xs text-neutral-400 mt-5 leading-relaxed">
          Timeless leather goods designed in Paris and crafted with intention. A quiet approach to luxury.
        </p>
        <div className="flex gap-3 mt-5">
          {[Instagram, Facebook, Youtube].map((I, i) => (
            <a key={i} href="#" className="w-8 h-8 border border-white/20 rounded-full flex items-center justify-center hover:bg-white hover:text-black transition">
              <I className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Client Care</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          <li><Link to="/tracking" className="hover:text-white">Track Your Order</Link></li>
          <li><Link to="/policies/shipping" className="hover:text-white">Shipping</Link></li>
          <li><Link to="/policies/returns" className="hover:text-white">Returns & Exchanges</Link></li>
          <li><Link to="/refund-request" className="hover:text-white">Refund Request</Link></li>
          <li><a href="#faq" className="hover:text-white">FAQ</a></li>
          <li><a href="mailto:support@maison-paris.com" className="hover:text-white">Contact Us</a></li>
        </ul>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">The Maison</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          <li><a href="#house" className="hover:text-white">Our Story</a></li>
          <li><a href="#craft" className="hover:text-white">Craftsmanship</a></li>
          <li><a href="#press" className="hover:text-white">Journal</a></li>
          <li><a href="#" className="hover:text-white">Boutiques</a></li>
          <li><a href="#" className="hover:text-white">Careers</a></li>
          <li><a href="#" className="hover:text-white">Sustainability</a></li>
        </ul>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Shop</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          <li><Link to="/luxe-bag" className="hover:text-white">New In</Link></li>
          <li><Link to="/luxe-bag" className="hover:text-white">Handbags</Link></li>
          <li><Link to="/luxe-bag" className="hover:text-white">Icons</Link></li>
          <li><Link to="/luxe-bag" className="hover:text-white">Small Leather Goods</Link></li>
          <li><Link to="/luxe-bag" className="hover:text-white">Gifts</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Legal</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          <li><Link to="/policies/privacy" className="hover:text-white">Privacy Policy</Link></li>
          <li><Link to="/policies/terms" className="hover:text-white">Terms of Service</Link></li>
          <li><Link to="/policies/shipping" className="hover:text-white">Shipping Policy</Link></li>
          <li><Link to="/policies/returns" className="hover:text-white">Return Policy</Link></li>
          <li><a href="#" className="hover:text-white">Cookies</a></li>
        </ul>
      </div>
    </div>

    {/* Bottom bar */}
    <div className="border-t border-white/10">
      <div className="container mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] tracking-[0.2em] uppercase text-neutral-500">
        <p>© 2026 Maison Paris. All rights reserved.</p>
        <div className="flex items-center gap-3">
          <span>We accept:</span>
          <span className="px-2 py-1 bg-white/10 rounded text-[9px] text-white">VISA</span>
          <span className="px-2 py-1 bg-white/10 rounded text-[9px] text-white">MC</span>
          <span className="px-2 py-1 bg-white/10 rounded text-[9px] text-white">AMEX</span>
          <span className="px-2 py-1 bg-white/10 rounded text-[9px] text-white">PAYPAL</span>
          <span className="px-2 py-1 bg-white/10 rounded text-[9px] text-white">APPLE PAY</span>
        </div>
      </div>
    </div>
  </footer>
);

/* ============================ CATEGORY TILES ============================ */
const CATEGORIES = [
  { name: "Handbags", image: bagBlack },
  { name: "Totes", image: bagTan },
  { name: "Crossbody", image: bagIvory },
  { name: "Clutches", image: bagBlack },
];

/* ============================ FEATURED BAGS ============================ */
const BAGS = [
  { name: "Le Quilted Mini", tag: "Signature", price: 249, compare: 690, image: bagBlack },
  { name: "L'Atelier Tote", tag: "New In", price: 289, compare: 720, image: bagTan },
  { name: "Cloud Pouch Ivory", tag: "Icon", price: 259, compare: 680, image: bagIvory },
  { name: "Soirée Clutch", tag: "Limited", price: 219, compare: 590, image: bagBlack },
];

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
            <img src={hero} alt="Maison editorial" className="absolute inset-0 w-full h-full object-cover" />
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
                  <Link to="/luxe-bag" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-8 py-4 hover:opacity-90 transition">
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

        {/* CATEGORIES */}
        <section className="container mx-auto px-6 lg:px-10 py-20">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">Explore</p>
            <h2 className="font-serif text-3xl lg:text-5xl tracking-tight">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {CATEGORIES.map((c) => (
              <Link to="/luxe-bag" key={c.name} className="group block">
                <div className="aspect-[3/4] overflow-hidden bg-neutral-100 mb-4">
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[900ms]" loading="lazy" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg tracking-tight">{c.name}</h3>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* EDITORIAL STATEMENT */}
        <section id="house" className="bg-neutral-50 border-y border-black/5">
          <div className="container mx-auto px-6 lg:px-10 py-24 text-center max-w-3xl">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-5">The Maison</p>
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
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">The Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight">Featured Bags</h2>
            </div>
            <Link to="/luxe-bag" className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:opacity-60">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {BAGS.map((b) => (
              <Link to="/luxe-bag" key={b.name} className="group block">
                <div className="aspect-[4/5] overflow-hidden bg-neutral-100 mb-4 relative">
                  <img src={b.image} alt={b.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[900ms]" loading="lazy" />
                  <span className="absolute top-3 left-3 bg-white text-black text-[9px] uppercase tracking-[0.2em] px-2.5 py-1">{b.tag}</span>
                </div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500 mb-1">Maison Paris</p>
                <h3 className="font-serif text-base lg:text-lg tracking-tight mb-1">{b.name}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">${b.price}</span>
                  <span className="text-neutral-400 line-through text-xs">${b.compare}</span>
                </div>
              </Link>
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
              <Link to="/luxe-bag" className="inline-flex items-center gap-2 border border-black text-black text-[11px] uppercase tracking-[0.3em] px-7 py-3.5 hover:bg-black hover:text-white transition">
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
              <Link to="/luxe-bag" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-8 py-4 hover:opacity-90 transition">
                Shop the Story <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* UGC / TESTIMONIALS CAROUSEL */}
        <section className="container mx-auto px-6 lg:px-10 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">Community</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight">
                Worn by our clients.
              </h2>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-neutral-500">
              #MaisonParis
            </div>
          </div>
          <UgcCarousel />
        </section>

        {/* LIFESTYLE BANNER */}
        <section className="relative h-[480px] md:h-[600px] overflow-hidden">
          <img src={lifestyle} alt="Lifestyle" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <div className="relative container mx-auto px-6 lg:px-10 h-full flex items-end pb-14">
            <div className="max-w-lg text-white">
              <p className="text-[10px] uppercase tracking-[0.5em] mb-4 opacity-80">The Street</p>
              <h2 className="font-serif text-4xl lg:text-5xl tracking-tight mb-6 leading-tight">Style, quietly.</h2>
              <Link to="/luxe-bag" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-7 py-3.5 hover:opacity-90 transition">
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
            <Link to="/luxe-bag" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-9 py-4 hover:opacity-90 transition">
              Shop the Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <MaisonFooter />
    </div>
  );
};

export default Index;
