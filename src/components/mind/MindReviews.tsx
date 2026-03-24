import { Star } from "lucide-react";

const presaleReviews = [
  {
    name: "Daniel K.",
    location: "Chicago, USA",
    quote: "Didn't have to stress about the release",
    text: "I had notifications set everywhere waiting for the Nike Mind 001 drop. Securing my pair through this pre-sale honestly removed all that pressure. Now I'm just waiting for delivery instead of worrying about stock.",
  },
  {
    name: "Marcus T.",
    location: "Miami, USA",
    quote: "Pre-sale was the smart move",
    text: "I knew demand would spike once retail opened. Getting in early just made sense. Checkout was smooth and I locked my size with no hassle.",
  },
  {
    name: "Sofia M.",
    location: "Birmingham, UK",
    quote: "The bonus made it even better",
    text: "I bought the Mind 001 mainly for the silhouette, but the smartwatch bonus was a nice extra. Didn't expect it — but it definitely added value.",
  },
];

const customerReviews = [
  {
    name: "James W.",
    time: "3 days ago",
    text: "I bought the Nike 001 mainly for comfort, but it genuinely exceeded expectations. After long days on my feet, the difference is clear — more support, less fatigue, and easier to walk in.",
  },
  {
    name: "Daniel M.",
    time: "1 week ago",
    text: "I joined the pre-sale because I didn't want to risk missing my size. The process was smooth from start to finish — fast checkout and clear delivery updates.",
  },
  {
    name: "Oliver R.",
    time: "2 weeks ago",
    text: "The silhouette caught my attention first, but comfort is what really stood out once I tried them on. Well cushioned and easy to wear all day.",
  },
  {
    name: "Ethan T.",
    time: "3 weeks ago",
    text: "I didn't even realize there was a smartwatch bonus included. The Nike 001 was already worth it for the comfort — the extra made the purchase even better.",
  },
];

const Stars = () => (
  <div className="flex gap-0.5">
    {[...Array(5)].map((_, i) => (
      <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
    ))}
  </div>
);

export const MindReviews = () => (
  <section className="py-16 lg:py-24 space-y-20">
    {/* Pre-sale reviews */}
    <div>
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground mb-2">
          Nike Mind 001 · Exclusive Pre-Sale
        </p>
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-2xl font-bold">4.9 / 5</span>
          <Stars />
        </div>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          Verified buyers who secured their Nike Mind 001 through Panthari's exclusive pre-sale.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {presaleReviews.map((r, i) => (
          <div key={i} className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <Stars />
            <p className="font-bold text-sm">{r.quote}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{r.text}</p>
            <p className="text-xs text-muted-foreground font-semibold">
              — {r.name} ({r.location})
            </p>
          </div>
        ))}
      </div>
    </div>

    {/* Customer reviews */}
    <div>
      <div className="text-center mb-10">
        <h2 className="font-display text-3xl sm:text-4xl tracking-tight mb-3">
          What our customers say
        </h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Real experiences from buyers who secured the Nike 001 through Panthari.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {customerReviews.map((r, i) => (
          <div key={i} className="bg-card rounded-2xl border border-border p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
                  {r.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold">{r.name}</p>
                  <Stars />
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">{r.time}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed italic">"{r.text}"</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
