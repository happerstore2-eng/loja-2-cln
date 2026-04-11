import { useState, useEffect } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight, Sparkles, Zap, Package, Award, Timer } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { AnnouncementBarJP } from "@/components/jp/AnnouncementBarJP";
import { HeaderJP } from "@/components/jp/HeaderJP";
import { FooterJP } from "@/components/jp/FooterJP";
import { LowStockBadgeJP } from "@/components/LowStockBadgeJP";

// Product images — mix of uploaded real photos + AI generated
import productBox from "@/assets/qimgo/product-box.png";
import productSplash from "@/assets/qimgo/product-splash.png";
import hero1 from "@/assets/qimgo/hero-1.jpg";
import hero3 from "@/assets/qimgo/hero-3.jpg";
import hero4 from "@/assets/qimgo/hero-4.jpg";
import modelFemale from "@/assets/qimgo/model-female.png";
import modelMale from "@/assets/qimgo/model-male.png";
import beforeAfter1 from "@/assets/qimgo/before-after-1.png";
import beforeAfter2 from "@/assets/qimgo/before-after-2.png";
import beforeAfter3 from "@/assets/qimgo/before-after-3.png";
import beforeAfter4 from "@/assets/qimgo/before-after-4.png";
import beforeAfter5 from "@/assets/qimgo/before-after-5.png";
import beforeAfterMain from "@/assets/qimgo/before-after-main.png";

const formatJPY = (amount: number) => `¥${amount.toLocaleString("ja-JP")}`;

const BRAND = "KIRARI";
const BRAND_JP = "キラリ";

const PRODUCT = {
  handle: "kirari-whitening-strips",
  titleJP: `${BRAND} パープルホワイトニングストリップ`,
  price: 3980,
  compareAt: 8900,
  images: [productBox, hero1, productSplash, hero3, hero4, modelFemale, modelMale],
  variants: [
    { id: "kirari-1pack", title: "1パック（42枚入り）", price: 3980, compareAt: 8900, savings: 0 },
    { id: "kirari-2pack", title: "2パック（84枚入り）", price: 6980, compareAt: 17800, savings: 980 },
    { id: "kirari-3pack", title: "3パック（126枚入り）★一番人気", price: 8980, compareAt: 26700, savings: 2960 },
  ],
};

// Countdown timer hook
const useCountdown = () => {
  const [time, setTime] = useState({ h: 2, m: 47, s: 33 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) return { h: 2, m: 47, s: 33 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-350 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt={`${title} - ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />
          ))}
        </div>
      </div>
      <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronRight className="w-4 h-4" />
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-background/75 backdrop-blur-sm rounded-full px-2.5 py-1.5 z-10">
        {images.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${current === i ? "bg-foreground scale-110" : "bg-foreground/25"}`} />
        ))}
      </div>
    </div>
  );
};

const StarRow = ({ rating, count }: { rating: string; count: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
    <span className="text-sm text-muted-foreground font-medium">{rating} ({count})</span>
  </div>
);

const QimGoJPPage = () => {
  const [selectedVariant, setSelectedVariant] = useState("kirari-3pack");
  const [loading, setLoading] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const countdown = useCountdown();

  const selectedProduct = PRODUCT.variants.find(v => v.id === selectedVariant)!;
  const discount = Math.round(((selectedProduct.compareAt - selectedProduct.price) / selectedProduct.compareAt) * 100);

  const handleAddToCart = async () => {
    if (!selectedVariant || !selectedProduct) return;
    setLoading(true);
    const shopifyFormat = {
      node: {
        id: `gid://external/${PRODUCT.handle}`,
        title: PRODUCT.titleJP, description: "", handle: PRODUCT.handle,
        vendor: BRAND, productType: "ホワイトニング", tags: ["kirari", "whitening", "jp"],
        priceRange: { minVariantPrice: { amount: String(selectedProduct.price), currencyCode: "JPY" } },
        images: { edges: PRODUCT.images.map(url => ({ node: { url, altText: PRODUCT.titleJP } })) },
        variants: { edges: PRODUCT.variants.map(v => ({ node: { id: `gid://shopify/ProductVariant/${v.id}`, title: v.title, price: { amount: String(v.price), currencyCode: "JPY" }, compareAtPrice: { amount: String(v.compareAt), currencyCode: "JPY" }, availableForSale: true, selectedOptions: [{ name: "パック", value: v.title }] } })) },
        options: [{ name: "パック", values: PRODUCT.variants.map(v => v.title) }],
      },
    };
    await addItem({
      product: shopifyFormat, variantId: `gid://shopify/ProductVariant/${selectedProduct.id}`,
      variantTitle: selectedProduct.title, price: { amount: String(selectedProduct.price), currencyCode: "JPY" },
      quantity: 1, selectedOptions: [{ name: "パック", value: selectedProduct.title }], isExternalProduct: true,
    });
    toast.success("カートに追加しました", { description: `${BRAND_JP} — ${selectedProduct.title}`, position: "top-center" });
    setLoading(false);
  };

  const reviews = [
    { name: "田中 美咲", text: "1週間使って、友達に「歯キレイになった？」って言われました！コーヒー染みが気になってたけど、明らかに白くなってます。本当にすごい。", date: "2026年3月", verified: true, image: beforeAfter1 },
    { name: "佐藤 健太", text: "タバコのヤニが気になってましたが、2週間でかなり改善。痛みもゼロ。もっと早く使えばよかった。3パック買って正解でした。", date: "2026年2月", verified: true, image: beforeAfter2 },
    { name: "山本 あかり", text: "過酸化水素不使用なのがいい。敏感歯でも全く沁みない。30分つけるだけで簡単。毎日のルーティンに取り入れてます。", date: "2026年3月", verified: true, image: beforeAfter3 },
    { name: "鈴木 大輔", text: "3パック買って正解。1パック目で効果実感、2パック目でさらに白く。コスパ最高です。友人にもすすめました。", date: "2026年1月", verified: true, image: beforeAfter4 },
    { name: "高橋 さくら", text: "結婚式前に使いました。写真映りが全然違う！ゲストにも褒められました。一生に一度の日に間に合ってよかった。", date: "2026年2月", verified: true, image: beforeAfter5 },
    { name: "渡辺 翔太", text: "パープルの色補正が面白い。つけた瞬間から黄ばみが中和されてるのがわかる。科学ってすごい。", date: "2026年3月", verified: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBarJP />
      <HeaderJP />

      <main>
        {/* Urgency banner */}
        <div className="bg-purple-600 text-white text-center py-2.5 px-4">
          <p className="text-xs font-bold flex items-center justify-center gap-2">
            <Timer className="w-3.5 h-3.5" />
            <span>セール終了まで: {String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span>
            <span className="mx-1">·</span>
            <span>最大67%オフ</span>
          </p>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {/* Hero Product */}
          <div className="mt-5 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="aspect-square rounded-3xl overflow-hidden bg-secondary">
                <ProductImageCarousel images={PRODUCT.images} title={PRODUCT.titleJP} />
              </div>

              <div className="flex flex-col gap-3.5 py-1">
                <div>
                  <p className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em] mb-1">{BRAND} — {BRAND_JP}</p>
                  <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-[1.15]">
                    パープルインスタント<br />ホワイトニングストリップ
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">PAP+カラーコレクション · 42枚入り</p>
                </div>

                <StarRow rating="4.9" count="3,847件のレビュー" />

                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-extrabold leading-none">{formatJPY(selectedProduct.price)}</span>
                  <span className="text-base text-muted-foreground line-through">{formatJPY(selectedProduct.compareAt)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}%オフ</span>
                </div>

                {selectedProduct.savings > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    まとめ買いで{formatJPY(selectedProduct.savings)}お得！
                  </div>
                )}

                {/* Trust badges */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    { icon: <Truck className="w-3 h-3" />, text: "送料無料" },
                    { icon: <Clock className="w-3 h-3" />, text: "30分で効果実感" },
                    { icon: <ShieldCheck className="w-3 h-3" />, text: "過酸化水素フリー" },
                    { icon: <Award className="w-3 h-3" />, text: "30日間返金保証" },
                  ].map((b, i) => (
                    <span key={i} className="flex items-center gap-1 bg-secondary px-2.5 py-1.5 rounded-full font-medium">{b.icon} {b.text}</span>
                  ))}
                </div>

                {/* Variant selection */}
                <div className="space-y-2.5 mt-1">
                  <label className="text-xs font-bold tracking-wider uppercase block">パックを選択</label>
                  {PRODUCT.variants.map((v) => {
                    const vDiscount = Math.round(((v.compareAt - v.price) / v.compareAt) * 100);
                    const isBest = v.id === "kirari-3pack";
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v.id)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all text-left relative overflow-hidden ${
                          selectedVariant === v.id
                            ? "border-purple-600 bg-purple-50 shadow-[0_0_0_1px_rgba(147,51,234,0.3)]"
                            : "border-border hover:border-purple-300"
                        }`}
                      >
                        {isBest && (
                          <span className="absolute top-0 right-0 bg-purple-600 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-bl-xl">人気No.1</span>
                        )}
                        <div>
                          <p className="text-sm font-bold">{v.title}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{vDiscount}%オフ{v.savings > 0 ? ` · ${formatJPY(v.savings)}お得` : ""}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-extrabold">{formatJPY(v.price)}</p>
                          <p className="text-[11px] text-muted-foreground line-through">{formatJPY(v.compareAt)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={!selectedVariant || loading}
                  className="w-full h-[56px] rounded-2xl bg-purple-600 text-white font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:bg-purple-700 hover:shadow-[0_22px_45px_rgba(147,51,234,0.3)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(147,51,234,0.25)]"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      <Zap className="w-4 h-4" />
                      カートに追加 — {formatJPY(selectedProduct.price)}
                    </>
                  )}
                </button>

                <LowStockBadgeJP seed1={42} seed2={7} />

                <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-2 border-t border-border">
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> 日本国内発送</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> 最短翌日届け</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> 返金保証</span>
                </div>
              </div>
            </div>
          </div>

          {/* Social proof bar */}
          <div className="flex items-center justify-center gap-6 py-5 border-y border-border text-center">
            {[
              { num: "50,000+", label: "販売数" },
              { num: "4.9★", label: "平均評価" },
              { num: "98%", label: "満足度" },
              { num: "#1", label: "売れ筋" },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-lg font-extrabold">{s.num}</p>
                <p className="text-[10px] text-muted-foreground font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Before/After */}
          <section className="py-10">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">REAL RESULTS</span>
              <h2 className="text-2xl font-extrabold mt-1">実際の使用結果</h2>
              <p className="text-xs text-muted-foreground mt-1">※個人差があります。効果を保証するものではありません。</p>
            </div>
            <div className="max-w-sm mx-auto rounded-3xl overflow-hidden shadow-lg mb-6">
              <img src={beforeAfterMain} alt="ビフォーアフター" className="w-full" />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {[beforeAfter1, beforeAfter2, beforeAfter3, beforeAfter4, beforeAfter5].map((img, i) => (
                <div key={i} className="rounded-2xl overflow-hidden border border-border">
                  <img src={img} alt={`ビフォーアフター ${i + 1}`} className="w-full aspect-square object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </section>

          {/* Science section */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">THE SCIENCE</span>
              <h2 className="text-2xl font-extrabold mt-1">なぜ効くのか？</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                2つのテクノロジーを組み合わせた独自のデュアルアクション処方。過酸化水素不使用、LEDデバイス不要。
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { icon: "💜", title: "パープル色補正", desc: "色彩理論に基づき、パープルフォーミュラが接触するだけで黄ばみを視覚的に中和。美容師がブロンドヘアにパープルシャンプーを使うのと同じ原理。", color: "bg-purple-50" },
                { icon: "🔬", title: "PAPホワイトニング", desc: "表面のパープルが作用する間、PAP（フタルイミドペルオキシカプロン酸）が内部のステイン化合物を酸化分解。2つの角度から変色にアプローチ。", color: "bg-blue-50" },
                { icon: "📦", title: "42枚 / 21回分", desc: "1パックで21セッション分。フルコース＋メンテナンスに十分な量。毎日たった30分で、理想の白さへ導きます。", color: "bg-green-50" },
              ].map((s, i) => (
                <div key={i} className={`${s.color} rounded-3xl p-6 text-center`}>
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <h3 className="font-bold text-base mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How to use */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">HOW TO USE</span>
              <h2 className="text-2xl font-extrabold mt-1">使い方は3ステップ</h2>
            </div>
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              {[
                { step: "01", title: "貼る", desc: "歯にフィットさせて貼るだけ", icon: "✋" },
                { step: "02", title: "30分待つ", desc: "スマホを見ながらでOK", icon: "⏱️" },
                { step: "03", title: "剥がす", desc: "剥がして口をすすぐだけ", icon: "✨" },
              ].map((s, i) => (
                <div key={i} className="text-center bg-secondary rounded-2xl p-4">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center mx-auto mb-2 text-xs font-bold">{s.step}</div>
                  <p className="font-bold text-sm mb-1">{s.title}</p>
                  <p className="text-[11px] text-muted-foreground leading-snug">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Model strip */}
          <section className="py-6">
            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
              <div className="rounded-3xl overflow-hidden">
                <img src={modelFemale} alt="使用イメージ" className="w-full aspect-[3/4] object-cover" loading="lazy" />
              </div>
              <div className="rounded-3xl overflow-hidden">
                <img src={modelMale} alt="使用イメージ" className="w-full aspect-[3/4] object-cover" loading="lazy" />
              </div>
            </div>
          </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">{BRAND_JP} vs 他社製品</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-purple-600 text-white">
                    <th className="text-left p-3 font-bold text-xs">比較項目</th>
                    <th className="p-3 font-bold text-xs">{BRAND_JP}</th>
                    <th className="p-3 font-bold text-xs text-white/70">他社</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["過酸化水素フリー", true, false],
                    ["パープル色補正", true, false],
                    ["PAP配合", true, false],
                    ["30分で効果実感", true, false],
                    ["歯への安全性", true, "△"],
                    ["42枚入り", true, "14枚〜"],
                    ["価格", "¥3,980〜", "¥5,000〜"],
                  ].map(([label, us, them], i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-secondary/50" : ""}>
                      <td className="p-3 text-xs font-medium">{label as string}</td>
                      <td className="p-3 text-center">
                        {us === true ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <span className="text-xs font-bold">{us as string}</span>}
                      </td>
                      <td className="p-3 text-center text-muted-foreground">
                        {them === false ? <span className="text-red-400 text-xs">✕</span> : <span className="text-xs">{them as string}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Reviews */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">REVIEWS</span>
              <h2 className="text-2xl font-extrabold mt-1">お客様の声</h2>
              <div className="flex justify-center mt-2"><StarRow rating="4.9" count="3,847件のレビュー" /></div>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {reviews.map((r, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden">
                  {r.image && (
                    <img src={r.image} alt={`${r.name}のビフォーアフター`} className="w-full aspect-square object-cover" loading="lazy" />
                  )}
                  <div className="p-4">
                    <div className="flex items-center gap-0.5 mb-2">
                      {[...Array(5)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
                    </div>
                    <p className="text-[13px] leading-relaxed mb-3">{r.text}</p>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="font-bold">{r.name}</span>
                      <span>{r.date}</span>
                    </div>
                    {r.verified && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <Check className="w-3 h-3 text-green-500" />
                        <span className="text-[10px] text-muted-foreground">購入者認証済み</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-purple-600 uppercase tracking-[0.2em]">FAQ</span>
              <h2 className="text-2xl font-extrabold mt-1">よくある質問</h2>
            </div>
            <div className="max-w-lg mx-auto space-y-3">
              {[
                { q: "敏感な歯でも使えますか？", a: "はい。過酸化水素不使用のPAPフォーミュラなので、敏感な方でも安心してお使いいただけます。" },
                { q: "効果が出るまでどのくらいかかりますか？", a: "多くの方が1回目の使用後から効果を実感されています。最適な結果には2〜3週間の継続使用をおすすめします。" },
                { q: "どのくらいの頻度で使えばいいですか？", a: "最初の2週間は毎日使用し、その後はメンテナンスとして週2〜3回のご使用をおすすめします。" },
                { q: "1回の使用時間はどのくらいですか？", a: "30分間貼るだけ。その間にスマホを見たり、家事をしたり、自由にお過ごしいただけます。" },
                { q: "返金保証はありますか？", a: "はい。30日間の返金保証をご用意しております。万が一ご満足いただけない場合は、全額返金いたします。" },
              ].map((faq, i) => (
                <details key={i} className="group border border-border rounded-2xl overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer font-bold text-sm">
                    {faq.q}
                    <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90 flex-shrink-0" />
                  </summary>
                  <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="py-10 border-t border-border text-center">
            <div className="bg-purple-50 rounded-3xl p-8 max-w-md mx-auto">
              <Package className="w-10 h-10 text-purple-600 mx-auto mb-3" />
              <h2 className="text-xl font-extrabold mb-1">今すぐ始めましょう</h2>
              <p className="text-sm text-muted-foreground mb-4">日本国内在庫 · 送料無料 · 最短翌日お届け</p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex h-[52px] px-10 rounded-2xl bg-purple-600 text-white font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:bg-purple-700 hover:shadow-[0_22px_45px_rgba(147,51,234,0.3)] transition-all shadow-[0_16px_35px_rgba(147,51,234,0.25)] gap-2"
              >
                <Zap className="w-4 h-4" />
                購入ページへ戻る
              </button>
            </div>
          </section>
        </div>
      </main>

      <FooterJP />
    </div>
  );
};

export default QimGoJPPage;
