import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loader2, Star, ChevronLeft, Truck, RotateCcw, ShieldCheck, Check } from "lucide-react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { MindHeader } from "@/components/mind/MindHeader";
import { Footer } from "@/components/Footer";
import { MindBenefits } from "@/components/mind/MindBenefits";
import { MindReviews } from "@/components/mind/MindReviews";
import { MindFAQ } from "@/components/mind/MindFAQ";
import { MindSizeGuide } from "@/components/mind/MindSizeGuide";
import { LowStockBadge } from "@/components/LowStockBadge";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { externalProducts, getExternalProductByHandle, externalProductToShopifyFormat } from "@/data/externalProducts";
import { MindBundleSelector } from "@/components/mind/MindBundleSelector";
import { getDiscountedUnitPrice } from "@/lib/mindBundles";
import { addInsolesOnly, addSocksOnly } from "@/lib/addInsolesAndSocks";
import { INSOLE_TITLE, INSOLE_PRICE_USD, INSOLE_COMPARE_USD, SOCKS_TITLE, SOCKS_PRICE_USD, SOCKS_COMPARE_USD } from "@/lib/insoleVariants";
import insolesUltraMaxImg from "@/assets/insoles-ultra-max.jpeg";
import cloudComfortSocksImg from "@/assets/cloud-comfort-socks.png";

const swatches: Record<string, string> = {
  "mnd-001-geode-teal": "#2dd4bf",
  "mnd-001-black-chrome": "#1a1a1a",
  "mnd-001-light-smoke-grey": "#c7c7c7",
  "mnd-001-solar-red": "#ef4444",
};

const highlights = [
  "Sculpted EVA midsole for cloud-soft step-in feel",
  "Signature massage nodes stimulate pressure points",
  "Breathable upper with reinforced heel counter",
  "Grippy rubber outsole for all-surface traction",
  "Removable padded insole for custom comfort",
];

const MindProductPage = () => {
  const { handle = "" } = useParams();
  const navigate = useNavigate();
  const product = getExternalProductByHandle(handle);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [sizes, setSizes] = useState<(number | null)[]>([null]);
  const [loading, setLoading] = useState(false);
  const [addInsoles, setAddInsoles] = useState(false);
  const [addSocks, setAddSocks] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const ensureSizes = (n: number) => {
    setQty(n);
    setSizes((prev) => {
      const next = [...prev];
      while (next.length < n) next.push(null);
      next.length = n;
      return next;
    });
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <AnnouncementBar />
        <MindHeader />
        <main className="max-w-2xl mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold mb-3">Colorway not found</h1>
          <Link to="/nike-mind-001/shop" className="text-sm font-bold underline">Back to shop</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const discount = Math.round(((product.compareAt - product.price) / product.compareAt) * 100);
  const others = externalProducts.filter((p) => p.handle !== product.handle);
  const unitPrice = getDiscountedUnitPrice(product.price, qty);
  const totalPrice = Math.round(unitPrice * qty * 100) / 100;
  const totalSavings = Math.round((product.price - unitPrice) * qty * 100) / 100;

  const handleAddToCart = async () => {
    if (sizes.some((s) => !s)) {
      toast.error(`Select a size for all ${qty} pair${qty > 1 ? "s" : ""}`, { position: "top-center" });
      return;
    }
    setLoading(true);
    const shopifyFormat = externalProductToShopifyFormat(product);
    for (let i = 0; i < qty; i++) {
      const vId = sizes[i]!;
      const variant = product.variants.find((v) => v.id === vId)!;
      await addItem({
        product: shopifyFormat,
        variantId: `gid://shopify/ProductVariant/${vId}-bundle${qty}-${i}`,
        variantTitle: variant.title,
        price: { amount: String(unitPrice), currencyCode: "USD" },
        quantity: 1,
        selectedOptions: [{ name: "Size", value: variant.title }],
        isExternalProduct: true,
      });
    }
    if (addInsoles) {
      const firstVariant = product.variants.find((v) => v.id === sizes[0]);
      await addInsolesOnly(addItem, firstVariant?.title || "");
    }
    if (addSocks) {
      await addSocksOnly(addItem);
    }
    toast.success(`${qty} pair${qty > 1 ? "s" : ""} added to cart`, {
      description: qty > 1 ? `Bundle discount applied — ${product.title}` : product.title,
      position: "top-center",
    });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <MindHeader />

      <main className="max-w-[1280px] mx-auto px-4 lg:px-8 py-6 lg:py-10">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate("/nike-mind-001/shop")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground mb-6"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Shop
        </button>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Gallery */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square bg-secondary rounded-3xl overflow-hidden">
              <img src={product.images[activeImg]} alt={product.title} className="w-full h-full object-cover" />
              <span className="absolute top-4 left-4 bg-foreground text-background text-[13px] font-bold px-3.5 py-2 rounded-full shadow-lg">
                {discount}% OFF
              </span>
              {product.badge && (
                <span className="absolute top-4 right-4 bg-sale text-sale-foreground text-[11px] font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                  {product.badge}
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square bg-secondary rounded-xl overflow-hidden border-2 transition-all ${
                    activeImg === i ? "border-foreground" : "border-transparent"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
              <Star className="w-4 h-4 fill-current text-foreground" />
              <span className="text-foreground font-bold">4.9</span>
              <span>· 2,158 reviews</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold">${product.price}.00</span>
              <span className="text-lg text-muted-foreground line-through">${product.compareAt}.00</span>
              <span className="text-xs font-bold bg-sale/15 text-sale px-2 py-1 rounded-full">SAVE {discount}%</span>
            </div>

            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Bundle ladder */}
            <div className="rounded-2xl bg-gradient-to-r from-sale/10 via-sale/5 to-transparent border border-sale/20 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-sale mb-1">Bundle & Save</div>
                  <h3 className="text-base sm:text-lg font-extrabold leading-tight">The more pairs, the bigger the drop.</h3>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full sm:w-auto">
                  {[
                    { qty: 2, off: 20 },
                    { qty: 3, off: 30 },
                    { qty: 4, off: 40 },
                  ].map((t) => (
                    <div key={t.qty} className="text-center bg-background border border-border rounded-xl px-3 py-2 min-w-[72px]">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t.qty} Pairs</div>
                      <div className="text-lg font-extrabold text-sale">-{t.off}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Color picker */}
            <div>
              <div className="text-[13px] font-bold tracking-wide mb-2">
                Color: <span className="text-muted-foreground font-medium">{product.title.replace("Mind 001 ", "")}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {externalProducts.map((p) => (
                  <Link
                    key={p.handle}
                    to={`/nike-mind-001/product/${p.handle}`}
                    title={p.title}
                    className={`relative w-11 h-11 rounded-full ring-2 ring-offset-2 ring-offset-background transition-all ${
                      p.handle === product.handle ? "ring-foreground" : "ring-border hover:ring-foreground/50"
                    }`}
                    style={{ backgroundColor: swatches[p.handle] }}
                  >
                    {p.handle === product.handle && (
                      <Check className="w-4 h-4 absolute inset-0 m-auto text-white mix-blend-difference" />
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* Bundle selector */}
            <MindBundleSelector qty={qty} onChange={ensureSizes} basePrice={product.price} />

            {/* Size pickers — one per pair */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-[13px] font-bold tracking-wide">
                  {qty > 1 ? `Choose sizes (${qty} pairs)` : "Choose your size"}
                </div>
                <MindSizeGuide />
              </div>
              {Array.from({ length: qty }).map((_, pairIdx) => (
                <div key={pairIdx}>
                  {qty > 1 && (
                    <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Pair {pairIdx + 1}
                    </div>
                  )}
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        onClick={() =>
                          setSizes((prev) => {
                            const next = [...prev];
                            next[pairIdx] = v.id;
                            return next;
                          })
                        }
                        className={`h-11 rounded-2xl border-2 text-[12px] font-bold transition-all ${
                          sizes[pairIdx] === v.id
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background hover:border-foreground"
                        }`}
                      >
                        {v.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Price summary */}
            <div className="flex items-baseline justify-between bg-secondary rounded-2xl px-4 py-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Total {qty > 1 ? `(${qty} pairs)` : ""}
                </div>
                <div className="text-2xl font-extrabold">${totalPrice.toFixed(2)}</div>
              </div>
              {totalSavings > 0 && (
                <div className="text-right">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sale">You save</div>
                  <div className="text-base font-extrabold text-sale">${totalSavings.toFixed(2)}</div>
                </div>
              )}
            </div>

            {/* Upsells */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Frequently bought together
              </div>
              {[
                {
                  checked: addInsoles,
                  toggle: () => setAddInsoles((v) => !v),
                  img: insolesUltraMaxImg,
                  title: INSOLE_TITLE,
                  desc: "Cloud foam comfort — auto-matches your size",
                  price: INSOLE_PRICE_USD,
                  compare: INSOLE_COMPARE_USD,
                },
                {
                  checked: addSocks,
                  toggle: () => setAddSocks((v) => !v),
                  img: cloudComfortSocksImg,
                  title: SOCKS_TITLE,
                  desc: "Breathable cushioned ankle socks",
                  price: SOCKS_PRICE_USD,
                  compare: SOCKS_COMPARE_USD,
                },
              ].map((u) => (
                <button
                  key={u.title}
                  type="button"
                  onClick={u.toggle}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border-2 transition-all text-left ${
                    u.checked ? "border-emerald-500 bg-emerald-50" : "border-border bg-card hover:border-foreground/40"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${
                    u.checked ? "bg-emerald-500 border-emerald-500" : "bg-background border-muted-foreground/40"
                  }`}>
                    {u.checked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                    <img src={u.img} alt={u.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-extrabold leading-tight truncate">{u.title}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{u.desc}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-[11px] text-muted-foreground line-through">${u.compare}</div>
                    <div className="text-[13px] font-extrabold text-emerald-700">${u.price}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* CTA */}
            <button
              onClick={handleAddToCart}
              disabled={loading}
              className="w-full h-[56px] rounded-2xl text-white font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_22px_45px_rgba(56,148,88,0.35)] disabled:opacity-65 flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(56,148,88,0.28)]"
              style={{ background: "linear-gradient(135deg, #389458, #2d7a47)" }}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : `Add ${qty > 1 ? `${qty} Pairs` : "To Cart"}`}
            </button>
            <LowStockBadge productKey={product.handle} />

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              {[
                { icon: Truck, label: "Free shipping over $75" },
                { icon: RotateCcw, label: "30-day returns" },
                { icon: ShieldCheck, label: "Secure checkout" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center text-center gap-1.5 p-3 bg-card border border-border rounded-2xl">
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] font-bold text-muted-foreground leading-tight">{label}</span>
                </div>
              ))}
            </div>

            {/* Highlights */}
            <div className="bg-card border border-border rounded-2xl p-5 mt-2">
              <div className="text-[13px] font-bold uppercase tracking-wider mb-3">Why you'll love it</div>
              <ul className="space-y-2">
                {highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 mt-0.5 text-foreground flex-shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Benefits & reviews */}
        <MindBenefits />
        <div id="reviews" className="scroll-mt-24"><MindReviews /></div>
        <MindFAQ />

        {/* Other colorways */}
        <section className="my-16">
          <div className="text-center mb-8">
            <span className="inline-block bg-secondary text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
              Other Colorways
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">You May Also Like</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {others.map((p) => (
              <Link
                key={p.handle}
                to={`/nike-mind-001/product/${p.handle}`}
                className="group bg-card rounded-3xl overflow-hidden border border-border hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(0,0,0,0.1)] transition-all"
              >
                <div className="aspect-square bg-secondary overflow-hidden">
                  <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full ring-1 ring-border" style={{ backgroundColor: swatches[p.handle] }} />
                    <span className="text-sm font-extrabold leading-tight">{p.title.replace("Mind 001 ", "")}</span>
                  </div>
                  <span className="text-sm font-extrabold">${p.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default MindProductPage;
