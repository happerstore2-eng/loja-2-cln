const brands = [
  "CHANEL",
  "LOUIS VUITTON",
  "HERMÈS",
  "DIOR",
  "GUCCI",
  "PRADA",
  "FENDI",
  "SAINT LAURENT",
  "CELINE",
  "BOTTEGA VENETA",
  "COACH",
  "LOEWE",
];

export const LuxuryBrandsMarquee = () => {
  const doubled = [...brands, ...brands];
  return (
    <section className="py-10 lg:py-14 overflow-hidden border-y border-black/5 bg-white">
      <p className="text-center text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-8">
        Inspired by the Maisons
      </p>
      <div className="relative w-full overflow-hidden">
        <div
          className="flex items-center gap-14 sm:gap-20 animate-scroll-brands whitespace-nowrap"
          style={{ width: `${doubled.length * 220}px` }}
        >
          {doubled.map((name, i) => (
            <span
              key={i}
              className="font-serif text-xl sm:text-2xl tracking-[0.25em] text-neutral-400 hover:text-black transition-colors"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
