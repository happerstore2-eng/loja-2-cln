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

/* ========== ANNOUNCEMENT BAR (Harrods-style) ========== */
export const AnnouncementBar = ({
  message = "Seasonal Reductions: Up to 30% off selected styles –",
  linkText = "Shop Now",
  linkHref = "/sale",
}: {
  message?: string;
  linkText?: string;
  linkHref?: string;
} = {}) => (
  <div
    className="relative flex w-full items-center justify-center px-8 py-2.5 text-sm font-normal text-center"
    style={{ backgroundColor: "#1a2e1e", color: "#fff" }}
  >
    <p>
      {message}{" "}
      <a
        href={linkHref}
        className="underline underline-offset-2 hover:opacity-80 transition-opacity font-medium"
        style={{ color: "#c9a96e" }}
      >
        {linkText}
      </a>
    </p>
  </div>
);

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

/* ========== HEADER (Harrods-style) ========== */
const NAV: { l: string; h: string; to?: string }[] = [
  { l: "Designers", h: "/home", to: "/home" },
  { l: "New & Trending", h: "/home", to: "/home" },
  { l: "Women", h: "/home", to: "/home" },
  { l: "Men", h: "/home", to: "/home" },
  { l: "Beauty", h: "/home", to: "/home" },
  { l: "Jewellery & Watches", h: "/home", to: "/home" },
  { l: "Home & Lifestyle", h: "/home", to: "/home" },
  { l: "Food & Wine", h: "/home", to: "/home" },
  { l: "Gifts", h: "/home", to: "/home" },
  { l: "Visit Our Stores", h: "/home", to: "/home" },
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
      <Link key={n.l} to={n.to} onClick={onClick} className="hover:opacity-60 transition-opacity block text-sm lg:text-[11px] uppercase tracking-[0.08em]">
        {n.l}
      </Link>
    ) : (
      <a key={n.l} href={n.h} onClick={onClick} className="hover:opacity-60 transition-opacity block text-sm lg:text-[11px] uppercase tracking-[0.08em]">
        {n.l}
      </a>
    );

  // Isolated landing pages: top bar + centered logo only, no store navigation.
  if (hideNav) {
    return (
      <>
      <AnnouncementBar />
      <header className="bg-white text-black border-b border-black/5 relative z-40">
        <div className="container mx-auto flex items-center justify-center px-4 lg:px-8 h-16">
          <img src={logoSrc ?? harrodsHeaderLogo} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-10 w-auto object-contain"} />
        </div>
      </header>
      </>
    );
  }

  return (
    <>
    <AnnouncementBar />
    <header onClickCapture={guard} className="bg-white text-black border-b border-black/5 relative z-40">
      {/* Main row — Harrods layout: country LEFT | logo CENTER | sign-in + icons RIGHT */}
      <div className="relative flex items-center justify-between px-4 lg:px-8 h-[52px] lg:h-[72px]">
        {/* Left — mobile: hamburger | desktop: country selector */}
        <div className="flex items-center gap-1 min-w-[80px] lg:min-w-[120px]">
          {/* Mobile hamburger */}
          <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          {/* Desktop country selector — 🇧🇷 Brazil style */}
          <button className="hidden lg:flex items-center gap-1.5 text-[11px] tracking-[0.08em] hover:opacity-60 transition-opacity">
            <span className="text-base leading-none">🌐</span>
            <span>Brazil</span>
            <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
          </button>
        </div>

        {/* Centre — logo always centred */}
        <Link to={white || staticNav ? "/" : "/home"} className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <img src={logoSrc ?? harrodsHeaderLogo} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-11 lg:h-14 w-auto object-contain"} />
        </Link>

        {/* Right — sign-in (desktop) + search + heart + cart */}
        <div className="flex items-center gap-3 min-w-[80px] lg:min-w-[160px] justify-end">
          {/* Desktop sign-in */}
          <div className="hidden lg:flex items-center gap-0.5 text-[11px] tracking-[0.1em]">
            <button className="hover:opacity-60 transition-opacity">Sign In</button>
            <span className="opacity-30 mx-1">/</span>
            <button className="hover:opacity-60 transition-opacity">Register</button>
          </div>
          {/* Search icon */}
          <button aria-label="Search" className="p-1 hover:opacity-60 transition-opacity">
            <Search className="w-5 h-5" />
          </button>
          {/* Wishlist */}
          <button aria-label="Wishlist" className="p-1 hover:opacity-60 transition-opacity">
            <Heart className="w-5 h-5" />
          </button>
          {/* Cart */}
          <LuxuryCartButton dark={false} />
        </div>
      </div>

      {/* Desktop nav — Harrods exact items */}
      <nav className="hidden lg:flex items-center justify-center gap-7 border-t border-black/5 h-10 px-4">
        {navItems.map((n) => renderNavItem(n))}
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden border-t border-black/5 px-6 py-6 space-y-4">
          {navItems.map((n) => renderNavItem(n, () => setOpen(false)))}
        </div>
      )}
      <LuxuryCartDrawer />
    </header>
    </>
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
    style={{backgroundColor: hGreen, color: "#fff"}}
  >
    {/* Logo centrado — SVG cursivo estilo Harrods */}
    <div className="flex justify-center pt-16 pb-12" style={{color: "#c9a96e"}}>
      <svg viewBox="0 0 160 75" style={{height: "56px", width: "auto"}} aria-label={brandName}>
        <path fill="currentColor" fillRule="nonzero" d="M146.91 42.874c-2.177 2.064-2.965 3.723-2.965 6.003 0 3.537 3.083 4.3 6.618 5.688 2.624 1.03 4.649 1.826 4.649 4.219 0 4.881-8.481 6.683-10.4 8.68-.881.918-1.324 1.804-1.324 3.156 0 .7.042 2.259 1.92 2.259 2.271 0 6.99-2.789 9.518-4.683 2.788-2.086 4.28-4.567 4.28-7.864 0-2.747-1.639-5.007-3.418-6.113-1.6-.991-3.964-1.465-5.654-2.16-3.134-1.287-2.208-2.922-.851-4.386 4.164-4.483 7.635-3.13 9.51-5.232.795-.895.955-2.319.955-2.747 0-1.492-1.08-2.52-2.257-2.52-1.143 0-6.89 2.197-10.58 5.7zm-12.017 1.534c1.09 0 .801 1.276.801 1.715 0 1.893-3.797 12-6.157 12-.524 0-.817-.313-.817-1.366 0-2.55 3.684-12.349 6.173-12.349zm-24.608 2.771c1.56.198 1.44 1.055 3.146 1.583 1.7.53 2.749.263 3.665.263.918 0 .95.396.95 2.112 0 2.197-.924 7.613-5.03 7.613-3.97 0-4.353-5.02-4.353-7.22 0-2.768.575-4.482 1.622-4.35zm1.652-3.015c0-1.409 1.132-1.915 2.179-1.915 1.224 0 2.98 1.483 2.98 2.805 0 .745-.597 1.664-1.947 1.664-1.183 0-3.212-.971-3.212-2.554zm-90.313 28.83h2.373c2.376 0 2.682-1.154 2.682-3.926l-.014-4.496.11-4.102c0-2.882-3.153-3.823-5.035-4.395-2.283-.698-2.46-1.978-2.46-4.238 0-2.282-.264-4.133-2.224-4.133-1.005 0-3.556.75-3.556 4.133 0 2.509 2.504 3.546 2.504 5.772 0 1.598-2.426 9.164-3.9 11.665-.938 1.6-1.906 3.72-2.643 3.72-.62 0-.781-.685-.781-2.064V64.21c0-2.712-3.598-3.636-5.59-4.327-1.78-.618-1.822-1.738-1.822-4.023 0-3.471-1.218-4.17-2.437-4.17-1.571 0-3.344 1.145-3.344 4.004 0 2.985 2.478 3.496 2.478 6.034 0 1.598-2.42 9.164-3.895 11.666-.938 1.598-1.907 3.72-2.644 3.72-.62 0-.781-.686-.781-2.064l-.014-4.496.11-4.102c0-2.882-3.153-3.823-5.035-4.395-2.283-.698-2.46-1.978-2.46-4.238 0-2.282-.264-4.133-2.224-4.133-1.005 0-3.556.75-3.556 4.133 0 2.509 2.504 3.546 2.504 5.772 0 1.598-1.634 6.672-2.697 9.179-.7 1.666-1.729 3.779-2.374 3.779-.62 0-.781-.686-.781-2.064v-8.627c0-2.712-3.598-3.636-5.59-4.327-1.78-.618-1.822-1.738-1.822-4.023 0-3.471-1.218-4.17-2.437-4.17-1.571 0-3.344 1.145-3.344 4.004 0 2.985 2.478 3.496 2.478 6.034 0 1.5-1.634 6.675-2.697 9.182-.7 1.665-1.729 3.777-2.374 3.777-.62 0-.781-.685-.781-2.063V58.06c0-2.028-1.573-3.182-3.172-3.182-1.573 0-3.172 1.154-3.172 3.182v14.133c0 2.028.961 3.405 2.754 3.405h2.374c2.376 0 2.682-1.154 2.682-3.926l-.014-4.496.11-4.102c0-2.882-3.153-3.823-5.035-4.395-2.283-.698-2.46-1.978-2.46-4.238 0-2.282-.264-4.133-2.224-4.133-1.005 0-3.556.75-3.556 4.133 0 2.509 2.504 3.546 2.504 5.772 0 1.5-1.634 6.675-2.697 9.182-.7 1.665-1.729 3.777-2.374 3.777-.62 0-.782-.685-.782-2.063V58.06c0-2.028-1.572-3.182-3.172-3.182-1.572 0-3.171 1.154-3.171 3.182v14.133c0 2.028.96 3.405 2.754 3.405h2.374c2.376 0 2.682-1.154 2.682-3.926l-.015-4.496c0-4.004.096 2.754 4.134 6.943 4.134 5.935 0 8.594-6.288 8.594-10.181 0-1.844.21-3.11 1.128-3.596.968-.51 2.452-1.219 3.24-1.219 1.259 0 .588 1.676.463 2.175-.25.974-.982 4.007-.982 6.065 0 3.385 1.22 6.696 4.058 6.696 2.814 0 5.176-3.697 5.962-4.965.935-1.516 1.769-1.481 1.931.084.132 1.253.1 1.682.1 1.682 0 2.197.652 3.18 1.815 3.18h1.411c1.145 0 2.406-1.042 2.406-3.726V16.187c0-2.107-.413-2.504-1.852-2.504h-1.16c-1.442 0-2.231.66-2.231 2.504v21.894c0 1.052-.374 1.565-1.16 1.565-1.424 0-1.948.14-2.764.546-3.213 1.58-6.921 3.423-9.384 4.23-2.416.792-3.03.986-3.718-.1-1.51-2.397-3.155-4.923-7.597-4.923-2.974 0-5.28 1.462-6.898 3.65-1.714 2.318-2.087 4.876-2.841 7.148-1.67 5.034-4.408 8.292-4.408 4.365l-.012-4.42.11-4.099c0-2.887-3.16-3.83-5.042-4.404-2.282-.696-2.456-1.976-2.456-4.234 0-2.285-.265-4.137-2.227-4.137-1.004 0-3.554.751-3.554 4.137 0 2.506 2.503 3.543 2.503 5.768 0 1.5-1.637 6.674-2.7 9.182-.701 1.665-1.729 3.777-2.375 3.777-.62 0-.782-.685-.782-2.064v-8.621c0-2.72-3.606-3.642-5.601-4.334-1.777-.617-1.817-1.736-1.817-4.02 0-3.474-1.218-4.174-2.44-4.174-1.571 0-3.343 1.147-3.343 4.007 0 2.985 2.478 3.495 2.478 6.033 0 1.6-2.424 9.165-3.898 11.665-.937 1.6-1.908 3.72-2.643 3.72-.62 0-.782-.685-.782-2.064l-.015-4.496.111-4.102c0-2.887-3.157-3.83-5.042-4.404-2.282-.696-2.456-1.976-2.456-4.234 0-2.285-.265-4.137-2.227-4.137-1.004 0-3.554.751-3.554 4.137 0 2.506 2.503 3.543 2.503 5.768 0 1.5-1.637 6.674-2.7 9.182-.701 1.665-1.729 3.777-2.375 3.777-.62 0-.782-.685-.782-2.064V58.06c0-2.028-1.572-3.182-3.172-3.182-1.572 0-3.172 1.154-3.172 3.182v14.133c0 2.028.961 3.405 2.755 3.405h2.373c2.376 0 2.682-1.154 2.682-3.926l-.015-4.496c0 0 .096 2.538-6.304.628c-1.309.115-1.572-.182-1.572-2.506V6.956C26.846 2.969 24.87 3 23.868 3H22.05c-.963 0-3.064.968-3.064 3.955v32.707c0 2.177-.172 2.492-2.097 2.77-1.832.263-11.69 1.448-14.996 1.845-1.23.146-1.707.271-1.866.83-.05.175-.018.833-.005 1 .049.648.762 1.018 1.59.924 1.708-.198 14.035-1.7 14.035-1.7 2.543-.327 3.207-.249 3.207 1.764v22.503c0 2.02.976 3.394 2.77 3.394z"/>
      </svg>
    </div>

    {/* 4 colunas de links — estilo Harrods */}
    <div className="container mx-auto px-6 lg:px-10 pb-14">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Col 1 — THE STORE */}
        <div>
          <h2 className="mb-6 text-[11px] font-semibold tracking-[0.2em] uppercase" style={{color: "#fff"}}>The Store</h2>
          <ul className="space-y-3 text-sm" style={{color: "rgba(255,255,255,0.65)"}}>
            {[
              ["Plan Your Visit", "/home"],
              ["Store Guide", "/home"],
              ["Restaurants", "/home"],
              ["News & Events", "/home"],
            ].map(([label, href]) => (
              <li key={label}><a href={href} className="hover:text-white transition-colors">{label}</a></li>
            ))}
          </ul>
        </div>
        {/* Col 2 — SHOPPING ONLINE */}
        <div>
          <h2 className="mb-6 text-[11px] font-semibold tracking-[0.2em] uppercase" style={{color: "#fff"}}>Shopping Online</h2>
          <ul className="space-y-3 text-sm" style={{color: "rgba(255,255,255,0.65)"}}>
            {[
              ["Delivery", "/policies/shipping"],
              ["Returns", "/policies/returns"],
              ["Track Your Order", "/tracking"],
              ["Return Your Order", "/policies/returns"],
              ["Hampers", "/home"],
              ["Harrods App", "/home"],
            ].map(([label, href]) => (
              <li key={label}><Link to={href} className="hover:text-white transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
        {/* Col 3 — CUSTOMER SERVICE */}
        <div>
          <h2 className="mb-6 text-[11px] font-semibold tracking-[0.2em] uppercase" style={{color: "#fff"}}>Customer Service</h2>
          <ul className="space-y-3 text-sm" style={{color: "rgba(255,255,255,0.65)"}}>
            {[
              ["Harrods Rewards", "/home"],
              ["Partnership Offers", "/home"],
              ["FAQs", "/support"],
              ["Contact Us", "/contact"],
              ["Recalls", "/home"],
              ["Cookie Policy", "#"],
            ].map(([label, href]) => (
              <li key={label}><Link to={href} className="hover:text-white transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
        {/* Col 4 — ABOUT US */}
        <div>
          <h2 className="mb-6 text-[11px] font-semibold tracking-[0.2em] uppercase" style={{color: "#fff"}}>About Us</h2>
          <ul className="space-y-3 text-sm" style={{color: "rgba(255,255,255,0.65)"}}>
            {[
              ["Harrods Group", "/home"],
              ["Corporate Responsibility", "/home"],
              ["Careers", "/home"],
              ["Press", "/home"],
              ["Governance", "/home"],
            ].map(([label, href]) => (
              <li key={label}><a href={href} className="hover:text-white transition-colors">{label}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    {/* Divider */}
    <div style={{borderTop: "1px solid rgba(255,255,255,0.15)"}} />

    {/* Payment badges (ESQUERDA) + Follow us (DIREITA) */}
    <div className="container mx-auto px-6 lg:px-10 py-6 flex flex-col lg:flex-row items-center justify-between gap-6">
      {/* Payment badges — brand colors on white bg */}
      <ul className="flex flex-wrap items-center gap-1.5">
        {/* Visa */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 34 24" width="34" height="24"><rect width="33" height="23" x=".5" y=".5" fill="#fff" rx="3.5"/><rect width="33" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><path fill="#172b85" fillRule="evenodd" d="M10.75 15.858H8.69L7.146 9.792c-.074-.279-.23-.525-.458-.642A6.6 6.6 0 0 0 4.8 8.508v-.233h3.318c.458 0 .801.35.859.758l.8 4.376 2.06-5.134h2.002zm4.234 0h-1.945l1.602-7.583h1.945zm4.118-5.482c.058-.409.401-.642.802-.642a3.54 3.54 0 0 1 1.888.35l.343-1.633a4.8 4.8 0 0 0-1.773-.351c-1.888 0-3.262 1.05-3.262 2.508 0 1.11.973 1.692 1.66 2.042.743.35 1.03.584.972.934 0 .524-.572.758-1.144.758a4.8 4.8 0 0 1-2.002-.467l-.344 1.633c.687.292 1.43.409 2.117.409 2.117.058 3.433-.992 3.433-2.567 0-1.983-2.69-2.1-2.69-2.974m9.498 5.482-1.545-7.583h-1.659a.86.86 0 0 0-.801.583l-2.86 7h2.002l.4-1.108h2.46l.23 1.108zm-2.918-5.54.572 2.857h-1.602z" clipRule="evenodd"/></svg>
        </li>
        {/* Mastercard */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 34 24" width="34" height="24"><rect width="33" height="23" x=".5" y=".5" fill="#fff" rx="3.5"/><rect width="33" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><path fill="#ed0006" fillRule="evenodd" d="M17.179 16.83a6.8 6.8 0 0 1-4.398 1.6c-3.745 0-6.781-3-6.781-6.7s3.036-6.7 6.78-6.7c1.679 0 3.215.602 4.399 1.6a6.8 6.8 0 0 1 4.398-1.6c3.745 0 6.781 3 6.781 6.7s-3.036 6.7-6.78 6.7a6.8 6.8 0 0 1-4.399-1.6" clipRule="evenodd"/><path fill="#f9a000" fillRule="evenodd" d="M17.18 16.83a6.65 6.65 0 0 0 2.382-5.1c0-2.042-.925-3.87-2.383-5.1a6.8 6.8 0 0 1 4.399-1.6c3.744 0 6.78 3 6.78 6.7s-3.036 6.7-6.78 6.7a6.8 6.8 0 0 1-4.399-1.6" clipRule="evenodd"/><path fill="#ff5e00" fillRule="evenodd" d="M17.179 16.83a6.65 6.65 0 0 0 2.382-5.1c0-2.042-.924-3.87-2.382-5.1a6.65 6.65 0 0 0-2.383 5.1c0 2.042.925 3.87 2.383 5.1" clipRule="evenodd"/></svg>
        </li>
        {/* Amex */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 34 24" width="34" height="24"><rect width="33" height="23" x=".5" y=".5" fill="#1f72cd" rx="3.5"/><rect width="33" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><path fill="#fff" fillRule="evenodd" d="m6.095 8.5-3.18 7.247h3.807l.472-1.156h1.08l.472 1.156h4.192v-.882l.373.882h2.168l.374-.9v.9h8.718l1.06-1.126.992 1.126 4.478.01-3.191-3.613L31.1 8.5h-4.407L25.66 9.605 24.699 8.5h-9.483l-.815 1.87-.833-1.87h-3.8v.852L9.345 8.5zm.737 1.029h1.856l2.11 4.914V9.53h2.034l1.63 3.523 1.502-3.523h2.023v5.2h-1.231l-.01-4.075-1.795 4.075H13.85l-1.805-4.075v4.075H9.512l-.48-1.166H6.437l-.479 1.165H4.601zm17.288 0h-5.007v5.197h4.93l1.588-1.722 1.53 1.722h1.601l-2.326-2.583 2.326-2.614h-1.53l-1.581 1.703zm-16.385.88-.855 2.077H8.59zm12.615 1.146v-.95h3.123l1.363 1.518-1.423 1.526H20.35v-1.036h2.73v-1.058z" clipRule="evenodd"/></svg>
        </li>
        {/* UnionPay */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 24" width="38" height="24"><rect width="37" height="23" x=".5" y=".5" fill="#fff" rx="3.5"/><rect width="37" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><rect width="10" height="16" x="4" y="4" rx="2" fill="#e2231a"/><rect width="10" height="16" x="14" y="4" rx="2" fill="#00447c"/><rect width="10" height="16" x="24" y="4" rx="2" fill="#007b40"/><text x="9" y="15" fontSize="8" fill="#fff" textAnchor="middle" fontFamily="sans-serif" fontWeight="bold">UP</text></svg>
        </li>
        {/* PayPal */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 34 24" width="34" height="24"><rect width="33" height="23" x=".5" y=".5" fill="#fff" rx="3.5"/><rect width="33" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><path fill="#28356a" fillRule="evenodd" d="m14.615 18.448.22-1.449-.492-.012h-2.347l1.631-10.693a.14.14 0 0 1 .046-.084.13.13 0 0 1 .087-.033h3.959c1.314 0 2.221.282 2.695.84.222.262.363.536.432.837.071.315.073.693.003 1.153l-.006.034v.295l.223.13q.28.153.449.354.286.338.365.845c.053.347.036.76-.052 1.227-.102.537-.265 1.006-.486 1.389a2.8 2.8 0 0 1-.77.872c-.294.216-.643.38-1.038.484a5 5 0 0 1-1.297.155h-.308a.92.92 0 0 0-.602.229.97.97 0 0 0-.314.579l-.024.13-.39 2.555-.017.093c-.005.03-.013.045-.025.055a.06.06 0 0 1-.04.015z" clipRule="evenodd"/><path fill="#298fc2" fillRule="evenodd" d="M21.276 9.075a7 7 0 0 1-.04.24c-.523 2.77-2.31 3.727-4.59 3.727h-1.162a.57.57 0 0 0-.557.494l-.764 5.003a.304.304 0 0 0 .294.355h2.06a.5.5 0 0 0 .49-.431l.02-.108.387-2.545.025-.14a.5.5 0 0 1 .49-.432h.308c1.996 0 3.559-.838 4.015-3.261.191-1.013.092-1.858-.412-2.453a2 2 0 0 0-.564-.45" clipRule="evenodd"/><path fill="#22284f" fillRule="evenodd" d="M20.73 8.85a4 4 0 0 0-.509-.117 6 6 0 0 0-1.023-.077h-3.103a.5.5 0 0 0-.214.05.51.51 0 0 0-.276.383l-.66 4.321-.019.126a.57.57 0 0 1 .558-.494h1.161c2.282 0 4.068-.957 4.59-3.727q.024-.123.04-.24a2.7 2.7 0 0 0-.546-.225" clipRule="evenodd"/><path fill="#28356a" fillRule="evenodd" d="M15.606 9.089a.51.51 0 0 1 .275-.382.5.5 0 0 1 .214-.05h3.103q.552-.001 1.024.077a5 5 0 0 1 .508.116l.117.038q.23.079.43.187c.154-1.024-.002-1.721-.538-2.353-.59-.695-1.656-.992-3.02-.992H13.76a.57.57 0 0 0-.559.494l-1.649 10.804a.348.348 0 0 0 .336.406h2.444z" clipRule="evenodd"/></svg>
        </li>
        {/* Apple Pay */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 34 24" width="34" height="24"><rect width="33" height="23" x=".5" y=".5" fill="#fff" rx="3.5"/><rect width="33" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><path fill="#231f20" fillRule="evenodd" d="M9.458 8.29c.3-.36.45-.822.416-1.29-.46.045-.886.265-1.188.615-.303.34-.457.787-.427 1.241.466.008.91-.2 1.2-.566m.413.651c-.404-.024-.771.121-1.068.238-.19.075-.351.138-.474.138-.135 0-.3-.065-.486-.139-.249-.099-.535-.213-.84-.207a1.95 1.95 0 0 0-1.663 1.01c-.713 1.226-.188 3.047.505 4.047.336.494.742 1.038 1.276 1.019.252-.01.423-.083.597-.158.195-.083.395-.169.72-.169.314 0 .514.086.706.168.183.078.359.154.62.149.534-.01.9-.495 1.237-.99.239-.35.425-.734.554-1.138a1.8 1.8 0 0 1-1.079-1.632 1.83 1.83 0 0 1 .871-1.534 1.9 1.9 0 0 0-1.474-.792zm9.051 1.06c0-1.45-1.003-2.439-2.444-2.439h-2.783v7.423h1.152v-2.539h1.595c1.457 0 2.48-.997 2.48-2.446m-4.075 1.482h1.322c1.004 0 1.584-.54 1.584-1.477 0-.936-.57-1.47-1.57-1.47h-1.336zm6.422.381c-1.336.087-2.062.632-2.062 1.584 0 .955.746 1.593 1.81 1.593a1.9 1.9 0 0 0 1.705-.946h.026v.89h1.065v-3.694c0-1.071-.861-1.76-2.177-1.76-1.226 0-2.13.7-2.162 1.662h1.04c.086-.457.508-.755 1.09-.755.704 0 1.1.336 1.1.93v.41zm1.438 1.105v-.418l-1.28.083c-.721.046-1.097.315-1.097.792s.396.746 1.003.746c.782-.01 1.374-.509 1.374-1.203m2.084 3.11v.891q.223.03.447.03c1.125 0 1.651-.425 2.114-1.728l2.023-5.674h-1.173l-1.358 4.384h-.026L25.46 9.598h-1.203L26.207 15l-.104.329c-.18.556-.463.771-.971.771q-.172 0-.34-.02" clipRule="evenodd"/></svg>
        </li>
        {/* Discover */}
        <li className="inline-flex h-6 w-[38px] overflow-hidden rounded-sm bg-white items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 24" width="38" height="24"><rect width="37" height="23" x=".5" y=".5" fill="#fff" rx="3.5"/><rect width="37" height="23" x=".5" y=".5" stroke="#f5f5f5" rx="3.5"/><circle cx="24" cy="12" r="7" fill="#f76f20"/><text x="7" y="15" fontSize="6" fill="#231f20" fontFamily="sans-serif" fontWeight="bold">DISC</text></svg>
        </li>
      </ul>

      {/* Follow us + social icons — DIREITA */}
      <div className="flex items-center gap-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{color: "#fff"}}>Follow Us</span>
        {/* Facebook */}
        <a href="#" aria-label="Facebook" className="transition-opacity hover:opacity-70">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20" width="18" height="18"><path fill="#fff" d="M16.292 12.133a.417.417 0 0 1-.417.367h-1.708a.417.417 0 0 0-.417.417v6.666c0 .23.187.417.417.417h5c.46 0 .833-.373.833-.833V.833A.833.833 0 0 0 19.167 0H.833A.833.833 0 0 0 0 .833v18.334c0 .46.373.833.833.833H10c.23 0 .417-.186.417-.417v-6.666A.417.417 0 0 0 10 12.5H8.333a.417.417 0 0 1-.416-.417v-2.5c0-.23.186-.416.416-.416H10c.23 0 .417-.187.417-.417V7.658a4.74 4.74 0 0 1 4.741-4.741h1.092c.23 0 .417.186.417.416v2.5c0 .23-.187.417-.417.417h-1.092c-.777 0-1.408.63-1.408 1.408V8.75c0 .23.187.417.417.417h2.025a.417.417 0 0 1 .416.466z"/></svg>
        </a>
        {/* Instagram */}
        <a href="#" aria-label="Instagram" className="transition-opacity hover:opacity-70">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20" width="18" height="18"><path fill="#fff" fillRule="evenodd" d="M14.583 0H5.417A5.425 5.425 0 0 0 0 5.417v9.166A5.425 5.425 0 0 0 5.417 20h9.166A5.425 5.425 0 0 0 20 14.583V5.417A5.425 5.425 0 0 0 14.583 0M10 14.583a4.583 4.583 0 1 1 0-9.166 4.583 4.583 0 0 1 0 9.166m4.167-10.416a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 0 0-2.5 0" clipRule="evenodd"/></svg>
        </a>
        {/* TikTok */}
        <a href="#" aria-label="TikTok" className="transition-opacity hover:opacity-70">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20" width="18" height="18"><path fill="#fff" d="M15.89 4.009A4.8 4.8 0 0 1 13.87.872 5 5 0 0 1 13.793 0H10.48l-.005 13.78c-.056 1.543-1.28 2.782-2.779 2.782-.466 0-.905-.121-1.291-.332a2.91 2.91 0 0 1-1.493-2.559c0-1.593 1.25-2.89 2.784-2.89.287 0 .562.049.822.133v-3.51a6 6 0 0 0-.822-.062c-3.361 0-6.096 2.84-6.096 6.33a6.4 6.4 0 0 0 2.603 5.181A5.9 5.9 0 0 0 7.696 20c3.362 0 6.096-2.839 6.096-6.329V6.684A7.7 7.7 0 0 0 18.4 8.222V4.784a4.46 4.46 0 0 1-2.51-.775"/></svg>
        </a>
        {/* Xiaohongshu / Red */}
        <a href="#" aria-label="Xiaohongshu" className="transition-opacity hover:opacity-70">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="18" height="18" fill="none"><rect width="20" height="20" rx="4" fill="#fff" fillOpacity=".15"/><text x="2" y="14" fontSize="10" fill="#fff" fontFamily="sans-serif" fontWeight="bold">小红</text></svg>
        </a>
        {/* WeChat */}
        <a href="#" aria-label="WeChat" className="transition-opacity hover:opacity-70">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="18" height="18" fill="none"><path fill="#fff" d="M7.5 2C4.186 2 1.5 4.239 1.5 7c0 1.52.76 2.879 1.96 3.82L2.5 13l2.47-1.235A7 7 0 0 0 7.5 12c.173 0 .345-.006.516-.018C7.838 11.68 7.75 11.348 7.75 11c0-2.485 2.238-4.5 5-4.5.168 0 .334.008.498.023C12.634 4.014 10.265 2 7.5 2m-2 3.5a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5m4 0a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5m3 2.5c-2.485 0-4.5 1.79-4.5 4s2.015 4 4.5 4c.627 0 1.222-.123 1.76-.343L16 17l-.882-1.763C16.313 14.397 17 13.26 17 12c0-2.21-2.015-4-4.5-4m-1.5 2.25a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5m3 0a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5"/></svg>
        </a>
      </div>
    </div>

    {/* Copyright row */}
    <div style={{borderTop: "1px solid rgba(255,255,255,0.15)"}}>
      <div className="container mx-auto px-6 lg:px-10 py-5 flex flex-col lg:flex-row items-center justify-between gap-3">
        <nav className="flex flex-wrap gap-x-6 gap-y-1 text-[11px]" style={{color: "rgba(255,255,255,0.45)"}}>
          <a href="/policies/accessibility" className="hover:text-white transition-colors">Accessibility</a>
          <a href="/policies/terms" className="hover:text-white transition-colors">Terms & Conditions</a>
          <a href="/policies/privacy" className="hover:text-white transition-colors">Security & Privacy Policy</a>
        </nav>
        <p className="text-[11px]" style={{color: "rgba(255,255,255,0.45)"}}>© 2026 Harrods Limited. All Rights Reserved</p>
      </div>
    </div>
  </footer>
  );
};
