const brands = [
  { name: "Chanel", src: "https://logo.clearbit.com/chanel.com" },
  { name: "Louis Vuitton", src: "https://logo.clearbit.com/louisvuitton.com" },
  { name: "Hermès", src: "https://logo.clearbit.com/hermes.com" },
  { name: "Dior", src: "https://logo.clearbit.com/dior.com" },
  { name: "Gucci", src: "https://logo.clearbit.com/gucci.com" },
  { name: "Prada", src: "https://logo.clearbit.com/prada.com" },
  { name: "Fendi", src: "https://logo.clearbit.com/fendi.com" },
  { name: "Saint Laurent", src: "https://logo.clearbit.com/ysl.com" },
  { name: "Celine", src: "https://logo.clearbit.com/celine.com" },
  { name: "Bottega Veneta", src: "https://logo.clearbit.com/bottegaveneta.com" },
  { name: "Coach", src: "https://logo.clearbit.com/coach.com" },
  { name: "Loewe", src: "https://logo.clearbit.com/loewe.com" },
];

export const LuxuryBrandsMarquee = () => {
  const doubled = [...brands, ...brands];
  return (
    <section className="py-10 lg:py-14 overflow-hidden border-y border-black/5 bg-white">
      <div className="relative w-full overflow-hidden">
        <div
          className="flex items-center gap-14 sm:gap-20 animate-scroll-brands"
          style={{ width: `${doubled.length * 180}px` }}
        >
          {doubled.map((b, i) => (
            <img
              key={i}
              src={b.src}
              alt={b.name}
              className="h-8 sm:h-10 w-auto object-contain opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300 shrink-0"
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  );
};
