import { externalProducts } from "@/data/externalProducts";

const swatches: Record<string, string> = {
  "mnd-001-geode-teal": "#2dd4bf",
  "mnd-001-blue": "#1e3a8a",
  "mnd-001-white": "#ffffff",
  "mnd-001-black-chrome": "#1a1a1a",
  "mnd-001-light-smoke-grey": "#c7c7c7",
  "mnd-001-solar-red": "#ef4444",
};

export const MindColorFilter = () => {
  return (
    <div className="flex flex-col items-center gap-4 mb-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        Available Colorways
      </span>
      <div className="flex flex-wrap justify-center gap-2.5">
        {externalProducts.map((p) => (
          <a
            key={p.handle}
            href={`#${p.handle}`}
            className="group flex items-center gap-2 bg-card border border-border rounded-full pl-1.5 pr-4 py-1.5 hover:border-foreground hover:-translate-y-0.5 transition-all shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
          >
            <span
              className="w-7 h-7 rounded-full border-2 border-background ring-1 ring-border"
              style={{ backgroundColor: swatches[p.handle] || "#888" }}
            />
            <span className="text-xs font-bold">{p.title.replace("Mind 001 ", "")}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
