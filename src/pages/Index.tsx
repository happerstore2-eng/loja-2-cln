import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

import hero from "@/assets/luxe-bag/hero-editorial.jpg";
import bagBlack from "@/assets/luxe-bag/bag-black.jpg";
import bagTan from "@/assets/luxe-bag/bag-tan.jpg";
import bagIvory from "@/assets/luxe-bag/bag-ivory.jpg";
import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";

const BAGS = [
  { name: "Le Quilted Mini", tag: "Signature", price: 49.9, image: bagBlack },
  { name: "L'Atelier Tote", tag: "New In", price: 59.9, image: bagTan },
  { name: "Cloud Pouch Ivory", tag: "Icon", price: 49.9, image: bagIvory },
];

const EDIT = [
  { title: "The Everyday Icon", text: "A quiet silhouette. Considered proportions. The one bag that finishes every look." },
  { title: "Crafted Slowly", text: "Cut, stitched and finished by hand. Each piece is inspected before it leaves our atelier." },
  { title: "Timeless By Design", text: "Neutral palettes and clean lines — pieces made to outlive a season." },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />

      <main>
        {/* HERO — editorial */}
        <section className="relative bg-secondary">
          <div className="relative w-full aspect-[4/3] md:aspect-[16/9] max-h-[720px] overflow-hidden">
            <img src={hero} alt="Maison editorial" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" />
            <div className="relative container mx-auto px-6 lg:px-10 h-full flex items-end pb-10 md:items-center md:pb-0">
              <div className="max-w-xl text-white">
                <p className="text-[10px] uppercase tracking-[0.4em] mb-4 opacity-80">Maison · Summer Collection</p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-7xl leading-[1] tracking-tight mb-5">
                  The Art of<br />the Handbag.
                </h1>
                <p className="text-sm lg:text-base opacity-90 max-w-md mb-7 leading-relaxed">
                  Discover our latest edit of leather goods — timeless silhouettes, crafted with intention.
                </p>
                <Link
                  to="/luxe-bag"
                  className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.25em] font-medium px-7 py-3.5 rounded-none hover:opacity-90 transition"
                >
                  Discover the Collection <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* EDITO STATEMENT */}
        <section className="container mx-auto px-6 lg:px-10 py-20 text-center max-w-3xl">
          <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground mb-5">The House</p>
          <h2 className="font-serif text-3xl lg:text-5xl leading-tight tracking-tight mb-6">
            A wardrobe of icons —<br />quiet, refined, enduring.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We design bags the way jewelry is made: slowly, with precision, and with the certainty that they will still feel modern in ten years.
          </p>
        </section>

        {/* THE EDIT — bag grid */}
        <section className="container mx-auto px-6 lg:px-10 pb-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground mb-2">The Edit</p>
              <h2 className="font-serif text-3xl lg:text-4xl tracking-tight">Featured Bags</h2>
            </div>
            <Link to="/luxe-bag" className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] hover:opacity-60 transition">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {BAGS.map((b) => (
              <Link to="/luxe-bag" key={b.name} className="group">
                <div className="aspect-[4/5] overflow-hidden bg-secondary mb-4">
                  <img src={b.image} alt={b.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" />
                </div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-1">{b.tag}</p>
                <h3 className="font-serif text-lg tracking-tight mb-1">{b.name}</h3>
                <p className="text-sm text-muted-foreground">${b.price.toFixed(2)}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* SPLIT — craft */}
        <section className="bg-secondary">
          <div className="container mx-auto px-6 lg:px-10 py-20 grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-[4/5] overflow-hidden bg-background order-2 md:order-1">
              <img src={bagIvory} alt="Craft" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="order-1 md:order-2">
              <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground mb-4">Savoir-Faire</p>
              <h2 className="font-serif text-3xl lg:text-5xl tracking-tight mb-6 leading-tight">
                Made by hand.<br />Made to last.
              </h2>
              <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
                Every bag begins with a single hide, chosen and cut by our master leather artisans. From the first stitch to the final polish, our pieces pass through more than forty hands before reaching yours.
              </p>
              <Link to="/luxe-bag" className="inline-flex items-center gap-2 border border-foreground text-foreground text-[11px] uppercase tracking-[0.25em] px-7 py-3.5 hover:bg-foreground hover:text-background transition">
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
                <div className="w-8 h-px bg-foreground mb-5" />
                <h3 className="font-serif text-xl mb-3 tracking-tight">{e.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{e.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* LIFESTYLE BANNER */}
        <section className="relative h-[520px] overflow-hidden">
          <img src={lifestyle} alt="Lifestyle" className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="relative container mx-auto px-6 lg:px-10 h-full flex items-end pb-14">
            <div className="max-w-lg text-white">
              <p className="text-[10px] uppercase tracking-[0.4em] mb-4 opacity-80">Campaign · Summer</p>
              <h2 className="font-serif text-3xl lg:text-5xl tracking-tight mb-5 leading-tight">A signature you carry with you.</h2>
              <Link to="/luxe-bag" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.25em] px-7 py-3.5 hover:opacity-90 transition">
                Shop the Story <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* PRESS / REVIEWS */}
        <section className="container mx-auto px-6 lg:px-10 py-20 text-center max-w-3xl">
          <div className="flex justify-center mb-4">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-foreground text-foreground" />)}</div>
          <p className="font-serif text-2xl lg:text-3xl italic leading-relaxed mb-6">
            "Understated luxury done right — the kind of bag you reach for every single day."
          </p>
          <p className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">— The Editorial</p>
        </section>

        {/* FINAL CTA */}
        <section className="bg-foreground text-background">
          <div className="container mx-auto px-6 lg:px-10 py-20 text-center">
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-70 mb-4">The Collection</p>
            <h2 className="font-serif text-3xl lg:text-5xl tracking-tight mb-5">Find your icon.</h2>
            <p className="text-sm opacity-75 max-w-md mx-auto mb-8">Complimentary shipping and 30-day returns on every order.</p>
            <Link to="/luxe-bag" className="inline-flex items-center gap-2 bg-background text-foreground text-[11px] uppercase tracking-[0.25em] px-8 py-4 hover:opacity-90 transition">
              Shop the Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
