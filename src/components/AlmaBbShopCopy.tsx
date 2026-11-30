import { RotateCcw, Ruler, ShieldCheck, Truck } from "lucide-react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";

const DETAILS = [
  "Structured dome silhouette with a zip closure",
  "Monogram-style coated canvas and leather trim",
  "Gold-tone hardware",
  "Top handles and a removable shoulder strap",
  "Lined interior",
];

export function AlmaBbShopCopy() {
  return (
    <>
      <section className="py-12 lg:py-20">
        <div className="container mx-auto max-w-3xl px-4 text-center lg:px-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.1] sm:text-4xl lg:text-5xl">A structured dome for every day</h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A compact dome bag in monogram-style coated canvas, finished with leather trim and gold-tone hardware. The shape stays structured, the strap comes off when you want to carry it by the handles, and the zip keeps the lined interior closed.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Sized to sit at the shoulder or in the hand, from a morning out to dinner.
          </p>
          <p className="mt-10 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Why you'll love it</p>
          <ul className="mt-4 inline-block space-y-2.5 text-left text-sm text-muted-foreground sm:text-base">
            {DETAILS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Dimensions</p>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Ruler className="h-4 w-4" />
            23.5 × 17.5 × 11.5 cm · 9.3 × 6.9 × 4.5 in
          </p>
        </div>
      </section>

      <section className="container mx-auto max-w-3xl px-4 py-10 lg:px-8 lg:py-16">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Truck, title: <FreeLocalShipping />, detail: "Ships within 24 hours with full tracking. Delivery in 5–7 business days." },
            { icon: RotateCcw, title: "30-Day Free Returns", detail: "Not in love? Send it back for a full refund." },
            { icon: ShieldCheck, title: "Quality Guarantee", detail: "Every bag is inspected before it ships." },
          ].map((item) => (
            <div key={item.detail} className="rounded-2xl bg-secondary/40 p-4 text-center">
              <item.icon className="mx-auto mb-2 h-5 w-5" />
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
