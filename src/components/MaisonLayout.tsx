import { useState } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { Link, useLocation } from "react-router-dom";
import { Search, Heart, Menu, X, Truck, RotateCcw, ShieldCheck, Lock, Award, Star, ShoppingBag } from "lucide-react";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LuxuryCartDrawer } from "@/components/LuxuryCartDrawer";
import { WHITE_BAGS } from "@/lib/whiteBags";
import { isWhitePath } from "@/lib/whiteRoutes";
import logoBlack from "@/assets/logo-black.png";
import logoWhite from "@/assets/logo-white.png";
import harrodsHeaderLogo from "@/assets/harrods-header-logo.png";
import harrodsFooterLogo from "@/assets/harrods-footer-logo.png";

/* ========== TOP BAR ========== */
export const TopBar = ({ message = "Buy A Second Bag & Get A Luxury Surprise Gift" }: { message?: string } = {}) => {
  const items = Array.from({ length: 6 });
  return (
    <div className="text-xs font-medium uppercase overflow-hidden h-9" style={{backgroundColor:"#1a2e1e", color:"#c9a96e"}}>
      <div className="campaign-marquee flex whitespace-nowrap h-full items-center">
        {[0, 1].map((half) => (
          <div key={half} aria-hidden={half === 1} className="flex shrink-0 items-center">
            {items.map((_, i) => (
              <span key={i} className="px-6 shrink-0 flex items-center gap-2">
                <span aria-hidden>✦</span> {message}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ========== HEADER (Chanel-style) ========== */
const NAV: { l: string; h: string; to?: string }[] = [
  { l: "Home", h: "/home", to: "/home" },
  { l: "All Bags", h: "/bags", to: "/bags" },
  { l: "Icons", h: "/w/mini-bag-25-black", to: "/w/mini-bag-25-black" },
  { l: "Tracking", h: "/tracking", to: "/tracking" },
  { l: "My Orders", h: "/account", to: "/account" },
  { l: "Contact", h: "/contact", to: "/contact" },
];

const LuxuryCartButton = ({ dark }: { dark?: boolean } = {}) => {
  const { items, setIsOpen } = useLuxuryCart();
  const count = items.reduce((s, i) => s + i.qty, 0);
  return (
    <button
      onClick={() => setIsOpen(true)}
      className="relative hover:opacity-70 transition-opacity"
      aria-label="Cart"
    >
      <ShoppingBag className="w-5 h-5" />
      {count > 0 && (
        <span className={`absolute -top-2 -right-2 h-4 w-4 rounded-full text-[10px] flex items-center justify-center font-bold ${dark ? "bg-white text-black" : "bg-black text-white"}`}>
          {count}
        </span>
      )}
    </button>
  );
};

/** Prevents any anchor/link navigation inside a subtree (used by standalone landing pages). */
const useLinkGuard = (staticNav?: boolean) =>
  staticNav
    ? (e: React.MouseEvent) => {
        const a = (e.target as HTMLElement)?.closest?.("a");
        if (a) e.preventDefault();
      }
    : undefined;

/** Nav without bag / Chanel-specific entries, used by standalone product landing pages. */
const NEUTRAL_NAV = NAV.filter((n) => !/bag|icons|chanel/i.test(`${n.l} ${n.h}`));

/** Fully functional unbranded navigation used by the main domain. */
const WHITE_NAV: { l: string; h: string; to?: string }[] = [
  { l: "Home", h: "/", to: "/" },
  { l: "Shop All Bags", h: "/shop", to: "/shop" },
  { l: "Tracking", h: "/track", to: "/track" },
  { l: "My Orders", h: "/orders", to: "/orders" },
  { l: "Contact", h: "/support", to: "/support" },
];

export const MaisonHeader = ({ staticNav, hideTopBar, hideNav, white: whiteProp, dark = true, topBarMessage, logoSrc, brandName = "Panthari" }: { staticNav?: boolean; hideTopBar?: boolean; hideNav?: boolean; white?: boolean; dark?: boolean; topBarMessage?: string; logoSrc?: string; brandName?: string } = {}) => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const white = whiteProp ?? isWhitePath(pathname);
  const guard = useLinkGuard(staticNav && !white);
  const navItems = white ? WHITE_NAV : staticNav ? NEUTRAL_NAV : NAV;
  const renderNavItem = (n: typeof NAV[number], onClick?: () => void) =>
    n.to ? (
      <Link key={n.l} to={n.to} onClick={onClick} className={`hover:opacity-60 transition-opacity block text-sm lg:text-[11px] uppercase tracking-[0.16em] ${n.l === "Panthari" ? "text-campaign-accent font-bold" : ""}`}>
        {n.l}
      </Link>
    ) : (
      <a key={n.l} href={n.h} onClick={onClick} className="hover:opacity-60 transition-opacity block text-sm lg:text-[11px] uppercase tracking-[0.22em]">
        {n.l}
      </a>
    );

  // Isolated landing pages: top bar + centered logo only, no store navigation.
  if (hideNav) {
    return (
      <header className="bg-white text-black border-b border-black/5 relative z-40">
        <div className="container mx-auto flex items-center justify-center px-4 lg:px-8 h-16">
          <img src={logoSrc ?? harrodsHeaderLogo} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-10 w-auto object-contain"} />
        </div>
      </header>
    );
  }

  return (
    <header onClickCapture={guard} className="bg-white text-black border-b border-black/5 relative z-40">
      <div className="container mx-auto relative flex items-center justify-between px-4 lg:px-8 h-16">
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="hidden lg:flex items-center gap-5 text-[11px] uppercase tracking-[0.2em]">
          <button className="flex items-center gap-1.5 hover:opacity-60"><Search className="w-4 h-4" /> Search</button>
        </div>

        <Link to={white || staticNav ? "/" : "/home"} className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <img src={logoSrc ?? harrodsHeaderLogo} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-14 w-auto object-contain"} />
        </Link>

        <div className="flex items-center gap-5">
          <button aria-label="Wishlist" className="hover:opacity-60"><Heart className="w-5 h-5" /></button>
          <LuxuryCartButton dark={false} />
        </div>
      </div>

      {/* Search bar below logo row — Harrods style */}
      <div className="border-t border-black/5 px-4 lg:px-8 py-2">
        <div className="container mx-auto">
          <div className="flex items-center gap-3 border border-black/10 rounded-lg px-4 py-2.5 bg-gray-50">
            <Search className="w-4 h-4 text-black/40 shrink-0" />
            <span className="text-sm text-black/40">Search products or brands</span>
          </div>
        </div>
      </div>

      <nav className="hidden lg:flex items-center justify-center gap-10 border-t border-black/5 h-11">
        {navItems.map((n) => renderNavItem(n))}
      </nav>

      {open && (
        <div className="lg:hidden border-t border-black/5 px-6 py-6 space-y-4">
          {navItems.map((n) => renderNavItem(n, () => setOpen(false)))}
        </div>
      )}
      <LuxuryCartDrawer />
    </header>
  );
};



/* ========== PAYMENT FLAGS (real brand marks, no external assets) ========== */
const PaymentFlag = ({ label, bg, fg = "#fff", italic = false }: { label: string; bg: string; fg?: string; italic?: boolean }) => (
  <div
    className="h-7 min-w-[44px] px-2 rounded-md flex items-center justify-center text-[10px] font-bold tracking-wider select-none"
    style={{ background: bg, color: fg, fontStyle: italic ? "italic" : "normal" }}
  >
    {label}
  </div>
);

const PaymentFlags = () => (
  <div className="flex flex-wrap gap-1.5">
    <PaymentFlag label="VISA" bg="#1a1f71" italic />
    <PaymentFlag label="MC" bg="#ffffff" fg="#000" />
    <PaymentFlag label="AMEX" bg="#006fcf" />
    <PaymentFlag label="PayPal" bg="#003087" />
    <PaymentFlag label=" Pay" bg="#000000" />
    <PaymentFlag label="G Pay" bg="#ffffff" fg="#5f6368" />
    <PaymentFlag label="DINERS" bg="#0079be" />
    <PaymentFlag label="DISC" bg="#ff6000" />
  </div>
);

/* ========== FOOTER ========== */
const TRUST = [
  { icon: Truck, title: <FreeLocalShipping />, text: "On every order, no minimums." },
  { icon: RotateCcw, title: "30-Day Free Returns", text: "Simple exchanges or refund." },
  { icon: ShieldCheck, title: "2-Year Warranty", text: "Craftsmanship guaranteed." },
  { icon: Lock, title: "Secure SSL Checkout", text: "256-bit encryption." },
];

export const MaisonFooter = ({ staticNav, white: whiteProp, logoSrc, brandName = "Panthari", simplified = false, isolated = false }: { staticNav?: boolean; white?: boolean; logoSrc?: string; brandName?: string; simplified?: boolean; isolated?: boolean } = {}) => {
  const { pathname } = useLocation();
  const white = whiteProp ?? isWhitePath(pathname);
  const P = (branded: string, whiteHref: string) => (white ? whiteHref : branded);
  const harrodsGreen = "#1a2e1e";
  const harrodsGold = "#c9a96e";

  if (isolated) {
    return (
      <footer id="footer" style={{backgroundColor: harrodsGreen, color: harrodsGold}}>
        <div className="container mx-auto px-4 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <img src={logoSrc ?? harrodsFooterLogo} alt={brandName} className="h-10 w-auto mx-auto md:mx-0 object-contain" />
            <p className="mt-4 text-xs" style={{color: harrodsGold + "99"}}>© 2026 Harrods. All rights reserved.</p>
          </div>
          <nav aria-label="Policies" className="flex flex-wrap justify-center gap-x-6 gap-y-4 text-xs" style={{color: harrodsGold + "cc"}}>
            {[
              ["Privacy", "/policies/privacy"], ["Terms", "/policies/terms"],
              ["Shipping", "/policies/shipping"], ["Returns", "/policies/returns"],
            ].map(([label, to]) => <Link key={to} to={to} className="hover:opacity-100 opacity-80">{label}</Link>)}
          </nav>
          <span className="inline-flex items-center gap-2 text-xs" style={{color: harrodsGold + "cc"}}><Lock className="h-4 w-4" />Secure checkout</span>
        </div>
      </footer>
    );
  }
  if (simplified) {
    const columns = [
      { title: "Client Care", items: ["Track Your Order", "Shipping", "Returns & Exchanges", "Refund Request", "Contact Us", "My Account"] },
      { title: "Harrods", items: ["Our Story", "Craftsmanship", "Journal", "All Bags", "Contact"] },
      { title: "Shop", items: ["Mini Bag 25", "All Bags", "Featured Bags", "New In", "My Orders"] },
      { title: "Legal", items: ["Privacy Policy", "Terms of Service", "Shipping Policy", "Return Policy", "Cookies"] },
    ];
    return (
      <footer id="footer" style={{backgroundColor: harrodsGreen, color: harrodsGold}}>
        <div className="container mx-auto px-6 lg:px-10 py-10 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <img src={logoSrc ?? harrodsFooterLogo} alt={brandName} className="h-10 w-auto max-w-[180px] object-contain" />
            <p className="text-xs mt-5 leading-relaxed" style={{color: harrodsGold + "99"}}>Timeless luxury since 1849. A destination for the world's finest goods.</p>
            <div className="flex flex-wrap items-center gap-2 mt-5">
              <div className="flex">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="w-3 h-3" style={{fill: harrodsGold, color: harrodsGold}} />)}</div>
              <span className="text-[10px] uppercase" style={{color: harrodsGold + "99"}}>4.9 · 12,431 reviews</span>
            </div>
          </div>
          {columns.map(({ title, items }) => (
            <div key={title}>
              <h4 className="text-[10px] uppercase mb-4" style={{color: harrodsGold}}>{title}</h4>
              <ul className="space-y-2.5 text-xs" style={{color: harrodsGold + "99"}}>
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </footer>
    );
  }
  const hGreen = "#1a2e1e";
  const hGold = "#c9a96e";
  const hGoldMuted = "#c9a96e99";
  const hGoldFaint = "#c9a96e66";
  return (
  <footer
    id="footer"
    onClickCapture={
      staticNav && !white
        ? (e: React.MouseEvent) => {
            const a = (e.target as HTMLElement)?.closest?.("a");
            if (a) e.preventDefault();
          }
        : undefined
    }
    style={{backgroundColor: hGreen, color: hGold}}
  >
    {/* Trust strip */}
    <div style={{borderBottom: `1px solid ${hGoldFaint}`}}>
      <div className="container mx-auto px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4" style={{divideColor: hGoldFaint}}>
        {TRUST.map((t, i) => (
          <div key={i} className="flex items-start gap-3 py-6 px-3 md:px-6" style={{borderRight: i < 3 ? `1px solid ${hGoldFaint}` : undefined}}>
            <t.icon className="w-5 h-5 shrink-0 mt-0.5" style={{color: hGold}} strokeWidth={1.3} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.15em] font-medium" style={{color: hGold}}>{t.title}</p>
              <p className="text-[10px] mt-0.5" style={{color: hGoldMuted}}>{t.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Newsletter */}
    <div style={{borderBottom: `1px solid ${hGoldFaint}`}}>
      <div className="container mx-auto px-6 lg:px-10 py-14 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] mb-3" style={{color: hGoldMuted}}>Harrods</p>
          <h3 className="font-serif text-2xl lg:text-3xl leading-tight" style={{color: hGold}}>Stay in the know.</h3>
          <p className="text-sm mt-3 max-w-md" style={{color: hGoldMuted}}>Discover timeless luxury, curated for you.</p>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="flex pb-2" style={{borderBottom: `1px solid ${hGoldFaint}`}}>
          <input type="email" placeholder="Your email address" className="flex-1 bg-transparent text-sm outline-none py-2" style={{color: hGold}} />
          <button className="text-[11px] uppercase tracking-[0.25em] hover:opacity-70" style={{color: hGold}}>Subscribe →</button>
        </form>
      </div>
    </div>

    {/* Columns */}
    <div className="container mx-auto px-6 lg:px-10 py-16 grid grid-cols-2 md:grid-cols-5 gap-8">
      <div className="col-span-2 md:col-span-1">
        <img src={logoSrc ?? harrodsFooterLogo} alt={brandName} className="h-12 w-auto max-w-[200px] object-contain" />
        <p className="text-xs mt-5 leading-relaxed" style={{color: hGoldMuted}}>
          Timeless luxury since 1849. A destination for the world's finest goods.
        </p>
        <div className="flex items-center gap-2 mt-5">
          <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3" style={{fill: hGold, color: hGold}} />)}</div>
          <span className="text-[10px] uppercase tracking-[0.2em]" style={{color: hGoldMuted}}>4.9 · 12,431 reviews</span>
        </div>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{color: hGold}}>Client Care</h4>
        <ul className="space-y-2.5 text-xs" style={{color: hGoldMuted}}>
          <li><Link to={P("/tracking", "/track")} className="hover:opacity-100 opacity-70">Track Your Order</Link></li>
          <li><Link to={P("/policies/shipping", "/p/shipping")} className="hover:opacity-100 opacity-70">Shipping</Link></li>
          <li><Link to={P("/policies/returns", "/p/returns")} className="hover:opacity-100 opacity-70">Returns & Exchanges</Link></li>
          <li><Link to={P("/refund-request", "/refund")} className="hover:opacity-100 opacity-70">Refund Request</Link></li>
          <li><Link to={P("/contact", "/support")} className="hover:opacity-100 opacity-70">Contact Us</Link></li>
          <li><Link to={P("/account", "/orders")} className="hover:opacity-100 opacity-70">My Account</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{color: hGold}}>Harrods</h4>
        <ul className="space-y-2.5 text-xs" style={{color: hGoldMuted}}>
          {white ? (
            <>
              <li><Link to="/shop" className="hover:opacity-100 opacity-70">Shop All Bags</Link></li>
              <li><Link to={P("/tracking", "/track")} className="hover:opacity-100 opacity-70">Track Your Order</Link></li>
              <li><Link to="/orders" className="hover:opacity-100 opacity-70">My Orders</Link></li>
              <li><Link to="/support" className="hover:opacity-100 opacity-70">Contact</Link></li>
            </>
          ) : (
            <>
              <li><a href="/home#house" className="hover:opacity-100 opacity-70">Our Story</a></li>
              <li><a href="/home#craft" className="hover:opacity-100 opacity-70">Craftsmanship</a></li>
              <li><a href="/home#press" className="hover:opacity-100 opacity-70">Journal</a></li>
              <li><Link to="/bags" className="hover:opacity-100 opacity-70">All Bags</Link></li>
              <li><Link to="/contact" className="hover:opacity-100 opacity-70">Contact</Link></li>
            </>
          )}
        </ul>
      </div>

      {white ? (
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{color: hGold}}>Shop</h4>
          <ul className="space-y-2.5 text-xs" style={{color: hGoldMuted}}>
            {WHITE_BAGS.slice(0, 5).map((b) => (
              <li key={b.slug}>
                <Link to={`/b/${b.slug}`} className="hover:opacity-100 opacity-70">{b.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : !staticNav ? (
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{color: hGold}}>Shop</h4>
          <ul className="space-y-2.5 text-xs" style={{color: hGoldMuted}}>
            <li><Link to="/w/b25-blk" className="hover:opacity-100 opacity-70">Mini Bag 25</Link></li>
            <li><Link to="/bags" className="hover:opacity-100 opacity-70">All Bags</Link></li>
            <li><Link to="/home" className="hover:opacity-100 opacity-70">Featured Bags</Link></li>
            <li><Link to="/bags" className="hover:opacity-100 opacity-70">New In</Link></li>
            <li><Link to="/account" className="hover:opacity-100 opacity-70">My Orders</Link></li>
          </ul>
        </div>
      ) : null}

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] mb-4" style={{color: hGold}}>Legal</h4>
        <ul className="space-y-2.5 text-xs" style={{color: hGoldMuted}}>
          <li><Link to={P("/policies/privacy", "/p/privacy")} className="hover:opacity-100 opacity-70">Privacy Policy</Link></li>
          <li><Link to={P("/policies/terms", "/p/terms")} className="hover:opacity-100 opacity-70">Terms of Service</Link></li>
          <li><Link to={P("/policies/shipping", "/p/shipping")} className="hover:opacity-100 opacity-70">Shipping Policy</Link></li>
          <li><Link to={P("/policies/returns", "/p/returns")} className="hover:opacity-100 opacity-70">Return Policy</Link></li>
          <li><a href="#" className="hover:opacity-100 opacity-70">Cookies</a></li>
        </ul>
      </div>
    </div>

    {/* Payment + trust seals row */}
    <div style={{borderTop: `1px solid ${hGoldFaint}`}}>
      <div className="container mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[10px] uppercase tracking-[0.25em]" style={{color: hGoldMuted}}>We accept</span>
          <PaymentFlags />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] rounded-full px-3 py-1.5" style={{color: hGoldMuted, border: `1px solid ${hGoldFaint}`}}>
            <Lock className="w-3 h-3" /> SSL Secured
          </div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] rounded-full px-3 py-1.5" style={{color: hGoldMuted, border: `1px solid ${hGoldFaint}`}}>
            <Award className="w-3 h-3" /> Verified Store
          </div>
        </div>
      </div>
    </div>

    {/* Copyright */}
    <div style={{borderTop: `1px solid ${hGoldFaint}`}}>
      <div className="container mx-auto px-6 lg:px-10 py-5 text-center space-y-2">
        <p className="text-[10px] tracking-[0.2em] uppercase" style={{color: hGoldMuted}}>© 2026 Harrods Limited. All rights reserved.</p>
      </div>
    </div>
  </footer>
  );
};
