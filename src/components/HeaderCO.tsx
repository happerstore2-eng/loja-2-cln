import { useState, useEffect } from "react";
import { Search, Heart, Menu, X } from "lucide-react";
import logoWhite from "@/assets/logo-white.png";

export const HeaderCO = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-header text-header-foreground transition-shadow duration-300 ${
        scrolled ? "shadow-lg" : ""
      }`}
    >
      <div className="container mx-auto flex items-center justify-between py-4 px-4 lg:px-8 relative">
        <button className="lg:hidden z-10" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menú">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center">
          <img src={logoWhite} alt="Panthari" className="h-8 lg:h-10" />
        </div>
        <div className="flex items-center gap-4">
          <button aria-label="Buscar" className="hover:opacity-70 transition-opacity">
            <Search className="h-5 w-5" />
          </button>
          <button aria-label="Favoritos" className="hidden sm:block hover:opacity-70 transition-opacity">
            <Heart className="h-5 w-5" />
          </button>
        </div>
      </div>
      {mobileOpen && (
        <nav className="lg:hidden border-t border-header-foreground/10 px-4 pb-6">
          <p className="py-3 text-xs uppercase tracking-[0.15em] text-header-foreground/60">
            Envío gratis a toda Colombia
          </p>
        </nav>
      )}
    </header>
  );
};
