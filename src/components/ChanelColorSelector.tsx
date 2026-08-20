import { Link } from "react-router-dom";

export const CHANEL_25_COLORS = [
  { key: "chanel-25-mini", label: "Black", path: "/chanel-25-mini", color: "#111111" },
  { key: "chanel-25-mini-g", label: "Gold", path: "/chanel-25-mini-g", color: "#c9a227" },
  { key: "chanel-25-mini-white", label: "White", path: "/chanel-25-mini-white", color: "#f5f5f0" },
  { key: "chanel-25-mini-silver", label: "Silver", path: "/chanel-25-mini-silver", color: "#c0c4c8" },
  { key: "chanel-25-mini-burgundy", label: "Burgundy", path: "/chanel-25-mini-burgundy", color: "#5d1224" },
];

export const ChanelColorSelector = ({ active }: { active: string }) => {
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
            <Link
              key={c.key}
              to={c.path}
              aria-label={c.label}
              title={c.label}
              className={`w-10 h-10 rounded-full p-[3px] border transition-all ${
                isActive
                  ? "border-foreground scale-105"
                  : "border-border hover:border-foreground/50"
              }`}
            >
              <span
                className="block w-full h-full rounded-full ring-1 ring-border"
                style={{ backgroundColor: c.color }}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
};
