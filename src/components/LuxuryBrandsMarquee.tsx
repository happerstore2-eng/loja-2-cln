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
    <section className="py-8 lg:py-12 overflow-hidden border-y border-black/5 bg-white">
      <div className="relative w-full overflow-hidden">
        <div className="flex items-center animate-scroll-brands whitespace-nowrap">
          {doubled.map((name, i) => (
            <span
              key={i}
              className="font-serif text-xl sm:text-2xl lg:text-3xl tracking-[0.25em] text-black/70 hover:text-black transition-colors duration-300 px-8 sm:px-12 shrink-0"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
