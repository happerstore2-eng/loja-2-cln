import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, Clock, ChevronDown, Zap, Battery, Sparkles, Target, Waves, Check, ArrowRight, Flame } from "lucide-react";
import productMain from "@/assets/cellulift/product-main.png";
import heroFeatures from "@/assets/cellulift/hero-features.png";
import standardFeatures from "@/assets/cellulift/standard-features.png";
import targetCellulite from "@/assets/cellulift/target-cellulite.png";
import twoSteps from "@/assets/cellulift/two-steps.png";
import whyItWorks from "@/assets/cellulift/why-it-works.png";
import beforeAfter from "@/assets/cellulift/before-after.png";
import targetStubborn from "@/assets/cellulift/target-stubborn.png";
import review1 from "@/assets/cellulift/review-1.png";
import review2 from "@/assets/cellulift/review-2.png";
import review3 from "@/assets/cellulift/review-3.png";
import review4 from "@/assets/cellulift/review-4.png";
import review5 from "@/assets/cellulift/review-5.png";
import review6 from "@/assets/cellulift/review-6.png";
import logoWhite from "@/assets/logo-white.png";
import { buildCelluliftJapanCheckoutUrl } from "@/lib/celluliftJapanCheckout";
import { configuredVariantId, getActiveLuxuryConfig } from "@/lib/luxuryCheckout";
import { CartDrawerJP } from "@/components/jp/CartDrawerJP";

// Second image as main, then the rest
const productImages = [heroFeatures, productMain, standardFeatures, targetCellulite, whyItWorks, beforeAfter];

const PRICE_JPY = 12500;
const COMPARE_JPY = 20500;
const SAVINGS_PCT = Math.round(((COMPARE_JPY - PRICE_JPY) / COMPARE_JPY) * 100);

const ACCENT = "var(--cellulift-accent)";

const formatJPY = (n: number) => `¥${n.toLocaleString("ja-JP")}`;

const features = [
  { icon: Flame, title: "赤・青LEDライト", desc: "頑固なセルライトに直接アプローチする臨床インスパイアの光療法。" },
  { icon: Zap, title: "6段階強度", desc: "穏やかな温感から深い圧力まで、自分でコントロール可能。" },
  { icon: Sparkles, title: "目に見える引き締め", desc: "凹凸を滑らかにし、肌を引き締め、数週間でハリを取り戻します。" },
  { icon: Battery, title: "コードレス USB-C", desc: "長持ちバッテリー。コードも待ち時間もなし、すぐに結果を。" },
  { icon: Target, title: "全身ケア対応", desc: "太もも、お尻、お腹、二の腕 — どこでも気になる部位に。" },
  { icon: Waves, title: "血行促進", desc: "リンパの流れを活性化し、毒素を排出してむくみを軽減。" },
];

const reviews = [
  { name: "美咲 M.", rating: 5, text: "色々試してきました — クリーム、ジム、ブラッシング。これに勝るものはありません。3週間で太ももが目に見えて滑らかに。本当におすすめ。", date: "2日前", verified: true, image: review1 },
  { name: "彩香 K.", rating: 5, text: "ついにセルライトに本当に効くものを見つけました。赤色光と温感の組み合わせが最高で、結果もすぐ出ます。", date: "5日前", verified: true, image: review2 },
  { name: "由香 R.", rating: 5, text: "月2万円のエステ通いをやめました。セルリフト プロが自宅のお風呂場で同じことをしてくれます。価値あり。", date: "1週間前", verified: true, image: review3 },
  { name: "麻里 L.", rating: 5, text: "太もも裏のセルライトがほぼ消えました。気づいた時は涙が出ました。もっと早く買えばよかった。", date: "1週間前", verified: true, image: review4 },
  { name: "蘭子 P.", rating: 5, text: "パワフルなのに痛くない。6段階あるので誰でも使えます。使うたびに肌が引き締まる感じがします。", date: "2週間前", verified: true, image: review5 },
  { name: "恵美 T.", rating: 5, text: "本当に革命的。毎日10分、ボディオイルと一緒に使って4週間で驚きの違いです。まさに魔法。", date: "3週間前", verified: true, image: review6 },
];

const faqs = [
  { q: "セルリフト™プロは本当にセルライトを軽減しますか？", a: "はい。赤・青LEDライト、深部バイブレーションマッサージ、温熱療法を組み合わせることで、血行を促進し、頑固な脂肪をほぐし、肌の質感を目に見える形で滑らかにします。多くのお客様が2〜4週間で結果を実感されています。" },
  { q: "どのくらいの頻度で使えばいいですか？", a: "ベストな結果のために、1部位5〜10分、週4〜5回ご使用ください。必ずボディオイルを先に塗って、滑らかに動かし肌を保護してください。" },
  { q: "安全ですか？痛くないですか？", a: "100%安全で非侵襲です。6段階の強度設定があるので、優しく始めて徐々に上げられます。多くの方が「プロのスパ施術のようにリラックスできる」と評価されています。" },
  { q: "どこに使えますか？", a: "太もも、お尻、お腹、二の腕、ヒップ、背中 — 頑固なセルライトやたるみが気になる場所ならどこでも。" },
  { q: "バッテリーはどのくらい持ちますか？", a: "USB-C満充電で2〜3時間の連続使用が可能 — 8〜12回分のフルセッションに相当します。" },
  { q: "効果がなかったらどうなりますか？", a: "30日間返金保証付き。結果が出なければ全額返金いたします。質問なし、手間なし。" },
];

const CountdownTimer = () => {
  const [time, setTime] = useState({ hours: 5, minutes: 47, seconds: 33 });
  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; minutes = 59; seconds = 59; }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-2 justify-center">
      {[
        { label: "時間", value: pad(time.hours) },
        { label: "分", value: pad(time.minutes) },
        { label: "秒", value: pad(time.seconds) },
      ].map((t, i) => (
        <div key={i} className="flex flex-col items-center">
          <span style={{ backgroundColor: ACCENT }} className="text-white font-display text-2xl sm:text-3xl px-3 py-1.5 rounded-lg min-w-[56px] text-center">
            {t.value}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-neutral-500 mt-1">{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const CelluLiftJPPage = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [redirecting, setRedirecting] = useState(false);
  const [checkoutReady, setCheckoutReady] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getActiveLuxuryConfig().then(cfg => {
      if (!cancelled) setCheckoutReady(Boolean(configuredVariantId(cfg, "cellulift-pro-jp")));
    }).catch(() => { if (!cancelled) setCheckoutReady(false); });
    return () => { cancelled = true; };
  }, []);

  const fp = useMemo(() => ({
    price: formatJPY(PRICE_JPY),
    compareAt: formatJPY(COMPARE_JPY),
    savings: formatJPY(COMPARE_JPY - PRICE_JPY),
  }), []);

  const scrollToBuy = () => {
    document.getElementById("buy-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCheckout = async () => {
    if (redirecting || !checkoutReady) return;
    setRedirecting(true);
    setCheckoutError("");
    try {
      const url = await buildCelluliftJapanCheckoutUrl(quantity);
      if (url) window.location.assign(url);
      else setCheckoutError("現在、お支払いをご利用いただけません。しばらくしてから再度お試しください。");
    } catch {
      setCheckoutError("お支払いページを開けませんでした。もう一度お試しください。");
    } finally {
      setRedirecting(false);
    }
  };

  return (
    <div className="cellulift-jp-page min-h-screen bg-white text-neutral-900" data-no-translate lang="ja">
      {/* Sticky top bar */}
      <div className="relative z-50">
      <div style={{ backgroundColor: ACCENT }} className="text-center py-2.5 text-xs font-bold tracking-widest text-white">
        🔥 フラッシュセール — {SAVINGS_PCT}%OFF · 全国送料無料
      </div>

      {/* Header */}
      <header className="border-b border-neutral-200 py-4 px-4 bg-white">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-8 invert" />
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[10px] tracking-[0.2em] text-neutral-500 font-semibold hidden sm:block">ボディスカルプトシリーズ</span>
            <CartDrawerJP />
          </div>
        </div>
      </header>
      </div>

      {/* Hero Product Section */}
      <section id="buy-section" className="container mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-neutral-50 rounded-2xl overflow-hidden border border-neutral-100">
              <img src={productImages[selectedImage]} alt="セルリフト™ プロ" className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-6 gap-2">
              {productImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  style={selectedImage === i ? { borderColor: ACCENT } : {}}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all bg-neutral-50 ${selectedImage === i ? "" : "border-transparent hover:border-neutral-300"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] mb-2 font-bold">PANTHARI BEAUTY · ベストセラー</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[0.95] mb-2">
                セルリフト<span style={{ color: ACCENT }}>™</span> プロ
              </h1>
              <p className="text-neutral-700 text-base font-medium">なめらかで引き締まった肌へ — セルライト撃退デバイス</p>
              <p className="text-neutral-500 text-sm mt-1">赤・青LED · 深部マッサージ · 温熱療法 · 6段階強度</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <span className="text-xs text-neutral-600 font-medium">4.9 · 3,184件の認証レビュー</span>
              </div>
            </div>

            {/* Price */}
            <div style={{ borderColor: "color-mix(in srgb, var(--cellulift-accent) 25%, transparent)", backgroundColor: "color-mix(in srgb, var(--cellulift-accent) 3%, transparent)" }} className="rounded-2xl border p-6 space-y-3">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl text-neutral-900">{fp.price}</span>
                <span className="text-neutral-400 line-through text-lg">{fp.compareAt}</span>
                <span style={{ backgroundColor: ACCENT }} className="text-xs font-bold px-2.5 py-1 rounded-full text-white">{SAVINGS_PCT}%OFF</span>
              </div>
              <p className="text-[10px] text-neutral-600 tracking-wider">{fp.savings}お得 · 在庫わずか — 売切れ間近</p>
            </div>

            {/* Key selling points */}
            <div className="space-y-2.5">
              {[
                "セルライトと凹凸肌を目に見えて軽減",
                "数週間でハリ・引き締め・トーンアップ",
                "赤・青LEDがコラーゲンを刺激",
                "血行促進とリンパ排出をサポート",
                "自宅でサロン級の仕上がり",
              ].map((point, i) => (
                <p key={i} className="text-sm text-neutral-800 flex items-center gap-2">
                  <Check style={{ color: ACCENT }} className="w-4 h-4 shrink-0" />
                  {point}
                </p>
              ))}
            </div>

            {/* Countdown */}
            <div className="text-center space-y-2 py-2">
              <p className="text-xs tracking-widest text-neutral-700 font-bold flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" /> セール終了まで
              </p>
              <CountdownTimer />
            </div>

            {/* Quantity */}
            <div>
              <p className="text-xs tracking-widest font-bold mb-3 text-neutral-800">数量</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-xl border border-neutral-300 flex items-center justify-center text-lg hover:bg-neutral-50 transition-colors">−</button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-xl border border-neutral-300 flex items-center justify-center text-lg hover:bg-neutral-50 transition-colors">+</button>
              </div>
            </div>

            {/* CTA */}
            <ProductPurchaseButton showBenefits
              onClick={handleCheckout}
              disabled={!checkoutReady || redirecting}
              benefitsLanguage="ja"
              className="cellulift-jp-checkout w-full py-4 rounded-xl font-bold text-sm tracking-widest hover:opacity-90 transition-opacity"
            >
              {redirecting ? "お支払いページへ移動中…" : `今すぐ購入 — ${fp.price}`}
            </ProductPurchaseButton>

            {checkoutError && <p role="alert" className="text-sm text-foreground">{checkoutError}</p>}

            <p className="text-center text-[10px] text-neutral-500 tracking-wider">
              ⚡ 1,247人が閲覧中 · 過去1時間に89点購入
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: "送料無料" },
                { icon: ShieldCheck, label: "30日間保証" },
                { icon: RotateCcw, label: "簡単返品" },
              ].map((badge, i) => (
                <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-neutral-50 border border-neutral-100 text-center">
                  <badge.icon style={{ color: ACCENT }} className="w-5 h-5" />
                  <span className="text-[10px] tracking-wider font-semibold">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Target Stubborn Cellulite */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src="https://cdn.shopify.com/s/files/1/0948/9783/2302/files/togifcelulite-ezgif.com-video-to-webp-converter.webp?v=1766414476" alt="頑固なセルライトにアプローチ" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold">ターゲット集中ケア</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                頑固なセルライトに、<br />ついに敵が現れた。
              </h2>
              <div className="space-y-3">
                {[
                  { title: "なめらかで引き締まった肌へ", desc: "2〜4週間で目に見える質感の改善。" },
                  { title: "赤・青LEDで肌の質感を整える", desc: "コラーゲンを刺激し繊維を引き締めます。" },
                  { title: "脚が軽く感じる", desc: "水分滞留とむくみを軽減します。" },
                  { title: "血行とリンパの排出を促進", desc: "毒素を排出し、引き締まった肌を実現。" },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div style={{ backgroundColor: ACCENT }} className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-xs text-neutral-600 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={scrollToBuy} style={{ backgroundColor: ACCENT }} className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-xl text-xs font-bold tracking-widest hover:opacity-90 transition-opacity">
                今すぐ手に入れる <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Standard features image */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold">プロ仕様テクノロジー</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                高性能設計、<br />長く使える耐久性。
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                セルリフト™ プロには6段階の強度、デュアル赤・青LED療法、マニュアル制御、長持ちバッテリーが搭載 — クリニックレベルの結果をお手元に。
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "6段階強度", desc: "優しいから強力まで" },
                  { label: "赤・青LED", desc: "肌再生療法" },
                  { label: "マニュアル制御", desc: "ワンタッチ調整" },
                  { label: "標準バッテリー", desc: "USB-C、長時間使用" },
                ].map((item, i) => (
                  <div key={i} className="bg-neutral-50 border border-neutral-100 rounded-xl p-4 space-y-1">
                    <p style={{ color: ACCENT }} className="text-xs font-bold tracking-wider">{item.label}</p>
                    <p className="text-[11px] text-neutral-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2 bg-white">
              <img src={targetCellulite} alt="セルリフト プロ機能" className="w-full h-auto" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* 2 Steps */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={twoSteps} alt="効果的なマッサージは2ステップだけ" className="w-full h-auto" loading="lazy" />
            </div>
            <div className="space-y-6">
              <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold">シンプルなルーティン</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                たった2ステップ。<br />手間なし。
              </h2>
              <div className="space-y-5">
                {[
                  { step: "1", title: "ボディオイルで準備", desc: "オイルをたっぷり塗って、デバイスがスムーズに滑るようにします。" },
                  { step: "2", title: "5分間マッサージ", desc: "強度を選び、ゆっくり円を描き、温感の効果を感じてください。" },
                ].map((s, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div style={{ backgroundColor: ACCENT, boxShadow: "var(--cellulift-step-shadow)" }} className="w-12 h-12 rounded-full text-white flex items-center justify-center shrink-0">
                      <span className="font-display text-xl">{s.step}</span>
                    </div>
                    <div>
                      <p className="text-base font-bold">{s.title}</p>
                      <p className="text-sm text-neutral-600 mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs tracking-widest text-neutral-500 font-bold mt-4">対象部位：脚 · お腹 · お尻 · 二の腕</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why It Works */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold">本当に効く理由</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                クリームでは届かない。<br />これは届く。
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                セルライトは肌の<em>下</em>にあります。塗るだけのクリームでは決して届きません。セルリフト™ プロは温熱、振動、光を組み合わせて深部までアプローチし、根本に働きかけます。
              </p>
              <div className="space-y-3">
                {[
                  "塗るだけのケアより深部に到達",
                  "自然な血行をサポート",
                  "本当に目に見える変化のために設計",
                ].map((point, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <div style={{ backgroundColor: ACCENT }} className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-sm font-semibold">{point}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2 bg-white">
              <img src={whyItWorks} alt="セルリフト プロが効く理由" className="w-full h-auto" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* Before & After */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold mb-3">本物の変化</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">目に見える結果。<br />たった数週間で。</h2>
          </div>
          <div className="max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-white">
            <img src={beforeAfter} alt="ビフォーアフター" className="w-full h-auto" loading="lazy" />
          </div>
          <p className="text-center text-xs text-neutral-500 mt-6 max-w-md mx-auto tracking-wider">
            セルライトが気になる肌から、引き締まった滑らかな肌へ — エステ通いなしで。
          </p>
        </div>
      </section>

      {/* Target stubborn areas */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={targetStubborn} alt="気になる部位を集中ケア" className="w-full h-auto" loading="lazy" />
            </div>
            <div className="space-y-6">
              <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold">どこにも逃げ場なし</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                落ちない頑固な部位を<br />ピンポイントケア。
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                下腹部、内もも、二の腕の裏。食事や運動では届かない場所も — セルリフト™ プロが正確にアプローチします。
              </p>
              <div className="flex flex-wrap gap-2">
                {["お腹", "太もも", "お尻", "二の腕", "ヒップ", "背中"].map(area => (
                  <span key={area} style={{ backgroundColor: "color-mix(in srgb, var(--cellulift-accent) 7%, transparent)", borderColor: "color-mix(in srgb, var(--cellulift-accent) 20%, transparent)", color: ACCENT }} className="text-[10px] font-bold tracking-wider border px-3 py-1.5 rounded-full">{area}</span>
                ))}
              </div>
              <button onClick={scrollToBuy} style={{ backgroundColor: ACCENT }} className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-xl text-xs font-bold tracking-widest hover:opacity-90 transition-opacity">
                注文する <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold mb-3">プロ仕様テクノロジー</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">なぜセルリフト<span style={{ color: ACCENT }}>™</span> プロ？</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border border-neutral-200 bg-white hover:shadow-lg transition-shadow space-y-3">
                <div style={{ backgroundColor: "color-mix(in srgb, var(--cellulift-accent) 8%, transparent)" }} className="w-12 h-12 rounded-xl flex items-center justify-center">
                  <f.icon style={{ color: ACCENT }} className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm tracking-wider">{f.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Banner */}
      <section style={{ backgroundColor: ACCENT }} className="text-white py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center space-y-6">
          <p className="text-[10px] tracking-[0.3em] font-bold opacity-80">実証された結果</p>
          <h2 className="font-display text-3xl sm:text-5xl tracking-tight">25,000人以上の女性が<br />選んだ理由。</h2>
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto pt-4">
            {[
              { value: "96%", label: "引き締めを実感" },
              { value: "4.9★", label: "平均評価" },
              { value: "25K+", label: "満足のお客様" },
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <p className="font-display text-3xl sm:text-5xl">{stat.value}</p>
                <p className="text-[10px] tracking-wider opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold mb-3">お客様の声</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">本物の女性。本物の結果。</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {reviews.map((r, i) => (
              <div key={i} className="rounded-2xl border border-neutral-200 bg-white overflow-hidden flex flex-col">
                <div className="aspect-square bg-neutral-50 overflow-hidden">
                  <img src={r.image} alt={`${r.name}様の写真`} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-5 space-y-3 flex-1 flex flex-col">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {Array.from({ length: r.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      ))}
                    </div>
                    {r.verified && <span style={{ backgroundColor: "color-mix(in srgb, var(--cellulift-accent) 8%, transparent)", color: ACCENT }} className="text-[9px] px-2 py-0.5 rounded-full font-semibold">認証済み</span>}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed flex-1">「{r.text}」</p>
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                    <span className="text-xs font-bold">{r.name}</span>
                    <span className="text-[10px] text-neutral-500">{r.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold mb-3">比較してお得</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">エステ vs セルリフト<span style={{ color: ACCENT }}>™</span> プロ</h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-3 gap-4 text-center mb-4">
              <div />
              <p className="text-xs font-bold tracking-wider text-neutral-500">エステ施術</p>
              <p style={{ color: ACCENT }} className="text-xs font-bold tracking-wider">セルリフト™ プロ</p>
            </div>
            {[
              { label: "1回あたり", spa: "¥9,000〜¥22,000", ours: fp.price + "（一回のみ）" },
              { label: "利便性", spa: "予約必要", ours: "いつでもどこでも" },
              { label: "結果", spa: "プロ仕様", ours: "プロ仕様" },
              { label: "プライバシー", spa: "共有空間", ours: "100%プライベート" },
              { label: "長期コスト", spa: "¥220,000+/年", ours: fp.price + " のみ" },
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-3 gap-4 py-3 border-b border-neutral-200 text-sm">
                <p className="font-semibold text-xs tracking-wider">{row.label}</p>
                <p className="text-center text-neutral-500">{row.spa}</p>
                <p className="text-center font-bold text-neutral-900">{row.ours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] tracking-[0.3em] font-bold mb-3">ご質問は？</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">よくある質問</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-neutral-200 bg-white rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-neutral-50 transition-colors"
                >
                  <span className="text-sm font-semibold pr-4">{faq.q}</span>
                  <ChevronDown style={{ color: ACCENT }} className={`w-5 h-5 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ background: ACCENT }} className="text-white py-20">
        <div className="container mx-auto px-4 text-center space-y-6 max-w-2xl">
          <p className="text-[10px] tracking-[0.3em] font-bold opacity-80">期間限定フラッシュセール</p>
          <h2 className="font-display text-4xl sm:text-6xl tracking-tight leading-[0.95]">
            隠すのをやめよう。<br />引き締めを始めよう。
          </h2>
          <div className="flex items-baseline gap-3 justify-center">
            <span className="font-display text-5xl">{fp.price}</span>
            <span className="line-through opacity-60 text-xl">{fp.compareAt}</span>
          </div>
          <button
            onClick={scrollToBuy}
            className="inline-block px-12 py-5 rounded-xl font-bold text-sm tracking-widest bg-white text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            注文する — {SAVINGS_PCT}%OFF
          </button>
          <p className="text-[10px] tracking-wider opacity-80">
            全国送料無料 · 30日間返金保証
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-10 bg-white">
        <div className="container mx-auto px-4 text-center space-y-4">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-6 mx-auto invert" />
          </Link>
          <p className="text-[10px] tracking-[0.2em] text-neutral-500">
            © {new Date().getFullYear()} Panthari · 無断複写・転載禁止
          </p>
          <div className="flex justify-center gap-6">
            {[
              { label: "プライバシーポリシー", slug: "privacy-policy" },
              { label: "利用規約", slug: "terms-of-service" },
              { label: "配送について", slug: "shipping" },
            ].map((link, i) => (
              <Link key={i} to={`/policies/${link.slug}`} className="text-[10px] tracking-wider text-neutral-500 hover:text-neutral-900 transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CelluLiftJPPage;
