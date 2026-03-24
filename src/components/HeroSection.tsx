import heroBanner from "@/assets/hero-banner.jpg";

export const HeroSection = () => {
  return (
    <section className="relative bg-secondary overflow-hidden">
      <img
        src={heroBanner}
        alt="Premium sneaker collection featuring Nike, Adidas, and New Balance"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
        width={1920}
        height={1080}
      />
      <div className="relative container mx-auto px-4 lg:px-8 py-20 lg:py-36">
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4 font-medium">Premium Sneaker Boutique</p>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-8xl leading-[0.9] tracking-tight mb-6">
            THE MOST WANTED SNEAKERS, ALL IN ONE PLACE
          </h1>
          <p className="text-muted-foreground text-base lg:text-lg max-w-xl mb-10 leading-relaxed">
            Shop the latest trending silhouettes from iconic brands, curated for comfort, style, and everyday wear.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#best-sellers" className="btn-primary">SHOP BEST SELLERS</a>
            <a href="#trending" className="btn-outline">EXPLORE NEW ARRIVALS</a>
          </div>
        </div>
      </div>
    </section>
  );
};