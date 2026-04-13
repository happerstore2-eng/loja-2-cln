const customerReviews = [
  {
    name: "田中 健太",
    time: "3日前",
    text: "Nike 001を主に履き心地で購入しましたが、期待を大幅に上回りました。長時間立ちっぱなしの日でも違いは歴然 —",
    highlight: "サポート力が高く、疲れにくく、歩きやすい。",
    image: "https://i.pinimg.com/736x/18/c4/65/18c46511983a406afd76db499dd41896.jpg",
  },
  {
    name: "佐藤 大輔",
    time: "1週間前",
    text: "サイズが売り切れるのが怖くて先行販売に参加しました。最初から最後までスムーズなプロセス —",
    highlight: "素早いチェックアウトと明確な配送状況。",
    image: "https://i.pinimg.com/1200x/14/b3/a8/14b3a8cc786af79eb1205ae1ae4b1cee.jpg",
  },
  {
    name: "鈴木 美咲",
    time: "2週間前",
    text: "最初はシルエットに惹かれましたが、実際に履いてみて本当に際立ったのは快適さでした。",
    highlight: "クッション性が高く、終日快適に履ける。",
    image: "https://i.pinimg.com/1200x/e7/5f/7c/e75f7c303e6d6a592fdf6c6a5523abe3.jpg",
  },
  {
    name: "伊藤 拓也",
    time: "3週間前",
    text: "スマートウォッチの特典が付いているとは知りませんでした。Nike 001は履き心地だけでも十分価値がありました —",
    highlight: "おまけのおかげでさらにお得な買い物になりました。",
    image: "https://i.pinimg.com/1200x/19/9e/c9/199ec94c2ee465d6aef0d3588720fb5d.jpg",
  },
];

export const MindReviewsJP = () => (
  <section className="py-16 lg:py-24">
    <div className="text-center mb-10">
      <div className="w-12 h-[2px] bg-foreground mx-auto mb-6" />
      <h2 className="font-display text-3xl sm:text-4xl tracking-tight font-extrabold mb-3">
        お客様の声
      </h2>
      <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
        Panthariを通じてNike 001を手に入れたお客様の実際の体験。
      </p>
    </div>

    <div className="grid sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
      {customerReviews.map((r, i) => (
        <div
          key={i}
          className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-shadow flex flex-col"
        >
          <div className="p-6 space-y-4 flex-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-bold">
                  {r.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold">{r.name}</p>
                  <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                </div>
              </div>
              <span className="text-[11px] text-muted-foreground font-medium">{r.time}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              「{r.text} <strong className="text-foreground">{r.highlight}</strong>」
            </p>
          </div>
          <div className="w-full aspect-[16/10] overflow-hidden">
            <img
              src={r.image}
              alt={`${r.name}様 Nike 001着用`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      ))}
    </div>
  </section>
);
