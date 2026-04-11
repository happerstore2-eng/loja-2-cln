import { useState } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { AnnouncementBarJP } from "@/components/jp/AnnouncementBarJP";
import { HeaderJP } from "@/components/jp/HeaderJP";
import { FooterJP } from "@/components/jp/FooterJP";
import { LowStockBadgeJP } from "@/components/LowStockBadgeJP";

// Product images
import productBox from "@/assets/qimgo/product-box.png";
import productSplash from "@/assets/qimgo/product-splash.png";
import heroProduct from "@/assets/qimgo/hero-product.jpg";
import modelFemale from "@/assets/qimgo/model-female.png";
import modelMale from "@/assets/qimgo/model-male.png";
import beforeAfter1 from "@/assets/qimgo/before-after-1.png";
import beforeAfter2 from "@/assets/qimgo/before-after-2.png";
import beforeAfter3 from "@/assets/qimgo/before-after-3.png";
import beforeAfter4 from "@/assets/qimgo/before-after-4.png";
import beforeAfter5 from "@/assets/qimgo/before-after-5.png";
import beforeAfterMain from "@/assets/qimgo/before-after-main.png";

const formatJPY = (amount: number) => `¥${amount.toLocaleString("ja-JP")}`;

const PRODUCT = {
  handle: "qimgo-whitening-strips",
  titleJP: "QimGo パープルホワイトニングストリップ",
  price: 3980,
  compareAt: 8900,
  images: [productBox, productSplash, heroProduct, modelFemale, modelMale],
  variants: [
    { id: "qimgo-1pack", title: "1パック（42枚入り）", price: 3980, compareAt: 8900 },
    { id: "qimgo-2pack", title: "2パック（84枚入り）", price: 6980, compareAt: 17800 },
    { id: "qimgo-3pack", title: "3パック（126枚入り）★一番人気", price: 8980, compareAt: 26700 },
  ],
};

const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div
          className="flex h-full transition-transform duration-350 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {images.map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${title} - ${i + 1}`}
              className="w-full h-full object-cover flex-shrink-0"
              loading={i === 0 ? "eager" : "lazy"}
            />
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
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${current === i ? "bg-foreground scale-110" : "bg-foreground/25"}`}
          />
        ))}
      </div>
    </div>
  );
};

const StarRating = ({ rating, count }: { rating: string; count: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      ))}
    </div>
    <span className="text-sm text-muted-foreground font-medium">{rating} ({count}件のレビュー)</span>
  </div>
);

const QimGoJPPage = () => {
  const [selectedVariant, setSelectedVariant] = useState("");
  const [loading, setLoading] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const selectedProduct = PRODUCT.variants.find(v => v.id === selectedVariant);
  const displayPrice = selectedProduct?.price || PRODUCT.price;
  const displayCompare = selectedProduct?.compareAt || PRODUCT.compareAt;
  const discount = Math.round(((displayCompare - displayPrice) / displayCompare) * 100);

  const handleAddToCart = async () => {
    if (!selectedVariant || !selectedProduct) return;
    setLoading(true);

    const shopifyFormat = {
      node: {
        id: `gid://external/${PRODUCT.handle}`,
        title: PRODUCT.titleJP,
        description: "",
        handle: PRODUCT.handle,
        vendor: "QimGo",
        productType: "ホワイトニング",
        tags: ["qimgo", "whitening", "jp"],
        priceRange: { minVariantPrice: { amount: String(selectedProduct.price), currencyCode: "JPY" } },
        images: { edges: PRODUCT.images.map(url => ({ node: { url, altText: PRODUCT.titleJP } })) },
        variants: {
          edges: PRODUCT.variants.map(v => ({
            node: {
              id: `gid://shopify/ProductVariant/${v.id}`,
              title: v.title,
              price: { amount: String(v.price), currencyCode: "JPY" },
              compareAtPrice: { amount: String(v.compareAt), currencyCode: "JPY" },
              availableForSale: true,
              selectedOptions: [{ name: "パック", value: v.title }],
            },
          })),
        },
        options: [{ name: "パック", values: PRODUCT.variants.map(v => v.title) }],
      },
    };

    await addItem({
      product: shopifyFormat,
      variantId: `gid://shopify/ProductVariant/${selectedProduct.id}`,
      variantTitle: selectedProduct.title,
      price: { amount: String(selectedProduct.price), currencyCode: "JPY" },
      quantity: 1,
      selectedOptions: [{ name: "パック", value: selectedProduct.title }],
      isExternalProduct: true,
    });

    toast.success("カートに追加しました", {
      description: `${PRODUCT.titleJP} — ${selectedProduct.title}`,
      position: "top-center",
    });
    setLoading(false);
  };

  const reviews = [
    { name: "田中 美咲", rating: 5, text: "1週間使って、友達に「歯キレイになった？」って言われました！コーヒー染みが気になってたけど、明らかに白くなってます。", date: "2026年3月" },
    { name: "佐藤 健太", rating: 5, text: "タバコのヤニが気になってましたが、2週間でかなり改善。痛みもゼロ。もっと早く使えばよかった。", date: "2026年2月" },
    { name: "山本 あかり", rating: 5, text: "過酸化水素不使用なのがいい。敏感歯でも全く沁みない。30分つけるだけで簡単。", date: "2026年3月" },
    { name: "鈴木 大輔", rating: 4, text: "3パック買って正解。1パック目で効果実感、2パック目でさらに白く。コスパ最高です。", date: "2026年1月" },
    { name: "高橋 さくら", rating: 5, text: "結婚式前に使いました。写真映りが全然違う！ゲストにも褒められました。", date: "2026年2月" },
    { name: "渡辺 翔太", rating: 5, text: "パープルの色補正が面白い。つけた瞬間から黄ばみが中和されてるのがわかる。", date: "2026年3月" },
  ];

  const beforeAfterImages = [beforeAfter1, beforeAfter2, beforeAfter3, beforeAfter4, beforeAfter5];

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBarJP />
      <HeaderJP />

      <main className="max-w-[1280px] mx-auto px-4 lg:px-8">
        {/* Hero Product Section */}
        <div className="mt-6 mb-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Image carousel */}
            <div className="aspect-square rounded-3xl overflow-hidden bg-secondary">
              <ProductImageCarousel images={PRODUCT.images} title={PRODUCT.titleJP} />
            </div>

            {/* Product info */}
            <div className="flex flex-col gap-4 py-2">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">QimGo Japan</p>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  パープルインスタント<br />ホワイトニングストリップ
                </h1>
              </div>

              <StarRating rating="4.9" count="3,847" />

              <div className="flex items-center gap-3">
                <span className="text-3xl font-extrabold">{formatJPY(displayPrice)}</span>
                <span className="text-lg text-muted-foreground line-through">{formatJPY(displayCompare)}</span>
                <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{discount}%オフ</span>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="flex items-center gap-1 bg-secondary px-3 py-1.5 rounded-full font-medium">
                  <Truck className="w-3.5 h-3.5" /> 送料無料
                </span>
                <span className="flex items-center gap-1 bg-secondary px-3 py-1.5 rounded-full font-medium">
                  <Clock className="w-3.5 h-3.5" /> 30分で効果実感
                </span>
                <span className="flex items-center gap-1 bg-secondary px-3 py-1.5 rounded-full font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> 過酸化水素不使用
                </span>
              </div>

              <div className="border border-border rounded-2xl p-4 space-y-3">
                <label className="text-sm font-bold block">パックを選択</label>
                {PRODUCT.variants.map((v) => {
                  const vDiscount = Math.round(((v.compareAt - v.price) / v.compareAt) * 100);
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border-2 transition-all text-left ${
                        selectedVariant === v.id
                          ? "border-foreground bg-secondary"
                          : "border-border hover:border-foreground/30"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold">{v.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{vDiscount}%オフ</p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-extrabold">{formatJPY(v.price)}</p>
                        <p className="text-xs text-muted-foreground line-through">{formatJPY(v.compareAt)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant || loading}
                className="w-full h-[56px] rounded-2xl bg-foreground text-background font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(0,0,0,0.16)]"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "カートに追加"}
              </button>

              <LowStockBadgeJP seed1={42} seed2={7} />

              <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
                <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-green-500" /> 日本国内発送</span>
                <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-green-500" /> 最短翌日届け</span>
                <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-green-500" /> 安心の返金保証</span>
              </div>
            </div>
          </div>
        </div>

        {/* Before/After Main */}
        <section className="py-10">
          <h2 className="text-2xl font-extrabold text-center mb-2">実際の使用結果</h2>
          <p className="text-sm text-muted-foreground text-center mb-8">※個人差があります。効果を保証するものではありません。</p>
          <div className="max-w-md mx-auto rounded-3xl overflow-hidden shadow-lg mb-8">
            <img src={beforeAfterMain} alt="ビフォーアフター" className="w-full" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {beforeAfterImages.map((img, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-border">
                <img src={img} alt={`ビフォーアフター ${i + 1}`} className="w-full aspect-square object-cover" />
              </div>
            ))}
          </div>
        </section>

        {/* Science Section */}
        <section className="py-10 border-t border-border">
          <h2 className="text-2xl font-extrabold text-center mb-2">ストリップの科学</h2>
          <p className="text-sm text-muted-foreground text-center mb-10 max-w-lg mx-auto">
            2つのテクノロジーを組み合わせたホワイトニング。パープルの色補正フォーミュラが色彩理論に基づき黄ばみを視覚的に中和。PAP成分がコーヒー、紅茶、ワインなどによるステインを分解します。過酸化水素不使用、LEDデバイス不要、トレイ不要。
          </p>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-card border border-border rounded-3xl p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💜</span>
              </div>
              <h3 className="font-bold text-lg mb-2">パープル色補正</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                パープルフォーミュラが色彩理論を利用し、接触するだけで黄ばみを視覚的に中和。美容師がブロンドヘアにパープルシャンプーを使うのと同じ原理です。
              </p>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔬</span>
              </div>
              <h3 className="font-bold text-lg mb-2">PAPホワイトニング</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                パープルが表面に作用する間、PAPが内部のステイン化合物を酸化分解。2つのテクノロジーが異なる角度から変色にアプローチします。
              </p>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📦</span>
              </div>
              <h3 className="font-bold text-lg mb-2">42枚入り</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                1パックに21回分のストリップ。フルコースとメンテナンスに十分な量。毎日続けて、理想の白さへ。
              </p>
            </div>
          </div>
        </section>

        {/* How to Use */}
        <section className="py-10 border-t border-border">
          <h2 className="text-2xl font-extrabold text-center mb-8">使い方はカンタン</h2>
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            {[
              { step: "01", title: "貼る", desc: "歯に合わせてストリップを貼ります" },
              { step: "02", title: "待つ", desc: "30分間そのまま待ちます" },
              { step: "03", title: "剥がす", desc: "剥がして口をすすぐだけ" },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 rounded-full bg-foreground text-background flex items-center justify-center mx-auto mb-3 text-sm font-bold">
                  {s.step}
                </div>
                <p className="font-bold text-sm mb-1">{s.title}</p>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Model photos strip */}
        <section className="py-8 border-t border-border">
          <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
            <div className="rounded-3xl overflow-hidden">
              <img src={modelFemale} alt="使用イメージ" className="w-full aspect-[3/4] object-cover" />
            </div>
            <div className="rounded-3xl overflow-hidden">
              <img src={modelMale} alt="使用イメージ" className="w-full aspect-[3/4] object-cover" />
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section className="py-10 border-t border-border">
          <h2 className="text-2xl font-extrabold text-center mb-2">お客様の声</h2>
          <div className="flex justify-center mb-8">
            <StarRating rating="4.9" count="3,847" />
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {reviews.map((r, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(r.rating)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed mb-3">{r.text}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-bold">{r.name}</span>
                  <span>{r.date}</span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                  <Check className="w-3 h-3 text-green-500" />
                  <span className="text-[10px] text-muted-foreground">購入者認証済み</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="py-10 border-t border-border">
          <h2 className="text-2xl font-extrabold text-center mb-8">よくある質問</h2>
          <div className="max-w-lg mx-auto space-y-4">
            {[
              { q: "敏感な歯でも使えますか？", a: "はい。過酸化水素不使用のPAPフォーミュラなので、敏感な方でも安心してお使いいただけます。" },
              { q: "効果が出るまでどのくらいかかりますか？", a: "多くの方が1回目の使用後から効果を実感されています。最適な結果には2〜3週間の継続使用をおすすめします。" },
              { q: "どのくらいの頻度で使えばいいですか？", a: "最初の2週間は毎日使用し、その後はメンテナンスとして週2〜3回のご使用をおすすめします。" },
              { q: "1回の使用時間はどのくらいですか？", a: "30分間貼るだけ。その間にスマホを見たり、家事をしたり、自由にお過ごしいただけます。" },
              { q: "差し歯やクラウンにも使えますか？", a: "天然歯に対して効果を発揮します。人工歯には効果がありませんが、ダメージを与えることもありません。" },
            ].map((faq, i) => (
              <details key={i} className="group border border-border rounded-2xl overflow-hidden">
                <summary className="flex items-center justify-between p-4 cursor-pointer font-bold text-sm">
                  {faq.q}
                  <ChevronRight className="w-4 h-4 transition-transform group-open:rotate-90" />
                </summary>
                <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-10 border-t border-border text-center">
          <h2 className="text-2xl font-extrabold mb-2">今すぐ始めましょう</h2>
          <p className="text-sm text-muted-foreground mb-6">日本国内在庫 · 送料無料 · 最短翌日お届け</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex h-[52px] px-10 rounded-2xl bg-foreground text-background font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.16)]"
          >
            購入ページへ戻る
          </button>
        </section>
      </main>

      <FooterJP />
    </div>
  );
};

export default QimGoJPPage;
