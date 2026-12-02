import { Link } from "react-router-dom";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { Truck, RotateCcw, ShieldCheck, Award } from "lucide-react";

import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";
import bannerCollection from "@/assets/luxe-bag/banner-collection.jpg";

/* ============================================================
   HOME — editorial layout igual ao harrods.com (sem bolsas)
   ============================================================ */
const Index = () => {
  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />

      <main>

        {/* ── HERO SPLIT — 2 imagens full-width como no Harrods ── */}
        <section className="w-full overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 w-full">
            {/* Painel esquerdo */}
            <div className="relative overflow-hidden group cursor-pointer">
              <div style={{ height: "clamp(300px, 55vw, 680px)" }} className="relative w-full">
                <img
                  src={lifestyle}
                  alt="New Season — Women"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/15" />
                <div className="absolute bottom-10 left-8 right-8 text-white">
                  <p className="text-[11px] uppercase tracking-[0.2em] mb-2 opacity-80">New Season</p>
                  <h2 className="font-serif text-3xl lg:text-4xl mb-4">The Women's Edit</h2>
                  <Link to="/bags" className="inline-block border border-white px-7 py-2.5 text-[11px] uppercase tracking-[0.15em] hover:bg-white hover:text-black transition">
                    Shop Now
                  </Link>
                </div>
              </div>
            </div>

            {/* Painel direito */}
            <div className="relative overflow-hidden group cursor-pointer">
              <div style={{ height: "clamp(300px, 55vw, 680px)" }} className="relative w-full">
                <img
                  src={bannerCollection}
                  alt="New Season — Accessories"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/15" />
                <div className="absolute bottom-10 left-8 right-8 text-white">
                  <p className="text-[11px] uppercase tracking-[0.2em] mb-2 opacity-80">New In</p>
                  <h2 className="font-serif text-3xl lg:text-4xl mb-4">The Accessories Edit</h2>
                  <Link to="/bags" className="inline-block border border-white px-7 py-2.5 text-[11px] uppercase tracking-[0.15em] hover:bg-white hover:text-black transition">
                    Discover More
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── QUICK CATEGORY PILLS ── */}
        <section className="border-b border-neutral-100 py-10 px-6 lg:px-10">
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { label: "New In", href: "/bags" },
              { label: "Chanel", href: "/ch-25-cart" },
              { label: "Louis Vuitton", href: "/lv-nf-gm" },
              { label: "Coach", href: "/co-tb-20" },
              { label: "Handbags", href: "/bags" },
              { label: "Gifts", href: "/bags" },
              { label: "Sale", href: "/bags" },
            ].map(({ label, href }) => (
              <Link
                key={label}
                to={href}
                className="px-6 py-2.5 border border-neutral-200 text-[11px] uppercase tracking-[0.12em] hover:border-black hover:bg-black hover:text-white transition text-center"
              >
                {label}
              </Link>
            ))}
          </div>
        </section>

        {/* ── EDITORIAL FEATURE — full-width dark banner ── */}
        <section className="bg-[#1a2e1e] py-20 px-8 text-center">
          <p className="text-[11px] uppercase tracking-[0.2em] mb-4" style={{ color: "#c9a96e" }}>This Season</p>
          <h2 className="font-serif text-4xl lg:text-6xl text-white mb-6 leading-tight">
            Iconic Pieces.<br/>Extraordinary Prices.
          </h2>
          <p className="text-sm max-w-xl mx-auto mb-10 leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
            From Chanel to Louis Vuitton — discover the season's most coveted luxury pieces, curated exclusively for you.
          </p>
          <Link
            to="/bags"
            className="inline-block border px-10 py-3.5 text-[11px] uppercase tracking-[0.15em] transition"
            style={{ borderColor: "#c9a96e", color: "#c9a96e" }}
          >
            Shop the Edit
          </Link>
        </section>

        {/* ── EDITORIAL 3-COLS — destaques de categoria ── */}
        <section className="border-t border-neutral-100">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-100">
            {[
              { label: "Chanel", title: "Mini 25", desc: "Four exclusive colourways for the season.", href: "/ch-25-cart" },
              { label: "Louis Vuitton", title: "Neverfull GM", desc: "The iconic tote in monogram canvas.", href: "/lv-nf-gm" },
              { label: "Coach", title: "Tabby Shoulder", desc: "The downtown bag that goes everywhere.", href: "/co-tb-20" },
            ].map((item) => (
              <div key={item.title} className="p-10 lg:p-14 flex flex-col justify-between min-h-[220px]">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-3">{item.label}</p>
                  <h3 className="font-serif text-2xl lg:text-3xl mb-3">{item.title}</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed">{item.desc}</p>
                </div>
                <Link to={item.href} className="mt-6 text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-50 transition self-start">
                  Shop Now
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ── PROMISE BAR — ícones limpos ── */}
        <section className="border-t border-neutral-100 bg-white">
          <div className="container mx-auto px-6 lg:px-10 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { Icon: Truck, title: "Complimentary Shipping", text: "Free on every order" },
              { Icon: RotateCcw, title: "30-Day Returns", text: "No questions asked" },
              { Icon: ShieldCheck, title: "Secure Payment", text: "SSL-encrypted checkout" },
              { Icon: Award, title: "Authentic Luxury", text: "Every piece verified" },
            ].map(({ Icon, title, text }) => (
              <div key={title}>
                <Icon className="w-5 h-5 mx-auto mb-3 text-black" strokeWidth={1.5} />
                <p className="text-xs font-medium uppercase tracking-[0.1em] mb-1">{title}</p>
                <p className="text-xs text-neutral-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

      </main>

      <MaisonFooter />
    </div>
  );
};

export default Index;
