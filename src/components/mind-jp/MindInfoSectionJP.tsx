import { Rocket, Footprints, Zap } from "lucide-react";

const infoImages = [
  "https://i.ytimg.com/vi/f2CL1HUl4vU/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLDYotyhkiuDDeT-CATFhv9TBDqGZg",
  "https://media.about.nike.com/image-downloads/444c6738-37bd-4506-9205-fd836f2b6456/nike-mind-1.jpg",
  "https://i.redd.it/o-que-acharam-do-nike-mind-001-v0-4222ex0rffcg1.png?width=1070&format=png&auto=webp&s=7e5960c152180a627502c717df5417015d3e1ec4",
];

const features = [
  {
    icon: Rocket,
    badge: "新発売",
    image: infoImages[0],
    points: [
      "🔥 Panthariの最新注目ドロップ",
      "クリーンでフューチャリスティックなルック",
      "毎日のスタイリングに最適",
    ],
    footer: "新発売 · 在庫限り",
  },
  {
    icon: Footprints,
    badge: "終日快適",
    image: infoImages[1],
    points: [
      "👟 日常使いに最適な軽量フィール",
      "ソフトで快適な履き心地",
      "朝から夜まで快適に過ごせる設計",
    ],
    footer: "スタイルと快適さを一足に",
  },
  {
    icon: Zap,
    badge: "数量限定",
    image: infoImages[2],
    points: [
      "⚡ Nike Mind 001をいち早く手に入れよう",
      "限定先行アクセスリリース",
      "世界限定数量",
    ],
    footer: "先行アクセス · 在庫なくなり次第終了",
  },
];

export const MindInfoSectionJP = () => (
  <section className="py-16 lg:py-24">
    <div className="text-center mb-4">
      <div className="w-12 h-[2px] bg-foreground mx-auto mb-6" />
      <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight font-extrabold leading-tight">
        🚀 NIKE MIND 001 · <span className="text-muted-foreground">PANTHARI限定入荷</span>
      </h2>
      <p className="text-muted-foreground text-sm sm:text-base mt-2 font-medium">
        在庫がある今日中にお買い求めください
      </p>
    </div>

    <p className="text-center text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
      新しいNike Mind 001 — 毎日の快適さ、クリーンなスタイル、
      軽量パフォーマンスのために作られた新作。
    </p>

    <div className="grid md:grid-cols-3 gap-5 mb-16 max-w-5xl mx-auto">
      {features.map((f, i) => (
        <div
          key={i}
          className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
        >
          <div className="aspect-video overflow-hidden">
            <img src={f.image} alt={f.badge} className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div className="p-6 flex flex-col gap-4 flex-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                <f.icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] bg-foreground text-background px-3 py-1 rounded-full">
                {f.badge}
              </span>
            </div>
            <ul className="space-y-2 flex-1">
              {f.points.map((p, j) => (
                <li key={j} className="text-sm text-muted-foreground leading-relaxed">{p}</li>
              ))}
            </ul>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold pt-3 border-t border-border">
              {f.footer}
            </p>
          </div>
        </div>
      ))}
    </div>

    <div className="bg-secondary rounded-3xl p-8 sm:p-12 text-center space-y-5 max-w-4xl mx-auto">
      <p className="text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground flex items-center justify-center gap-2">
        ⏳ 数量限定。売り切れ次第、再入荷の予定はありません。
      </p>
      <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
        快適さ、スタイル、モダンなルックを兼ね備えた新しいNike Mind 001を手に入れよう。
      </p>
      <p className="text-xs font-bold uppercase tracking-wider">
        売り切れる前に、今すぐPanthariでお買い求めください。
      </p>
    </div>
  </section>
);
