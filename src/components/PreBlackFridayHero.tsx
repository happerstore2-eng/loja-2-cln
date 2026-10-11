import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import campaignHero from "@/assets/pre-black-friday-hero.jpg";

export const PreBlackFridayHero = ({ collection = false }: { collection?: boolean }) => (
  <section className="campaign-hero relative overflow-hidden bg-campaign text-campaign-foreground">
    <img src={campaignHero} alt="Black, ivory and taupe bags from the Panthari seasonal edit" width={1536} height={1024} className="absolute inset-0 h-full w-full object-cover object-right" />
    <div className="campaign-hero-shade absolute inset-0" />
    <div className="container relative mx-auto flex h-full items-center px-5 lg:px-10">
      <div className="max-w-lg py-10">
        <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]"><span className="h-1.5 w-6 bg-campaign-accent" /> Panthari · Early Access</p>
        <h1 className="text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">Pre–Black<br />Friday</h1>
        <p className="mt-5 max-w-xs text-sm leading-relaxed text-campaign-foreground/80">{collection ? "The bag edit. Discover your next everyday icon before Black Friday." : "Your next icon, ahead of the rush. Explore the bag edit and start your gifting season early."}</p>
        <Button asChild className="mt-7 h-12 rounded-full bg-campaign-accent px-7 text-xs font-bold uppercase tracking-[0.12em] text-campaign-accent-foreground hover:bg-campaign-accent/90">
          {collection ? <a href="#collection">Explore the Edit <ArrowRight className="ml-2 h-4 w-4" /></a> : <Link to="/bags">Shop Early <ArrowRight className="ml-2 h-4 w-4" /></Link>}
        </Button>
        <p className="mt-5 text-[11px] text-campaign-foreground/70">Free shipping · 30-day returns</p>
      </div>
    </div>
  </section>
);