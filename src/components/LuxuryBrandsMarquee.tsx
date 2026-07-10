const brands = [
  { name: "Chanel", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Chanel_logo_interlocking_cs.svg/2560px-Chanel_logo_interlocking_cs.svg.png" },
  { name: "Louis Vuitton", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Louis_Vuitton_logo_and_wordmark.svg/2560px-Louis_Vuitton_logo_and_wordmark.svg.png" },
  { name: "Hermès", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Hermes-Logo.svg/2560px-Hermes-Logo.svg.png" },
  { name: "Dior", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Dior_Logo.svg/2560px-Dior_Logo.svg.png" },
  { name: "Gucci", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Gucci_Logo.svg/2560px-Gucci_Logo.svg.png" },
  { name: "Prada", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Prada-Logo.svg/2560px-Prada-Logo.svg.png" },
  { name: "Fendi", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Fendi_logo.svg/2560px-Fendi_logo.svg.png" },
  { name: "Saint Laurent", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Yves_Saint_Laurent_Logo.svg/2560px-Yves_Saint_Laurent_Logo.svg.png" },
  { name: "Celine", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/C%C3%A9line_logo.svg/2560px-C%C3%A9line_logo.svg.png" },
  { name: "Bottega Veneta", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Bottega_Veneta_logo.svg/2560px-Bottega_Veneta_logo.svg.png" },
  { name: "Coach", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Coach_New_York_logo.svg/2560px-Coach_New_York_logo.svg.png" },
  { name: "Loewe", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Loewe_Logo.svg/2560px-Loewe_Logo.svg.png" },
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
