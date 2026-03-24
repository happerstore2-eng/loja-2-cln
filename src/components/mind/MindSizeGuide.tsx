import { useState } from "react";
import { X, Ruler } from "lucide-react";

export const MindSizeGuide = () => {
  const [open, setOpen] = useState(false);

  const sizes = [
    { us: "4", uk: "3", eu: "36", cm: "22" },
    { us: "5", uk: "4", eu: "37.5", cm: "23" },
    { us: "6", uk: "5", eu: "38.5", cm: "24" },
    { us: "7", uk: "6", eu: "40", cm: "25" },
    { us: "8", uk: "7", eu: "41", cm: "26" },
    { us: "9", uk: "8", eu: "42.5", cm: "27" },
    { us: "10", uk: "9", eu: "43", cm: "27.5" },
    { us: "11", uk: "10", eu: "44.5", cm: "28.5" },
    { us: "12", uk: "11", eu: "46", cm: "29.5" },
  ];

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-foreground text-sm font-bold uppercase tracking-wider hover:bg-foreground hover:text-background transition-all"
      >
        <Ruler className="w-4 h-4" />
        Size Guide
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-card rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div>
                <h3 className="text-lg font-bold tracking-tight">Size Guide</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Nike Mind 001 — Unisex Sizing</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Table */}
            <div className="p-6">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-secondary">
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">US</th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">UK</th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">EU</th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">CM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizes.map((s, i) => (
                      <tr key={i} className={`border-t border-border ${i % 2 === 0 ? "" : "bg-secondary/50"}`}>
                        <td className="px-4 py-3 font-semibold">{s.us}</td>
                        <td className="px-4 py-3">{s.uk}</td>
                        <td className="px-4 py-3">{s.eu}</td>
                        <td className="px-4 py-3">{s.cm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Tips */}
              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3 p-4 rounded-xl bg-secondary">
                  <span className="text-lg">📏</span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1">How to Measure</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Stand on a piece of paper and trace your foot. Measure from heel to longest toe in cm.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 rounded-xl bg-secondary">
                  <span className="text-lg">💡</span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider mb-1">Pro Tip</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      If you're between sizes, we recommend going half a size up for the best fit.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
