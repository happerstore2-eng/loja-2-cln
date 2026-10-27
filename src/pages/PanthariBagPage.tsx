import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { ShoppingBag, ShieldCheck, Truck, Lock, Check, Star, X } from "lucide-react";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LuxuryCartDrawer } from "@/components/LuxuryCartDrawer";
import panthariBagAsset from "@/assets/panthari-bag.png.asset.json";

const TRUST = [
  { icon: Truck, label: "Complimentary Shipping" },
  { icon: ShieldCheck, label: "Secure Checkout" },
  { icon: Lock, label: "30-Day Returns" },
];

const HIGHLIGHTS = [
  "Quilted premium leather exterior",
  "Gold-tone chain-link handles",
  "Drawstring closure with signature hardware",
  "Spacious interior with pocket organizer",
  "Lightweight design for day-to-evening wear",
];

const POLICIES: Record<string, { title: string; body: string[] }> = {
  shipping: {
    title: "Shipping Policy",
    body: [
      "Orders are processed within 1–2 business days. Once dispatched, you receive a tracking number by email so you can follow your parcel at every step.",
      "Estimated delivery time is 7–12 business days depending on your destination. Shipping is complimentary on every order, with no minimum spend.",
      "All parcels are shipped with tracked, insured delivery. If a package is delayed beyond the estimated window, contact us and we will investigate immediately.",
      "Any import duties or taxes, where applicable, are covered by us — you will never be asked to pay extra on delivery.",
    ],
  },
  returns: {
    title: "Returns & Refunds",
    body: [
      "You may return your order within 30 days of delivery. Items must be unused, in their original condition and packaging.",
      "To start a return, email contact@storepanthari.com with your order number. We will reply with return instructions within 24 hours.",
      "Once the return is received and inspected, your refund is issued to the original payment method within 5–10 business days.",
      "If your item arrives damaged or incorrect, send us a photo and we will arrange a free replacement or a full refund — whichever you prefer.",
    ],
  },
  faq: {
    title: "Frequently Asked Questions",
    body: [
      "How long does delivery take? Typically 7–12 business days after dispatch, with tracking provided.",
      "Is checkout secure? Yes. All payments are processed over an encrypted SSL connection and we never store card details.",
      "Can I change or cancel my order? Yes, if it has not shipped yet. Email us as soon as possible and we will do our best to help.",
      "What if the bag isn't right for me? Return it within 30 days for a full refund.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "We collect only the information required to process and deliver your order: name, shipping address, email address, and payment confirmation details.",
      "Payment information is handled by our payment processor over an encrypted connection. We do not store full card numbers.",
      "We never sell your personal data. Information is shared only with the service providers required to fulfil your order, such as payment and shipping partners.",
      "You may request access to, correction of, or deletion of your personal data at any time by writing to contact@storepanthari.com.",
    ],
  },
  terms: {
    title: "Terms of Service",
    body: [
      "By placing an order you confirm that the details you provide are accurate and that you are authorised to use the chosen payment method.",
      "Prices are listed in the currency shown at checkout and may change without notice. Promotional pricing applies only while stock lasts.",
      "Product images are representative. Slight variations in colour or finish may occur due to screen calibration and the handcrafted nature of the materials.",
      "These terms are governed by the laws applicable at our place of business. Questions can be sent to contact@storepanthari.com.",
    ],
  },
  payment: {
    title: "Payment & Security",
    body: [
      "Checkout runs over a fully encrypted SSL connection. Your payment details are transmitted directly to the payment processor.",
      "We accept major credit and debit cards and the express wallets offered at checkout.",
      "Your card is charged only once your order is confirmed. You will receive an email receipt immediately after purchase.",
    ],
  },
  cookies: {
    title: "Cookie Policy",
    body: [
      "We use essential cookies to keep your cart contents and to make checkout work correctly.",
      "We also use analytics and advertising cookies to understand how the page is used and to measure campaign performance.",
      "You can disable cookies in your browser settings, though some features such as the shopping cart may stop working correctly.",
    ],
  },
  contact: {
    title: "Contact Us",
    body: [
      "Email: contact@storepanthari.com",
      "Support hours: Monday to Friday, 9am–6pm.",
      "We reply to every message within 24 hours, including questions about orders, shipping, returns and product care.",
    ],
  },
};

const PanthariBagPage = () => {
  const addItem = useLuxuryCart((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const [openPolicy, setOpenPolicy] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Panthari Bag — Luxury Quilted Tote";
  }, []);

  const handleAdd = () => {
    addItem({
      key: "panthari-bag",
      name: "Panthari Bag",
      image: panthariBagAsset.url,
      price: 249,
      compare: 4900,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900" data-no-translate>
      {/* Minimal header — no logo, no external navigation */}
      <header className="border-b border-neutral-100 bg-white sticky top-0 z-40">
        <div className="container mx-auto px-5 py-4 flex items-center justify-center">
          <span className="text-sm tracking-[0.35em] uppercase font-medium">
            Panthari
          </span>
        </div>
      </header>

      <main>
        {/* Product hero */}
        <section className="container mx-auto px-5 py-10 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
            {/* Image */}
            <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src={panthariBagAsset.url}
                alt="Panthari Bag — black quilted leather tote with gold chain handles"
                className="w-full h-full object-contain p-6 md:p-10"
              />
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">
                Limited Edition
              </p>
              <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl tracking-tight mb-4">
                Panthari Bag
              </h1>

              <div className="flex items-center gap-1.5 mb-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-neutral-900 text-neutral-900"
                  />
                ))}
                <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 ml-2">
                  4.9 — 127 Verified Reviews
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl md:text-4xl font-semibold tracking-tight">
                  $249
                </span>
                <span className="text-lg text-neutral-400 line-through">
                  $4,900
                </span>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed mb-6">
                A refined everyday tote crafted from quilted leather with polished
                gold-tone chain handles. Designed to move effortlessly from day to
                evening, the Panthari Bag offers a structured silhouette, soft
                drawstring closure, and a surprisingly spacious interior.
              </p>

              <ul className="space-y-2 mb-8">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-neutral-600">
                    <Check className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" strokeWidth={2} />
                    {item}
                  </li>
                ))}
              </ul>

              <ProductPurchaseButton showBenefits
                onClick={handleAdd}
                className={`w-full md:w-auto inline-flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] px-8 py-4 transition ${
                  added
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-900 text-white hover:bg-neutral-700"
                }`}
              >
                {added ? (
                  "Added to Cart"
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </>
                )}
              </ProductPurchaseButton>

              <div className="flex flex-wrap items-center gap-4 mt-6 text-[10px] uppercase tracking-[0.15em] text-neutral-500">
                {TRUST.map((t) => (
                  <div key={t.label} className="flex items-center gap-1.5">
                    <t.icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {t.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Full description */}
        <section className="bg-neutral-50">
          <div className="container mx-auto px-5 py-14 md:py-20">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">
                Craft & Detail
              </p>
              <h2 className="font-serif text-2xl md:text-3xl tracking-tight mb-4">
                Designed to stand out.
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Every panel is precision-quilted, every seam reinforced, and every
                hardware piece finished in warm gold. The result is a bag that
                feels as considered as it looks.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <h3 className="font-medium text-sm mb-2">Premium Materials</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Soft, durable leather with a subtle grain and quilted padding for
                  structure and touch.
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-sm mb-2">Signature Hardware</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Gold-tone chain-link handles and drawstring eyelets add a refined
                  finishing touch.
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-sm mb-2">Day-to-Night Size</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Roomy enough for daily essentials, compact enough for an evening
                  out.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="container mx-auto px-5 py-16 md:py-24 text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">
            Limited Stock
          </p>
          <h2 className="font-serif text-2xl md:text-4xl tracking-tight mb-6">
            Panthari Bag
          </h2>
          <ProductPurchaseButton
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 bg-neutral-900 text-white text-[11px] uppercase tracking-[0.2em] px-10 py-4 hover:bg-neutral-700 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </ProductPurchaseButton>
        </section>
      </main>

      {/* Full footer — self-contained, no links to the main store */}
      <footer className="border-t border-neutral-200 bg-neutral-50">
        <div className="container mx-auto px-5 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            <div className="col-span-2 md:col-span-1">
              <p className="text-sm tracking-[0.35em] uppercase font-medium mb-3">Panthari</p>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Quilted leather handbags, made to last. Shipped locally with
                tracked delivery and a 30-day return window.
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-900 font-semibold mb-3">
                Shop
              </p>
              <ul className="space-y-2 text-xs text-neutral-500">
                <li><button onClick={handleAdd} className="hover:text-neutral-900 transition">Panthari Bag</button></li>
                <li><button onClick={() => setOpenPolicy("shipping")} className="hover:text-neutral-900 transition">Shipping</button></li>
                <li><button onClick={() => setOpenPolicy("returns")} className="hover:text-neutral-900 transition">Returns & Refunds</button></li>
                <li><button onClick={() => setOpenPolicy("faq")} className="hover:text-neutral-900 transition">FAQ</button></li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-900 font-semibold mb-3">
                Legal
              </p>
              <ul className="space-y-2 text-xs text-neutral-500">
                <li><button onClick={() => setOpenPolicy("privacy")} className="hover:text-neutral-900 transition">Privacy Policy</button></li>
                <li><button onClick={() => setOpenPolicy("terms")} className="hover:text-neutral-900 transition">Terms of Service</button></li>
                <li><button onClick={() => setOpenPolicy("payment")} className="hover:text-neutral-900 transition">Payment & Security</button></li>
                <li><button onClick={() => setOpenPolicy("cookies")} className="hover:text-neutral-900 transition">Cookie Policy</button></li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-900 font-semibold mb-3">
                Support
              </p>
              <ul className="space-y-2 text-xs text-neutral-500">
                <li>
                  <a href="mailto:contact@storepanthari.com" className="hover:text-neutral-900 transition">
                    contact@storepanthari.com
                  </a>
                </li>
                <li>Mon–Fri, 9am–6pm</li>
                <li>Response within 24h</li>
                <li><button onClick={() => setOpenPolicy("contact")} className="hover:text-neutral-900 transition">Contact Us</button></li>
              </ul>
            </div>
          </div>

          <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-3">
            <span className="text-[10px] text-neutral-400 uppercase tracking-[0.15em]">
              © {new Date().getFullYear()} Panthari. All rights reserved.
            </span>
            <span className="text-[10px] text-neutral-400 uppercase tracking-[0.15em]">
              Secure Payment · SSL Encrypted
            </span>
          </div>
        </div>
      </footer>

      {/* Policy modal */}
      {openPolicy && (
        <div
          className="fixed inset-0 z-[80] bg-black/50 flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setOpenPolicy(null)}
        >
          <div
            className="bg-white w-full md:max-w-2xl max-h-[85vh] overflow-y-auto p-6 md:p-8 rounded-t-2xl md:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <h3 className="font-serif text-xl tracking-tight">{POLICIES[openPolicy].title}</h3>
              <button
                onClick={() => setOpenPolicy(null)}
                className="text-neutral-400 hover:text-neutral-900 transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {POLICIES[openPolicy].body.map((p, i) => (
                <p key={i} className="text-sm text-neutral-600 leading-relaxed">{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      <LuxuryCartDrawer />
    </div>
  );
};

export default PanthariBagPage;
