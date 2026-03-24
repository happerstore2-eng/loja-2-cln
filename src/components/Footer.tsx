import { Link } from "react-router-dom";
import logoWhite from "@/assets/logo-white.png";

const shopLinks = [
  { label: "New Arrivals", href: "/#trending" },
  { label: "Best Sellers", href: "/#best-sellers" },
  { label: "Nike", href: "/#trending" },
  { label: "Adidas", href: "/#trending" },
  { label: "New Balance", href: "/#trending" },
  { label: "Sale", href: "/#trending" },
];

const helpLinks = [
  { label: "Contact Us", href: "#" },
  { label: "Shipping Info", href: "/policies/shipping" },
  { label: "Returns", href: "/policies/returns" },
  { label: "Size Guide", href: "#" },
  { label: "FAQ", href: "#" },
];

const companyLinks = [
  { label: "About Us", href: "#" },
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms of Service", href: "/policies/terms" },
];

export const Footer = () => {
  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="container mx-auto px-4 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">Shop</h4>
            <ul className="space-y-3">
              {shopLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm text-footer-foreground/60 hover:text-footer-foreground transition-colors">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">Help</h4>
            <ul className="space-y-3">
              {helpLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-footer-foreground/60 hover:text-footer-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">Company</h4>
            <ul className="space-y-3">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-footer-foreground/60 hover:text-footer-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">Newsletter</h4>
            <p className="text-sm text-footer-foreground/60 mb-4">Get exclusive drops & offers.</p>
            <div className="flex">
              <input
                type="email"
                placeholder="Email"
                className="flex-1 px-4 py-2.5 text-sm bg-footer-foreground/10 border border-footer-foreground/20 text-footer-foreground placeholder:text-footer-foreground/40 focus:outline-none rounded-l-full"
              />
              <button className="px-5 py-2.5 bg-footer-foreground text-footer text-xs uppercase tracking-[0.1em] font-semibold rounded-r-full">
                Go
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-footer-foreground/10 py-6">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={logoWhite} alt="Panthari" className="h-6 opacity-40" />
          <p className="text-xs text-footer-foreground/40">
            © 2026 Panthari Sneakers. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};