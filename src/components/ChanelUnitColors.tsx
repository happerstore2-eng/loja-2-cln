import { useEffect } from "react";
import { CHANEL_25_COLORS, CHANEL_25_IMAGES, CHANEL_25_NAMES } from "@/components/ChanelColorSelector";

/**
 * Per-unit color pickers shown when the customer buys 2+ bags.
 * Unit 1 uses the main color selector; this renders units 2..qty.
 */
export const ChanelUnitColors = ({
  qty,
  mainColor,
  extras,
  setExtras,
  setMainColor,
}: {
  qty: number;
  mainColor: string;
  extras: string[];
  setExtras: (v: string[]) => void;
  setMainColor?: (key: string) => void;
}) => {
  useEffect(() => {
    const need = Math.max(0, qty - 1);
    if (extras.length !== need) {
      const next = [...extras];
      while (next.length < need) next.push(mainColor);
      next.length = need;
      setExtras(next);
    }
  }, [qty, extras, mainColor, setExtras]);

  if (qty < 2) return null;

  const units = [mainColor, ...extras].slice(0, qty);

  return (
    <div className="mt-5 border border-border rounded-2xl p-4">
      <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
        Choose the color of each bag
      </p>

      <div className="mt-3 space-y-4">
        {units.map((unitColor, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-100 flex-shrink-0 border border-border">
              <img
                src={CHANEL_25_IMAGES[unitColor]?.[0]}
                alt={CHANEL_25_NAMES[unitColor]}
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] uppercase tracking-wider">
                Bag {i + 1}
                <span className="text-muted-foreground normal-case tracking-normal">
                  {" "}· {CHANEL_25_COLORS.find((c) => c.key === unitColor)?.label}
                </span>
              </p>
              <div className="flex flex-wrap gap-2 mt-1.5">
                {CHANEL_25_COLORS.map((c) => {
                  const isActive = c.key === unitColor;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => {
                        if (i === 0) {
                          setMainColor?.(c.key);
                          return;
                        }
                        const next = [...extras];
                        next[i - 1] = c.key;
                        setExtras(next);
                      }}
                      aria-label={c.label}
                      title={c.label}
                      className={`w-7 h-7 rounded-full p-[2px] border transition-all ${
                        isActive ? "border-foreground scale-105" : "border-border hover:border-foreground/50"
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full ring-1 ring-border"
                        style={{ backgroundColor: c.color }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
