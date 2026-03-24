import { useState, useEffect } from "react";
import { Search, User, Heart, Menu, X, Instagram } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { CartDrawer } from "./CartDrawer";
import { supabase } from "@/integrations/supabase/client";
import logoWhite from "@/assets/logo-white.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Nike Mind 001", href: "/nike-mind-001" },
  { label: "New Arrivals", href: "/#trending" },
  { label: "Nike", href: "/#trending" },
  { label: "Adidas", href: "/#trending" },
  { label: "New Balance", href: "/#trending" },
  { label: "Best Sellers", href: "/#best-sellers" },
  { label: "Track Order", href: "/tracking" },
  { label: "Sale", href: "/#trending" },
];

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });
    return () => subscription.unsubscribe();
  }, []);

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
      <div className="container mx-auto flex items-center justify-between py-4 px-4 lg:px-8">
        {/* Mobile menu toggle */}
        <button className="lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img src={logoWhite} alt="Panthari" className="h-8 lg:h-10" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs uppercase tracking-[0.15em] font-medium text-header-foreground/80 hover:text-header-foreground transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Icons */}
        <div className="flex items-center gap-4">
          <button aria-label="Search" className="hover:opacity-70 transition-opacity">
            <Search className="h-5 w-5" />
          </button>
          <button
            aria-label="Account"
            className="hidden sm:block hover:opacity-70 transition-opacity"
            onClick={() => navigate(isLoggedIn ? "/account" : "/auth")}
          >
            <User className="h-5 w-5" />
          </button>
          <button aria-label="Wishlist" className="hidden sm:block hover:opacity-70 transition-opacity">
            <Heart className="h-5 w-5" />
          </button>
          <a
            href="https://www.instagram.com/pantharisneakers"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="hidden sm:block hover:opacity-70 transition-opacity"
          >
            <Instagram className="h-5 w-5" />
          </a>
          <CartDrawer />
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav className="lg:hidden border-t border-header-foreground/10 px-4 pb-6">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="block py-3 text-sm uppercase tracking-[0.15em] font-medium text-header-foreground/80 hover:text-header-foreground border-b border-header-foreground/5"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
