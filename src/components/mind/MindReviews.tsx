const customerReviews = [
  {
    name: "James W.",
    time: "3 days ago",
    text: "I bought the Nike 001 mainly for comfort, but it genuinely exceeded expectations. After long days on my feet, the difference is clear —",
    highlight: "more support, less fatigue, and easier to walk in.",
    image: "https://i.pinimg.com/736x/18/c4/65/18c46511983a406afd76db499dd41896.jpg",
  },
  {
    name: "Daniel M.",
    time: "1 week ago",
    text: "I joined the pre-sale because I didn't want to risk missing my size. The process was smooth from start to finish —",
    highlight: "fast checkout and clear delivery updates.",
    image: "https://i.pinimg.com/1200x/14/b3/a8/14b3a8cc786af79eb1205ae1ae4b1cee.jpg",
  },
  {
    name: "Oliver R.",
    time: "2 weeks ago",
    text: "The silhouette caught my attention first, but comfort is what really stood out once I tried them on.",
    highlight: "Well cushioned and easy to wear all day.",
    image: "https://i.pinimg.com/1200x/e7/5f/7c/e75f7c303e6d6a592fdf6c6a5523abe3.jpg",
  },
  {
    name: "Ethan T.",
    time: "3 weeks ago",
    text: "I didn't even realize there was a smartwatch bonus included. The Nike 001 was already worth it for the comfort —",
    highlight: "but the extra made the purchase even better.",
    image: "https://i.pinimg.com/1200x/19/9e/c9/199ec94c2ee465d6aef0d3588720fb5d.jpg",
  },
];

export const MindReviews = () => (
  <section className="py-16 lg:py-24">
    <div className="text-center mb-10">
      <div className="w-12 h-[2px] bg-foreground mx-auto mb-6" />
      <h2 className="font-display text-3xl sm:text-4xl tracking-tight font-extrabold mb-3">
        What our customers say
      </h2>
      <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
        Real experiences from buyers who secured the Nike 001 through Panthari.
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
              "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
            </p>
          </div>
          <div className="w-full aspect-[16/10] overflow-hidden">
            <img
              src={r.image}
              alt={`Customer ${r.name} wearing Nike 001`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      ))}
    </div>
  </section>
);
