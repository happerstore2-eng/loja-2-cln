import blackHero from "@/assets/chanel25black/bag-hero-new.png.asset.json";
import blackMain from "@/assets/chanel25black/bag-main.png.asset.json";
import black1 from "@/assets/chanel25black/bag-1.png";
import black4 from "@/assets/chanel25black/bag-4.png";
import whiteMain from "@/assets/chanel25white/bag-main.png.asset.json";
import white2 from "@/assets/chanel25white/bag-2.png.asset.json";
import white3 from "@/assets/chanel25white/bag-3.png.asset.json";
import white4 from "@/assets/chanel25white/bag-4.png.asset.json";
import silverMain from "@/assets/chanel25silver/bag-main.png.asset.json";
import silver2 from "@/assets/chanel25silver/bag-2.png.asset.json";
import silver3 from "@/assets/chanel25silver/bag-3.png.asset.json";
import burgundyMain from "@/assets/chanel25burgundy/bag-main.png.asset.json";
import burgundy2 from "@/assets/chanel25burgundy/bag-2.png.asset.json";
import burgundy3 from "@/assets/chanel25burgundy/bag-3.png.asset.json";
import burgundy4 from "@/assets/chanel25burgundy/bag-4.png.asset.json";

export const CHANEL_25_COLORS = [
  { key: "chanel-25-mini", label: "Black", path: "/chanel-25-mini", color: "#111111" },
  { key: "chanel-25-mini-white", label: "White", path: "/chanel-25-mini-white", color: "#f5f5f0" },
  { key: "chanel-25-mini-silver", label: "Silver", path: "/chanel-25-mini-silver", color: "#c0c4c8" },
  { key: "chanel-25-mini-burgundy", label: "Burgundy", path: "/chanel-25-mini-burgundy", color: "#5d1224" },
];

export const CHANEL_25_IMAGES: Record<string, string[]> = {
  "chanel-25-mini": [blackHero.url, blackMain.url, black1, black4],
  "chanel-25-mini-white": [whiteMain.url, white2.url, white3.url, white4.url],
  "chanel-25-mini-silver": [silverMain.url, silver2.url, silver3.url],
  "chanel-25-mini-burgundy": [burgundyMain.url, burgundy2.url, burgundy3.url, burgundy4.url],
};

export const CHANEL_25_NAMES: Record<string, string> = {
  "chanel-25-mini": "CHANEL 25 Mini Bag",
  "chanel-25-mini-white": "CHANEL 25 Mini · White",
  "chanel-25-mini-silver": "CHANEL 25 Mini · Silver",
  "chanel-25-mini-burgundy": "CHANEL 25 Mini · Burgundy",
};

/** Every colorway ships as the kit (bag + earrings) → use the kit variant ids. */
export const CHANEL_25_KIT_KEYS: Record<string, string> = {
  "chanel-25-mini": "chanel-25-mini-kit",
  "chanel-25-mini-white": "chanel-25-mini-white-kit",
  "chanel-25-mini-silver": "chanel-25-mini-silver-kit",
  "chanel-25-mini-burgundy": "chanel-25-mini-burgundy-kit",
};




/** Main page gallery: black shots + one shot of every other colorway */
export const CHANEL_25_MAIN_GALLERY: string[] = [
  ...CHANEL_25_IMAGES["chanel-25-mini"],
  whiteMain.url,
  silverMain.url,
  burgundyMain.url,
];

/** Thumbnail used in the color selector for each colorway */
export const CHANEL_25_SWATCH_IMAGES: Record<string, string> = {
  "chanel-25-mini": blackMain.url,
  "chanel-25-mini-white": whiteMain.url,
  "chanel-25-mini-silver": silverMain.url,
  "chanel-25-mini-burgundy": burgundyMain.url,
};


export const ChanelColorSelector = ({
  active,
  onSelect,
}: {
  active: string;
  onSelect?: (key: string) => void;
}) => {
  const current = CHANEL_25_COLORS.find((c) => c.key === active);
  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider">
        <span>Color</span>
        <span className="text-muted-foreground normal-case tracking-normal">
          {current?.label}
        </span>
      </div>
      <div className="flex flex-wrap gap-2.5 mt-3">
        {CHANEL_25_COLORS.map((c) => {
          const isActive = c.key === active;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onSelect?.(c.key)}
              aria-label={c.label}
              title={c.label}
              className={`w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 border-2 transition-all ${
                isActive
                  ? "border-foreground scale-105"
                  : "border-border hover:border-foreground/50"
              }`}
            >
              <img
                src={CHANEL_25_SWATCH_IMAGES[c.key] ?? CHANEL_25_IMAGES[c.key]?.[0]}
                alt={c.label}
                loading="lazy"
                className="w-full h-full object-contain p-0.5"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

