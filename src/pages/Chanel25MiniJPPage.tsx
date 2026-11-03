import { CHANEL_JAPAN_OFFER, formatChanelYen } from "@/lib/chanelJapanOffer";
import { Button } from "@/components/ui/button";
import { ChanelJapanHeader, ChanelJapanFooter } from "@/components/ChanelJapanLayout";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { ChanelUnitColors } from "@/components/ChanelUnitColors";
import { ChanelColorSelector, CHANEL_25_IMAGES, CHANEL_25_NAMES, CHANEL_25_MAIN_GALLERY, CHANEL_25_KIT_KEYS } from "@/components/ChanelColorSelector";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { useLocaleStore, currencyCountry } from "@/stores/localeStore";
import { buildConfiguredLuxuryCheckoutUrl, getActiveLuxuryConfig, configuredVariantId } from "@/lib/luxuryCheckout";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { stockWarningFor } from "@/lib/bagStats";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import earrings from "@/assets/chanel25black/earrings.png";
import review1 from "@/assets/chanel25black/review-1.png";
import review2 from "@/assets/chanel25black/review-2.png";
import review3 from "@/assets/chanel25black/review-3.png";
import review4 from "@/assets/chanel25black/review-4.png";
import review5 from "@/assets/chanel25black/review-5.png";
import review6 from "@/assets/chanel25black/review-6.png";
import review7 from "@/assets/chanel25black/review-7.png";
import review8 from "@/assets/chanel25black/review-8.png";
import review9 from "@/assets/chanel25black/review-9.png";
import review10 from "@/assets/chanel25black/review-10.png";
import { navigateSameTab } from "@/lib/navigateSameTab";




const REVIEWS = [
  { name: "Sophia M.", time: "2日前", image: review1, text: "とても気に入りました！無料のイヤリングも美しく、バッグにぴったりでした。予想より早く届きました。", highlight: "" },
  { name: "Emma R.", time: "5日前", image: review2, text: "実物は写真よりも素敵です。品質に驚き、プレゼントも嬉しかったです。", highlight: "" },
  { name: "Olivia K.", time: "1週間前", image: review3, text: "イヤリングがこんなに美しいとは思いませんでした。梱包まで上質で、満足しています。", highlight: "" },
  { name: "Isabella T.", time: "1週間前", image: review4, text: "配送がとても早く、丁寧な梱包で届きました。付属のイヤリングも素敵でした。", highlight: "" },
  { name: "Charlotte W.", time: "2週間前", image: review5, text: "この価格でこんなに素敵なバッグを買えて嬉しいです。たくさん褒められました。", highlight: "" },
  { name: "Ava P.", time: "2週間前", image: review6, text: "一週間以内に届きました。バッグもイヤリングも気に入っています。", highlight: "" },
  { name: "Mia D.", time: "3週間前", image: review7, text: "縫製が美しく、イヤリングがコーディネートを引き立ててくれます。", highlight: "" },
  { name: "Harper L.", time: "1か月前", image: review9, text: "素敵なバッグとイヤリング、丁寧な梱包。ぜひまた注文したいです。", highlight: "" },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];


const PRICE_USD = 289;


const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1日前", text: "縫い目、チェーン、手に持った感触まで、とても上質です。" },
  { name: "Natalie B.", time: "3日前", text: "この価格なので半信半疑でしたが、革の柔らかさと金具の美しさに驚きました。" },
  { name: "Grace M.", time: "4日前", text: "友人から何度も褒められました。購入してよかったです。" },
  { name: "Lily F.", time: "6日前", text: "配送の質問にも親切に対応してくれました。バッグは写真以上に素敵です。" },
  { name: "Hannah O.", time: "1週間前", text: "今年購入した中で一番のお気に入りです。おすすめします。" },
  { name: "Zoe C.", time: "1週間前", text: "梱包が豪華で、お店で買ったような気分になりました。イヤリングも嬉しいです。" },
  { name: "Madison E.", time: "2週間前", text: "毎日使っています。どんな服にも合い、見た目以上に収納できます。" },
  { name: "Aria S.", time: "2週間前", text: "品質に驚きました。細部まできれいに仕上げられています。" },
  { name: "Chloe N.", time: "3週間前", text: "クローゼットの中で一番出番の多いバッグになりました。" },
  { name: "Stella K.", time: "3週間前", text: "自分用と姉妹へのプレゼントに購入しました。二人とも気に入っています。" },
  { name: "Ruby V.", time: "1か月前", text: "外出先でどこで買ったのか聞かれることがあります。" },
  { name: "Penelope J.", time: "1か月前", text: "スマートフォン、リップ、カード、鍵が入り、ミニサイズでも使いやすいです。" },
];

const faqs = [
  { q: "素材は何ですか？", a: "柔らかなキルティングラムスキンに白いパイピングとゴールド調の金具をあしらい、内側には裏地を備えています。" },
  { q: "サイズを教えてください。", a: "約18 × 18 × 9cm。日常の必需品を持ち歩くのに適したミニサイズです。" },
  { q: "配送にはどれくらいかかりますか？", a: "発送予定日は購入ボタンの下に表示されます。通常、発送から5〜7営業日でお届けします。追跡情報付きです。" },
  { q: "返品はできますか？", a: "商品到着後30日以内の返品に対応しています。詳しくは返品・返金ページをご確認ください。" },
  { q: "プレゼントは付いていますか？", a: "はい。在庫がある限り、CCクリスタルイヤリングを無料でお付けします。" },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <Button variant="ghost" onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </Button>
  );
};

const Chanel25MiniJPPage = () => {
  const [active, setActive] = useState(0);
  const [color, setColor] = useState("chanel-25-mini");
  const IMAGES = color === "chanel-25-mini" ? CHANEL_25_MAIN_GALLERY : CHANEL_25_IMAGES[color];
  const selectColor = (key: string) => { setColor(key); setActive(0); };
  const [qty, setQty] = useState(1);
  const [extraColors, setExtraColors] = useState<string[]>([]);
  const [redirecting, set移動中…] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const reviewPhotos = useReviewOverrides("chanel-25-mini", REVIEWS.map((r) => r.image));
  const [configured, setConfigured] = useState(false);
  useEffect(() => { getActiveLuxuryConfig().then(cfg => setConfigured(Boolean(configuredVariantId(cfg, CHANEL_JAPAN_OFFER.key)))); }, []);

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      if (buySection) {
        const rect = buySection.getBoundingClientRect();
        setShowStickyCta(rect.bottom < 0);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const priceLabel = formatChanelYen(CHANEL_JAPAN_OFFER.price);
  const handleBuy = async () => {
    if (redirecting || !configured) return;
    set移動中…(true);
    try {
      const url = await buildConfiguredLuxuryCheckoutUrl(CHANEL_JAPAN_OFFER.key, qty, 'JPY', 'JP');
      if (!url) throw new Error('現在お支払いをご利用いただけません。');
      const localized = new URL(url);
      localized.searchParams.set('locale', 'ja');
      navigateSameTab(localized.toString());
    } catch { toast.error('お支払い画面を開けませんでした。もう一度お試しください。'); }
    finally { set移動中…(false); }
  };

  return (
    <div lang="ja" translate="no" data-no-translate className="min-h-screen bg-background text-foreground">

      <ChanelJapanHeader />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="aspect-square bg-muted rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <Button variant="ghost"
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-muted ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </Button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-normal text-muted-foreground">CHANEL</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">CHANEL 25 ミニバッグ</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">アイコンを新たなかたちに。ラムスキン、ゴールドの金具、時代を超えるシルエット。</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-review-star text-review-star" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 6,341件のレビュー</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{formatChanelYen(CHANEL_JAPAN_OFFER.compareAt)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> 日本国内配送
          </p>

          <p className="text-xs mt-5 text-muted-foreground">カラー：ブラック</p>


          {/* 数量 */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-normal">数量</span>
            <div className="flex items-center border border-border rounded-full">
              <Button variant="ghost" onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</Button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <Button variant="ghost" onClick={() => setQty(qty + 1)} className="w-9 h-9">+</Button>
            </div>
          </div>

          

          {/* Free gift block */}
          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={earrings} alt="無料のCCイヤリング" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-normal font-bold">無料プレゼント付き</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">CHANEL CC クリスタルイヤリング</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                バッグ1点ごとに無料でお付けします。
              </p>
            </div>
          </div>

          {/* CTA */}
          <ProductPurchaseButton showBenefits benefitsLanguage="ja"
            onClick={handleBuy}
            disabled={redirecting || !configured}
            className=" disabled:opacity-70 mt-5 w-full py-4 rounded-full uppercase tracking-normal text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "決済画面へ移動中…" : "安全に購入する"}
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> 暗号化決済 · SSL保護
          </div>
          <TrustpilotStrip />

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-normal">日本国内配送</p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-normal">30日間返品対応</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-normal">安全に購入する</p>
            </div>
          </div>
        </div>
      </section>


      {/* Detail */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-normal text-muted-foreground">コレクション入れ替え · 特別価格</p>
          <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-destructive text-xs font-bold uppercase tracking-normal">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive/50 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-destructive/50"></span>
              </span>
              在庫残り14点
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-normal text-muted-foreground mt-10">コレクション入れ替えキャンペーン</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            新しいコレクションを迎えるため、こちらのモデルを特別価格でご提供しています。在庫がなくなり次第、販売を終了します。
          </p>
        </div>
      </section>

      {/* Lifestyle gallery */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PRESS_PHOTOS.map((src, i) => (
            <div key={i} className="aspect-square bg-muted rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Luxury brands marquee */}

      {/* Detail */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-normal text-muted-foreground">細部へのこだわり</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">毎日に寄り添う、洗練されたバッグ</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            さりげないラグジュアリーを愛する方へ。CHANEL 25 ミニは、柔らかなラムスキン、上品な白いパイピング、印象的なチェーンを組み合わせています。朝のカフェから夜のお出かけまで、毎日に寄り添います。
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            細部まで丁寧に仕上げられた、美しいステッチ。日常に特別な存在感を。
          </p>

          <p className="text-[10px] uppercase tracking-normal text-muted-foreground mt-10">選ばれる理由</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> 柔らかな上質ラムスキン</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> 上品な白いパイピング</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> 印象的なチェーンのディテール</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> 整理しやすく使いやすい内装</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> 毎日に合う、時代を超えるデザイン</li>
          </ul>
        </div>
      </section>

      {/* Photo Reviews — big image style */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-normal text-muted-foreground">お客様のレビューと写真</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">多くのお客様に愛されています</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-review-star text-review-star" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 6,341件のレビュー</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img
                  src={reviewPhotos[i] || r.image}
                  alt={`${r.name} with CHANEL 25 Mini`}
                  loading="lazy"
                  className="w-full aspect-[4/5] object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-review-star text-sm tracking-normal">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-normal text-checkout-soft font-semibold">購入者レビュー</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">
                    "{r.text}{r.highlight ? ` ${r.highlight}` : ''}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Text-only reviews */}
          <div className="mt-12">
            <p className="text-[10px] uppercase tracking-normal text-muted-foreground text-center">その他のレビュー</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-center mt-2">お客様の声</h3>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-review-star text-xs tracking-normal">★★★★★</p>
                    <span className="text-[9px] uppercase tracking-normal text-checkout-soft font-semibold">購入者レビュー</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* Shipping & guarantee */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: "日本国内送料無料", d: "追跡情報付きでお届けします。" },
            { icon: RotateCcw, t: "30日間返品対応", d: "返品・返金についてご相談ください。" },
            { icon: ShieldCheck, t: "品質保証", d: "発送前にバッグを検品します。" },
          ].map((b, i) => (
            <div key={i} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">よくあるご質問</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-normal opacity-70">Panthari</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">あなたの日常に<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">在庫がある限り、CCクリスタルイヤリングを無料でプレゼント。</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            disabled={redirecting || !configured}
            className=" disabled:opacity-70 mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-normal text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "決済画面へ移動中…" : "安全に購入する"}
          </ProductPurchaseButton>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> 安全な暗号化決済
          </div>
        </div>
      </section>

      {/* Sticky bottom CTA */}
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">CHANEL 25 ミニバッグ</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              disabled={redirecting || !configured}
              className=" disabled:opacity-70 flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-normal text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {redirecting ? "移動中…" : "安全に購入する"}
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      
      
      <ChanelJapanFooter />
    </div>
  );
};

export default Chanel25MiniJPPage;
