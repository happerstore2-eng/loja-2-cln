import { Rocket, Footprints, Zap } from "lucide-react";
import blackChrome from "@/assets/mnd001/black-chrome-1.webp";
import solarRed from "@/assets/mnd001/solar-red-1.webp";
import smokeGrey from "@/assets/mnd001/smoke-grey-1.webp";

const features = [
  {
    icon: Rocket,
    badge: "NEW RELEASE",
    image: "https://sneakerpolitics.com/cdn/shop/articles/NIKE_MIND_1X1_adf020ad-c852-4ccc-a8e1-cd8d5f74811a.jpg?v=1767901225&width=480",
    points: [
      "🔥 One of the newest standout drops at Panthari",
      "Clean futuristic look",
      "Easy to style for everyday wear",
    ],
    footer: "Fresh launch · Limited stock available",
  },
  {
    icon: Footprints,
    badge: "ALL-DAY COMFORT",
    image: "https://static.nike.com/a/images/f_auto/dpr_1.0,cs_srgb/w_1824,c_limit/f375f792-b622-4b42-ad2d-3fcb440c1434/nike-mind.jpg",
    points: [
      "👟 Lightweight feel for daily use",
      "Soft, comfortable step",
      "Designed to keep you moving in comfort from day to night",
    ],
    footer: "Style + comfort in one pair",
  },
  {
    icon: Zap,
    badge: "LIMITED LAUNCH OFFER",
    image: "https://i.ytimg.com/vi/f2CL1HUl4vU/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLDYotyhkiuDDeT-CATFhv9TBDqGZg",
    points: [
      "⚡ Be among the first to wear the Nike Mind 001",
      "Exclusive early access release",
      "Limited pairs available worldwide",
    ],
    footer: "Early access · While stock lasts",
  },
];

export const MindInfoSection = () => (
  <section className="py-16 lg:py-24">
    {/* Header */}
    <div className="text-center mb-4">
      <div className="w-12 h-[2px] bg-foreground mx-auto mb-6" />
      <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight font-extrabold leading-tight">
        🚀 NIKE MIND 001 · <span className="text-muted-foreground">JUST DROPPED AT PANTHARI</span>
      </h2>
      <p className="text-muted-foreground text-sm sm:text-base mt-2 font-medium">
        Get Yours Today While Stock Lasts
      </p>
    </div>

    <p className="text-center text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
      Meet the new Nike Mind 001 — a fresh release built for everyday comfort,
      clean style, and lightweight performance.
    </p>

    {/* Feature cards */}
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

    {/* CTA block */}
    <div className="bg-secondary rounded-3xl p-8 sm:p-12 text-center space-y-5 max-w-4xl mx-auto">
      <p className="text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground flex items-center justify-center gap-2">
        ⏳ Limited launch stock. Once sold out, this drop may not return.
      </p>
      <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
        Step into the new Nike Mind 001 with the comfort, style, and modern look everyone wants.
      </p>
      <p className="text-xs font-bold uppercase tracking-wider">
        Secure your pair today at Panthari before this release sells out.
      </p>
    </div>
  </section>
);
