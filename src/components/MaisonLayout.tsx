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

/* ========== TOP BAR ========== */
export const TopBar = ({ message = "Buy A Second Bag & Get A Luxury Surprise Gift" }: { message?: string } = {}) => {
  const items = Array.from({ length: 6 });
  return (
    <div className="bg-campaign-accent text-campaign-accent-foreground text-xs font-medium uppercase overflow-hidden h-9">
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
      <header className={`${dark ? "bg-black text-white border-b border-white/10" : "bg-white text-black border-b border-black/5"} relative z-40`}>
        <div className="container mx-auto flex items-center justify-center px-4 lg:px-8 h-16">
          <img src={logoSrc ?? (dark ? logoWhite : logoBlack)} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-10 w-auto object-contain"} />
        </div>
      </header>
    );
  }

  return (
    <header onClickCapture={guard} className={`${dark ? "bg-black text-white border-b border-white/10" : "bg-white text-black border-b border-black/5"} relative z-40`}>
      <div className="container mx-auto relative flex items-center justify-between px-4 lg:px-8 h-16">
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="hidden lg:flex items-center gap-5 text-[11px] uppercase tracking-[0.2em]">
          <button className="flex items-center gap-1.5 hover:opacity-60"><Search className="w-4 h-4" /> Search</button>
        </div>

        <Link to={white || staticNav ? "/" : "/home"} className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <img src={logoSrc ?? (dark ? logoWhite : logoBlack)} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-10 w-auto object-contain"} />
        </Link>

        <div className="flex items-center gap-5">
          <button aria-label="Wishlist" className="hidden sm:block hover:opacity-60"><Heart className="w-5 h-5" /></button>
          <LuxuryCartButton dark={dark} />
        </div>
      </div>

      <nav className={`hidden lg:flex items-center justify-center gap-10 ${dark ? "border-white/10" : "border-black/5"} border-t h-11`}>
        {navItems.map((n) => renderNavItem(n))}
      </nav>

      {open && (
        <div className={`lg:hidden ${dark ? "border-white/10" : "border-black/5"} border-t px-6 py-6 space-y-4`}>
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
  if (isolated) {
    return (
      <footer id="footer" className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <img src={logoSrc ?? logoWhite} alt={brandName} className="h-10 w-auto mx-auto md:mx-0 object-contain" />
            <p className="mt-4 text-xs text-primary-foreground/70">© 2026 {brandName}. All rights reserved.</p>
          </div>
          <nav aria-label="Policies" className="flex flex-wrap justify-center gap-x-6 gap-y-4 text-xs text-primary-foreground/80">
            {[
              ["Privacy", "/policies/privacy"], ["Terms", "/policies/terms"],
              ["Shipping", "/policies/shipping"], ["Returns", "/policies/returns"],
            ].map(([label, to]) => <Link key={to} to={to} className="hover:text-primary-foreground">{label}</Link>)}
          </nav>
          <span className="inline-flex items-center gap-2 text-xs text-primary-foreground/80"><Lock className="h-4 w-4" />Secure checkout</span>
        </div>
      </footer>
    );
  }
  if (simplified) {
    const columns = [
      { title: "Client Care", items: ["Track Your Order", "Shipping", "Returns & Exchanges", "Refund Request", "Contact Us", "My Account"] },
      { title: brandName, items: ["Our Story", "Craftsmanship", "Journal", "All Bags", "Contact"] },
      { title: "Shop", items: ["Mini Bag 25", "All Bags", "Featured Bags", "New In", "My Orders"] },
      { title: "Legal", items: ["Privacy Policy", "Terms of Service", "Shipping Policy", "Return Policy", "Cookies"] },
    ];
    return (
      <footer id="footer" className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-6 lg:px-10 py-10 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <img src={logoSrc ?? logoWhite} alt={brandName} className="h-7 w-auto max-w-[180px] object-contain" />
            <p className="text-xs text-primary-foreground/60 mt-5 leading-relaxed">Timeless leather goods designed with intention. A quiet approach to luxury.</p>
            <div className="flex flex-wrap items-center gap-2 mt-5">
              <div className="flex">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="w-3 h-3 fill-primary-foreground text-primary-foreground" />)}</div>
              <span className="text-[10px] uppercase text-primary-foreground/60">4.9 · 12,431 reviews</span>
            </div>
          </div>
          {columns.map(({ title, items }) => (
            <div key={title}>
              <h4 className="text-[10px] uppercase text-primary-foreground mb-4">{title}</h4>
              <ul className="space-y-2.5 text-xs text-primary-foreground/60">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </footer>
    );
  }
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
    className={logoSrc ? "bg-primary text-primary-foreground" : "bg-neutral-950 text-neutral-300"}
  >
    {/* Trust strip */}
    <div className="border-b border-white/10">
      <div className="container mx-auto px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10">
        {TRUST.map((t, i) => (
          <div key={i} className="flex items-start gap-3 py-6 px-3 md:px-6">
            <t.icon className="w-5 h-5 shrink-0 text-white mt-0.5" strokeWidth={1.3} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.15em] font-medium text-white">{t.title}</p>
              <p className="text-[10px] text-neutral-400 mt-0.5">{t.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Newsletter */}
    <div className="border-b border-white/10">
      <div className="container mx-auto px-6 lg:px-10 py-14 grid md:grid-cols-2 gap-8 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-campaign-accent-foreground/70 mb-3">{brandName}</p>
          <h3 className="font-serif text-2xl lg:text-3xl text-campaign-foreground leading-tight">Stay in the know.</h3>
          <p className="text-sm text-campaign-foreground/70 mt-3 max-w-md">Discover timeless bags to give, or keep.</p>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="flex border-b border-white/30 pb-2">
          <input type="email" placeholder="Your email address" className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none py-2" />
          <button className="text-[11px] uppercase tracking-[0.25em] text-white hover:opacity-70">Subscribe →</button>
        </form>
      </div>
    </div>

    {/* Columns */}
    <div className="container mx-auto px-6 lg:px-10 py-16 grid grid-cols-2 md:grid-cols-5 gap-8">
      <div className="col-span-2 md:col-span-1">
        <img src={logoSrc ?? logoWhite} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-10 w-auto object-contain"} />
        <p className="text-xs text-neutral-400 mt-5 leading-relaxed">
          Timeless leather goods designed with intention. A quiet approach to luxury.
        </p>
        <div className="flex items-center gap-2 mt-5">
          <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-white text-white" />)}</div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">4.9 · 12,431 reviews</span>
        </div>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Client Care</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          <li><Link to={P("/tracking", "/track")} className="hover:text-white">Track Your Order</Link></li>
          <li><Link to={P("/policies/shipping", "/p/shipping")} className="hover:text-white">Shipping</Link></li>
          <li><Link to={P("/policies/returns", "/p/returns")} className="hover:text-white">Returns & Exchanges</Link></li>
          <li><Link to={P("/refund-request", "/refund")} className="hover:text-white">Refund Request</Link></li>
          <li><Link to={P("/contact", "/support")} className="hover:text-white">Contact Us</Link></li>
          <li><Link to={P("/account", "/orders")} className="hover:text-white">My Account</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">{brandName}</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          {white ? (
            <>
              <li><Link to="/shop" className="hover:text-white">Shop All Bags</Link></li>
              <li><Link to={P("/tracking", "/track")} className="hover:text-white">Track Your Order</Link></li>
              <li><Link to="/orders" className="hover:text-white">My Orders</Link></li>
              <li><Link to="/support" className="hover:text-white">Contact</Link></li>
            </>
          ) : (
            <>
              <li><a href="/home#house" className="hover:text-white">Our Story</a></li>
              <li><a href="/home#craft" className="hover:text-white">Craftsmanship</a></li>
              <li><a href="/home#press" className="hover:text-white">Journal</a></li>
              <li><Link to="/bags" className="hover:text-white">All Bags</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
            </>
          )}
        </ul>
      </div>

      {white ? (
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Shop</h4>
          <ul className="space-y-2.5 text-xs text-neutral-400">
            {WHITE_BAGS.slice(0, 5).map((b) => (
              <li key={b.slug}>
                <Link to={`/b/${b.slug}`} className="hover:text-white">{b.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : !staticNav ? (
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Shop</h4>
          <ul className="space-y-2.5 text-xs text-neutral-400">
            <li><Link to="/w/b25-blk" className="hover:text-white">Mini Bag 25</Link></li>
            <li><Link to="/bags" className="hover:text-white">All Bags</Link></li>
            <li><Link to="/home" className="hover:text-white">Featured Bags</Link></li>
            <li><Link to="/bags" className="hover:text-white">New In</Link></li>
            <li><Link to="/account" className="hover:text-white">My Orders</Link></li>
          </ul>
        </div>
      ) : null}

      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-4">Legal</h4>
        <ul className="space-y-2.5 text-xs text-neutral-400">
          <li><Link to={P("/policies/privacy", "/p/privacy")} className="hover:text-white">Privacy Policy</Link></li>
          <li><Link to={P("/policies/terms", "/p/terms")} className="hover:text-white">Terms of Service</Link></li>
          <li><Link to={P("/policies/shipping", "/p/shipping")} className="hover:text-white">Shipping Policy</Link></li>
          <li><Link to={P("/policies/returns", "/p/returns")} className="hover:text-white">Return Policy</Link></li>
          <li><a href="#" className="hover:text-white">Cookies</a></li>
        </ul>
      </div>
    </div>

    {/* Payment + trust seals row */}
    <div className="border-t border-white/10">
      <div className="container mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[10px] uppercase tracking-[0.25em] text-neutral-500">We accept</span>
          <PaymentFlags />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-neutral-400 border border-white/15 rounded-full px-3 py-1.5">
            <Lock className="w-3 h-3" /> SSL Secured
          </div>
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-neutral-400 border border-white/15 rounded-full px-3 py-1.5">
            <Award className="w-3 h-3" /> Verified Store
          </div>
        </div>
      </div>
    </div>

    {/* Copyright */}
    <div className="border-t border-white/10">
      <div className="container mx-auto px-6 lg:px-10 py-5 text-center space-y-2">
        <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-500">© 2026 {brandName}. All rights reserved.</p>
      </div>
    </div>
  </footer>
  );
};
