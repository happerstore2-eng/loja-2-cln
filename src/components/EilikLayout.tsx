import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Menu, RotateCcw, ShieldCheck, Truck, X, Award } from 'lucide-react';
import { TopBar } from '@/components/MaisonLayout';
import logoWhite from '@/assets/logo-white.png';
import { useLocalShippingLabel } from '@/components/LocalShippingLabel';

const HELP_LINKS: [string, string][] = [['Track Your Order', '/tracking'], ['My Orders', '/account'], ['Contact Us', '/contact'], ['Refund Request', '/refund-request']];
const LEGAL_LINKS: [string, string][] = [['Shipping Policy', '/policies/shipping'], ['Returns & Exchanges', '/policies/returns'], ['Privacy Policy', '/policies/privacy'], ['Terms of Service', '/policies/terms']];
const PAYMENTS = ['VISA', 'Mastercard', 'AMEX', 'Apple Pay', 'G Pay'];

/** Eilik-only header: announcement bar, centred logo and help menu — no bag navigation or cart. */
export function EilikHeader({ message }: { message: string }) {
  const [open, setOpen] = useState(false);
  return <header className="relative z-40 border-b border-background/10 bg-foreground text-background">
    <TopBar message={message} />
    <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
      <button type="button" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="hover:opacity-70">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      <img src={logoWhite} alt="Panthari" className="absolute left-1/2 h-10 w-auto -translate-x-1/2 object-contain" />
      <span className="w-5" aria-hidden="true" />
    </div>
    {open && <nav className="space-y-4 border-t border-background/10 px-6 py-6">
      {HELP_LINKS.map(([l, to]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="block text-sm uppercase tracking-[0.16em] hover:opacity-60">{l}</Link>)}
    </nav>}
  </header>;
}

/** Product-neutral footer for the Eilik offer (bag guarantees and merchandising do not apply). */
export function EilikFooter({ tagline = 'Little companions, big personality. Gifts that bring a smile to every desk.', guarantee = { title: '180-Day Warranty', text: 'Covers hardware defects.' }, returns = { title: '14-Day Returns', text: 'Simple returns and exchanges.' } }: { tagline?: string; guarantee?: { title: string; text: string }; returns?: { title: string; text: string } } = {}) {
  const shipping = useLocalShippingLabel();
  const trust = [
    { Icon: Truck, title: shipping, text: 'Dispatched within 2 business days.' },
    { Icon: RotateCcw, ...returns },
    { Icon: ShieldCheck, ...guarantee },
    { Icon: Lock, title: 'Secure SSL Checkout', text: '256-bit encryption.' },
  ];
  return <footer id="footer" className="bg-foreground text-background">
    <div className="border-b border-background/10">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-8 md:grid-cols-4">
        {trust.map(({ Icon, title, text }) => <div key={title} className="flex items-start gap-3"><Icon className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="text-xs font-semibold uppercase tracking-wider">{title}</p><p className="mt-1 text-[11px] leading-relaxed opacity-60">{text}</p></div></div>)}
      </div>
    </div>
    <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-10 md:grid-cols-4">
      <div className="col-span-2">
        <img src={logoWhite} alt="Panthari" className="h-11 w-auto object-contain" />
        <p className="mt-5 max-w-xs text-xs leading-relaxed opacity-60">{tagline}</p>
        <p className="mt-6 text-[10px] uppercase tracking-[0.3em] opacity-60">Customer Support</p>
        <a href="mailto:support@pantharisports.com" className="mt-2 block text-sm hover:opacity-70">support@pantharisports.com</a>
        <p className="mt-1 text-xs opacity-60">Monday–Friday · 9:00 AM–5:00 PM</p>
      </div>
      {[['Client Care', HELP_LINKS], ['Legal', LEGAL_LINKS]].map(([title, links]) => <div key={title as string}>
        <h4 className="mb-4 text-[10px] uppercase tracking-[0.3em]">{title as string}</h4>
        <ul className="space-y-2.5 text-xs opacity-60">{(links as [string, string][]).map(([l, to]) => <li key={to}><Link to={to} className="hover:opacity-70">{l}</Link></li>)}</ul>
      </div>)}
    </div>
    <div className="border-t border-background/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 md:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-1.5"><span className="mr-1 text-[10px] uppercase tracking-[0.25em] opacity-50">We accept</span>{PAYMENTS.map((p) => <span key={p} className="rounded-md bg-background px-2 py-1 text-[10px] font-bold text-foreground">{p}</span>)}</div>
        <div className="flex gap-2 text-[10px] uppercase tracking-[0.2em] opacity-70">
          <span className="flex items-center gap-1.5 rounded-full border border-background/20 px-3 py-1.5"><Lock className="h-3 w-3" />SSL Secured</span>
          <span className="flex items-center gap-1.5 rounded-full border border-background/20 px-3 py-1.5"><Award className="h-3 w-3" />Verified Store</span>
        </div>
      </div>
    </div>
    <div className="border-t border-background/10 px-6 py-5 text-center text-[10px] uppercase tracking-[0.2em] opacity-50">© {new Date().getFullYear()} Panthari. All rights reserved.</div>
  </footer>;
}
