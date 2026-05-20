import { Link } from "react-router-dom";
import { ShieldCheck, Truck, Clock, Award, Star, ArrowRight, Check } from "lucide-react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

import chuntaHero from "@/assets/chunta-hero.png";
import chuntaMain from "@/assets/chunta-main.png";
import chuntaOnfoot from "@/assets/chunta-onfoot.png";
import chuntaLifestyle from "@/assets/chunta-lifestyle.png";
import chuntaComfortTech from "@/assets/chunta-comfort-tech.png";
import chuntaWhiteBlue from "@/assets/chunta-white-blue.png";
import chuntaBeigeOrange from "@/assets/chunta-beige-orange.png";
import chuntaGreen from "@/assets/chunta-green.png";
import chuntaMintPurple from "@/assets/chunta-mint-purple.png";
import chuntaOrange from "@/assets/chunta-orange.png";
import chuntaReview1 from "@/assets/chunta-review1.png";
import chuntaReview2 from "@/assets/chunta-review2.png";
import chuntaReview3 from "@/assets/chunta-review3.png";
import videoReview from "@/assets/video-review.mp4";

const COLORWAYS = [
  { name: "Arctic Storm", image: chuntaWhiteBlue },
  { name: "Desert Flame", image: chuntaBeigeOrange },
  { name: "Neon Rush", image: chuntaGreen },
  { name: "Lavender Ice", image: chuntaMintPurple },
  { name: "Sunset Blaze", image: chuntaOrange },
];

const FEATURES = [
  { icon: Clock, title: "All-Day Comfort", text: "Memory foam insole molds to your foot for 12+ hours of effortless support." },
  { icon: ShieldCheck, title: "Cloud Cushioning", text: "Multi-layer foam absorbs up to 87% of impact at every step." },
  { icon: Award, title: "Doctor Recommended", text: "Engineered with podiatrists for healthier posture and pain-free feet." },
  { icon: Truck, title: "Free Shipping", text: "Free worldwide delivery with 30-day money-back guarantee." },
];

const REVIEWS = [
  { name: "Marcus J.", text: "On my feet 12 hours a day. The only shoes that don't leave me aching.", image: chuntaReview1 },
  { name: "Elena R.", text: "I have plantar fasciitis — these are LIFE-CHANGING. Zero pain.", image: chuntaReview2 },
  { name: "Jessica K.", text: "Most comfortable shoes I've ever worn. Walking feels like floating.", image: chuntaReview3 },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />

      <main>
        {/* HERO */}
        <section className="relative bg-secondary overflow-hidden">
          <img src={chuntaHero} alt="Panthari Chonta" className="absolute inset-0 w-full h-full object-cover opacity-30" />
          <div className="relative container mx-auto px-4 lg:px-8 py-16 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3 font-bold">New Drop · Orthopedic Comfort</p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl leading-[0.95] tracking-tight mb-5">
                PANTHARI<br />CHONTA
              </h1>
              <p className="text-muted-foreground text-sm lg:text-base max-w-xl mb-7 leading-relaxed">
                The orthopedic sneaker engineered for all-day comfort. Memory foam, cloud cushioning, and biomechanical support — in 5 limited colorways.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/chunta" className="inline-flex items-center gap-2 bg-foreground text-background text-xs uppercase tracking-wider font-bold px-6 py-3 rounded-full hover:opacity-90 transition">
                  Shop Chonta — From $79 <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a href="#features" className="inline-flex items-center gap-2 border border-foreground text-foreground text-xs uppercase tracking-wider font-bold px-6 py-3 rounded-full hover:bg-foreground hover:text-background transition">
                  Learn More
                </a>
              </div>
              <div className="flex items-center gap-2 mt-6">
                <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-xs text-muted-foreground font-medium">4.9 · 2,431 verified reviews</span>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="container mx-auto px-4 lg:px-8 py-14">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-2">Why Chonta</p>
            <h2 className="font-display text-3xl lg:text-4xl tracking-tight">Built for every step you take</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f, i) => (
              <div key={i} className="bg-secondary rounded-2xl p-5">
                <f.icon className="w-6 h-6 mb-3" />
                <h3 className="font-bold text-sm mb-1.5">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SPLIT — TECH */}
        <section className="bg-secondary">
          <div className="container mx-auto px-4 lg:px-8 py-14 grid md:grid-cols-2 gap-10 items-center">
            <div className="aspect-square rounded-3xl overflow-hidden bg-background">
              <img src={chuntaComfortTech} alt="Chonta comfort technology" className="w-full h-full object-contain" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-2">Engineered Comfort</p>
              <h2 className="font-display text-3xl lg:text-4xl tracking-tight mb-4">From the ground up — pain disappears</h2>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Chonta's biomechanical footbed restores your natural alignment from the first step. Lighter legs, happier knees, effortless posture.
              </p>
              <ul className="space-y-2.5 mb-7">
                {["Memory foam insole molds to your arch", "Multi-layer cloud cushioning", "Breathable knit upper", "Slip-resistant flexible outsole"].map((t, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <Link to="/chunta" className="inline-flex items-center gap-2 bg-foreground text-background text-xs uppercase tracking-wider font-bold px-6 py-3 rounded-full hover:opacity-90 transition">
                Shop Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* COLORWAYS */}
        <section className="container mx-auto px-4 lg:px-8 py-14">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-2">5 Colorways</p>
              <h2 className="font-display text-3xl lg:text-4xl tracking-tight">Choose your style</h2>
            </div>
            <Link to="/chunta" className="hidden sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold hover:opacity-70 transition">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {COLORWAYS.map((c) => (
              <Link to="/chunta" key={c.name} className="group">
                <div className="aspect-square rounded-2xl overflow-hidden bg-secondary mb-2">
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <p className="text-xs font-bold text-center">{c.name}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* LIFESTYLE BANNER */}
        <section className="relative h-[420px] overflow-hidden">
          <img src={chuntaLifestyle} alt="Chonta lifestyle" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
          <div className="relative container mx-auto px-4 lg:px-8 h-full flex items-center">
            <div className="max-w-lg text-white">
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold mb-3 opacity-80">Limited Stock</p>
              <h2 className="font-display text-3xl lg:text-5xl tracking-tight mb-4">Feel the difference from day one.</h2>
              <Link to="/chunta" className="inline-flex items-center gap-2 bg-white text-black text-xs uppercase tracking-wider font-bold px-6 py-3 rounded-full hover:opacity-90 transition">
                Claim Your Pair <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* VIDEO REVIEW */}
        <section className="container mx-auto px-4 lg:px-8 py-14">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-2">Customer Video</p>
            <h2 className="font-display text-3xl lg:text-4xl tracking-tight">See Chonta in Action</h2>
          </div>
          <div className="rounded-3xl overflow-hidden bg-black max-w-md mx-auto">
            <video src={videoReview} autoPlay muted loop playsInline controls className="w-full h-auto" />
            <p className="text-[10px] text-center text-muted-foreground mt-2">Tap the speaker icon to unmute</p>
          </div>
        </section>

        {/* REVIEWS */}
        <section className="container mx-auto px-4 lg:px-8 py-14">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-2">Real Customers</p>
            <h2 className="font-display text-3xl lg:text-4xl tracking-tight">Loved by 50,000+ feet</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-secondary rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] bg-background overflow-hidden">
                  <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <div className="flex mb-2">{[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}</div>
                  <p className="text-sm leading-relaxed mb-3">"{r.text}"</p>
                  <p className="text-xs font-bold">{r.name} <span className="text-muted-foreground font-medium">· Verified</span></p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-foreground text-background">
          <div className="container mx-auto px-4 lg:px-8 py-16 text-center">
            <h2 className="font-display text-3xl lg:text-5xl tracking-tight mb-4">Ready to walk on clouds?</h2>
            <p className="text-sm opacity-75 max-w-md mx-auto mb-7">Join thousands who upgraded their everyday comfort. 30-day risk-free trial.</p>
            <Link to="/chunta" className="inline-flex items-center gap-2 bg-background text-foreground text-xs uppercase tracking-wider font-bold px-7 py-3.5 rounded-full hover:opacity-90 transition">
              Shop Chonta — From $79 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
