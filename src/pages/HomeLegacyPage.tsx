import { Link } from "react-router-dom";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";

import lifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";
import bannerCollection from "@/assets/luxe-bag/banner-collection.jpg";
import chanelBag from "@/assets/chanel25black/image-223.png.asset.json";
import lvBag from "@/assets/lv-neverfull/bag-main.png.asset.json";
import chanelWhiteBag from "@/assets/chanel25white/bag-main.png.asset.json";
import lvBoulogneBag from "@/assets/lv-boulogne/bag-main.png.asset.json";
import coachBag from "@/assets/coach-tabby/bag-main-grey.jpg";
import chanelSilverBag from "@/assets/chanel25silver/bag-main.png.asset.json";

/* ============================================================
   HOME — editorial layout igual ao harrods.com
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
              <div style={{ paddingBottom: "clamp(300px, 60vw, 680px)" }} className="relative w-full">
                <img
                  src={lifestyle}
                  alt="New Season — Women"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10" />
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
              <div style={{ paddingBottom: "clamp(300px, 60vw, 680px)" }} className="relative w-full">
                <img
                  src={bannerCollection}
                  alt="New Season — Accessories"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10" />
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

        {/* ── QUICK CATEGORY LINKS — como no Harrods ── */}
        <section className="border-b border-neutral-100 py-10 px-6 lg:px-10">
          <div className="flex flex-wrap justify-center gap-3 lg:gap-4">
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

        {/* ── EDITORIAL FEATURE — full-width, igual Harrods "featured story" ── */}
        <section className="relative overflow-hidden group cursor-pointer">
          <div style={{ height: "clamp(320px, 50vw, 600px)" }} className="relative w-full">
            <img
              src={chanelBag.url}
              alt="The Chanel Edit"
              className="absolute inset-0 w-full h-full object-contain bg-neutral-50 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="px-10 lg:px-20 text-white max-w-lg">
                <p className="text-[11px] uppercase tracking-[0.2em] mb-3 opacity-80">Just In</p>
                <h2 className="font-serif text-4xl lg:text-6xl mb-4 leading-tight">The Chanel<br/>Mini 25</h2>
                <p className="text-sm opacity-80 mb-7 leading-relaxed">
                  Four exclusive colourways — each crafted for the season's most coveted looks.
                </p>
                <Link
                  to="/ch-25-cart"
                  className="inline-block bg-white text-black px-9 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-neutral-100 transition"
                >
                  Shop the Edit
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3-COL EDITORIAL GRID — como Harrods "discover" ── */}
        <section className="border-t border-neutral-100">
          <div className="grid grid-cols-1 md:grid-cols-3">
            {[
              {
                img: lvBag.url,
                label: "Louis Vuitton",
                title: "The Neverfull",
                desc: "Iconic monogram canvas, now in GM and Noir Empreinte.",
                href: "/lv-nf-gm",
              },
              {
                img: chanelWhiteBag.url,
                label: "Chanel",
                title: "Mini 25 · White",
                desc: "The classic silhouette in a fresh seasonal white.",
                href: "/ch-25-wht",
              },
              {
                img: coachBag,
                label: "Coach",
                title: "Tabby Shoulder",
                desc: "The downtown bag that goes everywhere.",
                href: "/co-tb-20",
              },
            ].map((item, i) => (
              <div
                key={item.title}
                className={`group cursor-pointer ${i < 2 ? "md:border-r border-neutral-100" : ""} border-b md:border-b-0 border-neutral-100`}
              >
                <div className="relative overflow-hidden bg-neutral-50" style={{ height: "clamp(260px, 35vw, 460px)" }}>
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-7 lg:p-10">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-2">{item.label}</p>
                  <h3 className="font-serif text-2xl mb-2">{item.title}</h3>
                  <p className="text-sm text-neutral-500 mb-5 leading-relaxed">{item.desc}</p>
                  <Link to={item.href} className="text-[11px] uppercase tracking-[0.12em] underline underline-offset-4 hover:opacity-50 transition">
                    Shop Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── WIDE EDITORIAL — banner 2 col horizontal como Harrods ── */}
        <section className="border-t border-neutral-100 grid grid-cols-1 lg:grid-cols-2">
          {/* esquerda — imagem */}
          <div className="relative overflow-hidden group cursor-pointer order-2 lg:order-1">
            <div style={{ height: "clamp(300px, 40vw, 540px)" }} className="relative">
              <img
                src={lvBoulogneBag.url}
                alt="LV Boulogne"
                className="absolute inset-0 w-full h-full object-contain bg-[#f7f4ef] transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>
          {/* direita — texto */}
          <div className="flex items-center bg-neutral-50 order-1 lg:order-2">
            <div className="p-10 lg:p-16 max-w-md">
              <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-4">Louis Vuitton</p>
              <h2 className="font-serif text-3xl lg:text-4xl mb-5 leading-snug">The Boulogne<br/>Monogram</h2>
              <p className="text-sm text-neutral-500 leading-relaxed mb-8">
                A sophisticated crossbody in classic Monogram canvas — effortlessly wearable from morning meetings to evening out.
              </p>
              <Link
                to="/lv-blg"
                className="inline-block border border-black px-8 py-3 text-[11px] uppercase tracking-[0.15em] hover:bg-black hover:text-white transition"
              >
                Discover
              </Link>
            </div>
          </div>
        </section>

        {/* ── SECOND WIDE EDITORIAL — invertido ── */}
        <section className="border-t border-neutral-100 grid grid-cols-1 lg:grid-cols-2">
          {/* esquerda — texto */}
          <div className="flex items-center bg-[#1a2e1e] order-1">
            <div className="p-10 lg:p-16 max-w-md">
              <p className="text-[10px] uppercase tracking-[0.2em] mb-4" style={{ color: "#c9a96e" }}>New Season</p>
              <h2 className="font-serif text-3xl lg:text-4xl mb-5 leading-snug text-white">Chanel 25<br/>Silver Edition</h2>
              <p className="text-sm leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.65)" }}>
                The season's most coveted colourway arrives in a limited run. Soft silver quilted lambskin with signature gold hardware.
              </p>
              <Link
                to="/ch-25-slv"
                className="inline-block border px-8 py-3 text-[11px] uppercase tracking-[0.15em] transition"
                style={{ borderColor: "#c9a96e", color: "#c9a96e" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#c9a96e"; (e.currentTarget as HTMLElement).style.color = "#1a2e1e"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#c9a96e"; }}
              >
                Shop Now
              </Link>
            </div>
          </div>
          {/* direita — imagem */}
          <div className="relative overflow-hidden group cursor-pointer order-2">
            <div style={{ height: "clamp(300px, 40vw, 540px)" }} className="relative">
              <img
                src={chanelSilverBag.url}
                alt="Chanel Silver"
                className="absolute inset-0 w-full h-full object-contain bg-neutral-100 transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>
        </section>

        {/* ── PROMISE BAR ── */}
        <section className="border-t border-neutral-100 bg-white">
          <div className="container mx-auto px-6 lg:px-10 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { emoji: "🚚", title: "Complimentary Shipping", text: "Free on every order" },
              { emoji: "↩️", title: "30-Day Returns", text: "No questions asked" },
              { emoji: "🔒", title: "Secure Payment", text: "SSL-encrypted checkout" },
              { emoji: "✦", title: "Authentic Luxury", text: "Every piece verified" },
            ].map(p => (
              <div key={p.title}>
                <div className="text-2xl mb-3">{p.emoji}</div>
                <p className="text-xs font-medium uppercase tracking-[0.1em] mb-1">{p.title}</p>
                <p className="text-xs text-neutral-500">{p.text}</p>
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
