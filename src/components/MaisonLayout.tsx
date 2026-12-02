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
        {/* Left — mobile: hamburger | desktop: Brazil flag + country */}
        <div className="flex items-center gap-1 min-w-[80px] lg:min-w-[140px]">
          {/* Mobile hamburger */}
          <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          {/* Desktop country selector — bandeira BR */}
          <button className="hidden lg:flex items-center gap-1.5 text-[13px] hover:opacity-60 transition-opacity">
            <img src="https://flagcdn.com/w20/br.png" alt="Brazil" className="w-5 h-auto rounded-sm" />
            <span>Brazil</span>
            <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
          </button>
        </div>

        {/* Centre — logo always centred */}
        <Link to={white || staticNav ? "/" : "/home"} className="absolute left-1/2 -translate-x-1/2 flex items-center">
          <img src={logoSrc ?? harrodsHeaderLogo} alt={brandName} className={logoSrc ? "h-7 w-auto max-w-[180px] object-contain" : "h-9 lg:h-12 w-auto object-contain"} />
        </Link>

        {/* Right — sign-in (desktop) + search + heart + cart */}
        <div className="flex items-center gap-3 min-w-[80px] lg:min-w-[200px] justify-end">
          {/* Desktop sign-in */}
          <div className="hidden lg:flex items-center gap-0 text-[13px]">
            <button className="hover:opacity-60 transition-opacity">Sign In</button>
            <span className="opacity-40 mx-1.5">/</span>
            <button className="hover:opacity-60 transition-opacity">Register</button>
          </div>
          {/* Search icon */}
          <button aria-label="Search" className="p-1 hover:opacity-60 transition-opacity">
            <Search className="w-[18px] h-[18px]" />
          </button>
          {/* Wishlist */}
          <button aria-label="Wishlist" className="p-1 hover:opacity-60 transition-opacity">
            <Heart className="w-[18px] h-[18px]" />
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
    {/* Logo no footer */}
    <div className="flex justify-center pt-16 pb-12">
      <img src={logoSrc ?? harrodsFooterLogo} alt={brandName} className="h-14 w-auto object-contain" style={{ filter: "brightness(0) invert(1)" }} />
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
      {/* Payment badges */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { name: "Visa", bg: "#1a1f71", text: "#fff", label: "VISA", style: "italic" },
          { name: "Mastercard", bg: "linear-gradient(90deg,#eb001b 50%,#f79e1b 50%)", text: "#fff", label: "MC", style: "normal" },
          { name: "Amex", bg: "#006fcf", text: "#fff", label: "AMEX", style: "normal" },
          { name: "PayPal", bg: "#003087", text: "#fff", label: "PayPal", style: "normal" },
          { name: "Apple Pay", bg: "#000", text: "#fff", label: " Pay", style: "normal" },
          { name: "Google Pay", bg: "#fff", text: "#5f6368", label: "G Pay", style: "normal" },
        ].map(card => (
          <div
            key={card.name}
            className="h-7 min-w-[46px] px-2 rounded flex items-center justify-center text-[10px] font-bold tracking-wide select-none border border-white/10"
            style={{ background: card.bg, color: card.text, fontStyle: card.style }}
            title={card.name}
          >
            {card.label}
          </div>
        ))}
      </div>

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
