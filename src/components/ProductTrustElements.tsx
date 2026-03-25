import { useState } from "react";
import { Ruler } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Estimated delivery date: ~7 days from now */
function getEstimatedDelivery(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

export const TrustpilotBadge = () => (
  <div className="rounded-lg bg-secondary px-4 py-3 flex flex-col items-center justify-center text-center">
    <span className="text-foreground text-sm leading-snug">
      <b>4.9</b> / 5 based on <u><b>2,583 reviews.</b></u> Rated 5 stars.
    </span>
    <img
      src="https://upload.wikimedia.org/wikipedia/commons/7/78/Trustpilot_Logo_%282022%29.svg"
      alt="Trustpilot Logo"
      className="w-[90px] mt-0.5 mb-1"
      loading="lazy"
    />
  </div>
);

export const StockStatus = () => (
  <div className="flex items-center gap-2">
    <span className="relative flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
    </span>
    <span className="text-sm text-muted-foreground">
      In Stock, Order Today To Receive It By <strong>{getEstimatedDelivery()}</strong>
    </span>
  </div>
);

const sizeData = [
  { us: "4", uk: "3", eu: "36", cm: "22" },
  { us: "5", uk: "4", eu: "37.5", cm: "23" },
  { us: "6", uk: "5", eu: "38.5", cm: "24" },
  { us: "7", uk: "6", eu: "40", cm: "25" },
  { us: "8", uk: "7", eu: "41", cm: "26" },
  { us: "9", uk: "8", eu: "42.5", cm: "27" },
  { us: "10", uk: "9", eu: "44", cm: "28" },
  { us: "11", uk: "10", eu: "45", cm: "29" },
  { us: "12", uk: "11", eu: "46", cm: "30" },
];

export const SizeGuideButton = () => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2">
          <Ruler className="h-3.5 w-3.5" />
          Size Guide
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl tracking-tight">Size Guide</DialogTitle>
        </DialogHeader>
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 px-3 text-left font-semibold text-xs uppercase tracking-wider">US</th>
                <th className="py-2 px-3 text-left font-semibold text-xs uppercase tracking-wider">UK</th>
                <th className="py-2 px-3 text-left font-semibold text-xs uppercase tracking-wider">EU</th>
                <th className="py-2 px-3 text-left font-semibold text-xs uppercase tracking-wider">CM</th>
              </tr>
            </thead>
            <tbody>
              {sizeData.map((row) => (
                <tr key={row.us} className="border-b border-border/50">
                  <td className="py-2 px-3">{row.us}</td>
                  <td className="py-2 px-3">{row.uk}</td>
                  <td className="py-2 px-3">{row.eu}</td>
                  <td className="py-2 px-3">{row.cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
};
