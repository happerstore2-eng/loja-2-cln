import { Link } from "react-router-dom";
import logoWhite from "@/assets/logo-white.png";


const helpLinks = [
  { label: "Contact Us", href: "#" },
  { label: "Track Your Order", href: "/tracking" },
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
      <div className="container mx-auto px-4 lg:px-8 py-10 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Customer Support</h4>
            <div className="space-y-2 text-sm text-footer-foreground/60">
              <p>Need help? Our team is here for you.</p>
              <p>support@pantharisports.com</p>
              <p className="pt-1 font-semibold text-footer-foreground/80">Business Hours (ET):</p>
              <p>Mon–Fri: 9:00 AM – 5:00 PM</p>
              <p className="text-xs italic">Reply within 24 hours.</p>
            </div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Company</h4>
            <div className="space-y-1 text-sm text-footer-foreground/60">
              <p className="font-semibold text-footer-foreground/80">MKT MRQS LLC</p>
              <p>1209 Mountain Road Pl NE, Ste R</p>
              <p>Albuquerque, NM 87110</p>
              <p className="pt-1">EIN: 98-1835099</p>
            </div>
            <ul className="space-y-2 mt-4">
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
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-4">Emails</h4>
            <p className="text-sm text-footer-foreground/60 mb-3">Get exclusive drops & offers.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex">
              <input
                type="email"
                placeholder="Email"
                className="min-w-0 flex-1 px-4 py-2 text-sm bg-footer-foreground/10 border border-footer-foreground/20 text-footer-foreground placeholder:text-footer-foreground/40 focus:outline-none rounded-l-full"
              />
              <button type="submit" className="shrink-0 px-4 py-2 bg-footer-foreground text-footer text-xs uppercase tracking-[0.1em] font-semibold rounded-r-full">
                Go
              </button>
            </form>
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