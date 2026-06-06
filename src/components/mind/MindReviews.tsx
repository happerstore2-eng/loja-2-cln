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

const extraReviews = [
  { name: "Marcus L.", time: "2 days ago", text: "Fit true to size, premium feel and the cushion is unreal." },
  { name: "Sophia K.", time: "4 days ago", text: "My feet don't hurt at the end of the day anymore. Worth every penny." },
  { name: "Lucas P.", time: "5 days ago", text: "Shipping was faster than expected. Packaging on point." },
  { name: "Aiden B.", time: "6 days ago", text: "Comfort + clean look. I already ordered a second pair." },
  { name: "Mia C.", time: "1 week ago", text: "Walked all day in NYC, zero blisters. Massage nodes really work." },
  { name: "Noah S.", time: "1 week ago", text: "The colorway looks even better in person. Compliments daily." },
  { name: "Isabella V.", time: "1 week ago", text: "I'm a nurse on 12h shifts, these saved my feet. Highly recommend." },
  { name: "Liam G.", time: "2 weeks ago", text: "Worth the hype. Fits like a glove and looks fire with anything." },
  { name: "Emma H.", time: "2 weeks ago", text: "Super lightweight. Like walking on clouds, no exaggeration." },
  { name: "Mason F.", time: "2 weeks ago", text: "Bought 2 colorways. Bundle discount was a no-brainer." },
  { name: "Ava D.", time: "2 weeks ago", text: "Customer support replied in minutes. Great brand overall." },
  { name: "Logan Y.", time: "3 weeks ago", text: "Best sneaker purchase I made this year. No regrets." },
  { name: "Charlotte N.", time: "3 weeks ago", text: "Gym, errands, dates — they go with everything." },
  { name: "Elijah Z.", time: "3 weeks ago", text: "Insole feels custom-made for my arch. Game changer." },
  { name: "Amelia O.", time: "3 weeks ago", text: "Lightweight, breathable, and the sole grip is excellent." },
  { name: "Jackson Q.", time: "1 month ago", text: "Honestly skeptical at first but completely converted now." },
  { name: "Harper E.", time: "1 month ago", text: "Look way more expensive than they are. Subtle and clean." },
  { name: "Sebastian U.", time: "1 month ago", text: "My back pain reduced after switching to these full time." },
  { name: "Evelyn A.", time: "1 month ago", text: "Easy returns process, but I kept them. Perfect fit." },
  { name: "Henry I.", time: "1 month ago", text: "Quality stitching, durable materials. Built to last." },
  { name: "Abigail J.", time: "5 weeks ago", text: "I run errands all day, my feet thank me every time." },
  { name: "Owen R.", time: "5 weeks ago", text: "Pre-sale was smooth, got my size, delivered on time." },
  { name: "Scarlett M.", time: "6 weeks ago", text: "I wore these to a wedding. Comfortable AND looked great." },
  { name: "Benjamin W.", time: "6 weeks ago", text: "Friends keep asking where I got them. 10/10." },
  { name: "Aria T.", time: "6 weeks ago", text: "Lightweight but supportive. Perfect balance." },
  { name: "Wyatt K.", time: "2 months ago", text: "Standing teacher all day — these are my new go-to." },
  { name: "Layla X.", time: "2 months ago", text: "True to size. Order your normal size with confidence." },
  { name: "Carter B.", time: "2 months ago", text: "Sole has great traction even in rain. Surprised." },
  { name: "Zoe S.", time: "2 months ago", text: "Color stays crisp after weeks of wear. Quality build." },
  { name: "Julian H.", time: "2 months ago", text: "Already planning to gift a pair to my dad. Best sneaker ever." },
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

    {/* Horizontal scrolling extra reviews */}
    <div className="mt-12 max-w-6xl mx-auto">
      <div className="flex items-center justify-between px-4 sm:px-0 mb-4">
        <h3 className="text-lg font-extrabold tracking-tight">More verified reviews</h3>
        <span className="text-xs text-muted-foreground font-medium hidden sm:block">Swipe to see more →</span>
      </div>
      <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-4 pb-4 snap-x snap-mandatory">
          {extraReviews.map((r, i) => (
            <div
              key={i}
              className="snap-start shrink-0 w-[280px] bg-card rounded-2xl border border-border p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold">
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-[13px] font-bold leading-tight">{r.name}</p>
                    <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground font-medium">{r.time}</span>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">"{r.text}"</p>
              <div className="mt-auto inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
                Verified purchase
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);
