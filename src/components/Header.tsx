import { useState, useEffect } from "react";
import { Search, User, Heart, Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { CartDrawer } from "./CartDrawer";
import { supabase } from "@/integrations/supabase/client";
import logoWhite from "@/assets/logo-white.png";
import logoBlack from "@/assets/logo-black.png";

const baseNavLinks = [
  { label: "Home", href: "/", external: false },
  { label: "Track Order", href: "/tracking", external: false },
];

const policyLinks = [
  { label: "Privacy Policy", href: "/policies/privacy", external: false },
  { label: "Terms of Service", href: "/policies/terms", external: false },
];

const productLinks = [
  { label: "Chanel 25 Mini", href: "/chanel-25-mini", external: false },
];

interface HeaderProps {
  showCart?: boolean;
  showSearch?: boolean;
  showWishlist?: boolean;
  showTrackOrder?: boolean;
  hideHomeLink?: boolean;
  variant?: "dark" | "light";
}

export const Header = ({ showCart = true, showSearch = true, showWishlist = true, showTrackOrder = true, hideHomeLink = false, variant = "dark" }: HeaderProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  const navLinks = showTrackOrder ? baseNavLinks : baseNavLinks.filter((l) => l.label !== "Track Order");
  const visibleLinks = hideHomeLink ? navLinks.filter((l) => l.label !== "Home") : navLinks;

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
      className={`sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled ? "shadow-lg" : ""
      } ${variant === "light" ? "bg-background text-foreground border-b border-border" : "bg-header text-header-foreground"}`}
    >
      <div className="container mx-auto flex items-center justify-between py-4 px-4 lg:px-8 relative">
        {/* Mobile menu toggle */}
        <button className="lg:hidden z-10" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Logo — centered */}
        <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center">
          <img src={variant === "light" ? logoBlack : logoWhite} alt="Panthari" className="h-8 lg:h-10 w-auto object-contain max-w-[200px]" />
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {visibleLinks.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-xs uppercase tracking-[0.15em] font-medium transition-colors duration-200 ${variant === "light" ? "text-foreground/70 hover:text-foreground" : "text-header-foreground/80 hover:text-header-foreground"}`}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.href}
                className={`text-xs uppercase tracking-[0.15em] font-medium transition-colors duration-200 ${variant === "light" ? "text-foreground/70 hover:text-foreground" : "text-header-foreground/80 hover:text-header-foreground"}`}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Icons */}
        <div className="flex items-center gap-4">
          {showSearch && (
            <button aria-label="Search" className="hover:opacity-70 transition-opacity">
              <Search className="h-5 w-5" />
            </button>
          )}
          {showWishlist && (
            <button aria-label="Wishlist" className="hidden sm:block hover:opacity-70 transition-opacity">
              <Heart className="h-5 w-5" />
            </button>
          )}
          {showCart && <CartDrawer />}
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav className={`lg:hidden border-t px-4 pb-6 ${variant === "light" ? "border-foreground/10" : "border-header-foreground/10"}`}>
          {productLinks.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`block py-3 text-sm uppercase tracking-[0.15em] font-medium border-b ${variant === "light" ? "text-foreground/70 hover:text-foreground border-foreground/5" : "text-header-foreground/80 hover:text-header-foreground border-header-foreground/5"}`}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.href}
                className={`block py-3 text-sm uppercase tracking-[0.15em] font-medium border-b ${variant === "light" ? "text-foreground/70 hover:text-foreground border-foreground/5" : "text-header-foreground/80 hover:text-header-foreground border-header-foreground/5"}`}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            )
          )}
          <div className="mt-4 pt-4 border-t border-dashed opacity-60">
            <span className={`block text-xs uppercase tracking-[0.15em] font-semibold mb-2 ${variant === "light" ? "text-foreground/40" : "text-header-foreground/40"}`}>Policies</span>
            {policyLinks.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block py-2 text-xs uppercase tracking-[0.15em] font-medium ${variant === "light" ? "text-foreground/50 hover:text-foreground" : "text-header-foreground/50 hover:text-header-foreground"}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`block py-2 text-xs uppercase tracking-[0.15em] font-medium ${variant === "light" ? "text-foreground/50 hover:text-foreground" : "text-header-foreground/50 hover:text-header-foreground"}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
