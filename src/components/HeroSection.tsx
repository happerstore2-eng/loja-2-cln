import { Link } from "react-router-dom";
import chuntaHero from "@/assets/chunta-hero.png";

export const HeroSection = () => {
  return (
    <section className="relative bg-secondary overflow-hidden">
      <img
        src={chuntaHero}
        alt="Panthari Ultra-Confort carbon plate running sneaker"
        className="absolute inset-0 w-full h-full object-cover opacity-40"
        width={1920}
        height={1080}
      />
      <div className="relative container mx-auto px-4 lg:px-8 py-16 lg:py-28">
        <div className="max-w-3xl">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-3 font-medium">New Drop · Carbon Plate Technology</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl leading-[0.9] tracking-tight mb-4">
            PANTHARI Ultra-Confort — RUN FASTER, FEEL LIGHTER
          </h1>
          <p className="text-muted-foreground text-sm lg:text-base max-w-xl mb-7 leading-relaxed">
            Engineered with a full-length carbon fiber plate and responsive foam, the Ultra-Confort delivers elite energy return for runners and everyday wear. Five colorways. Limited stock.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/chunta" className="btn-primary text-xs px-6 py-2.5">SHOP Ultra-Confort — FROM $119</Link>
            <a href="#featured" className="btn-outline text-xs px-6 py-2.5">VIEW ALL DROPS</a>
          </div>
        </div>
      </div>
    </section>
  );
};
