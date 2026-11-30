import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";

const DETAILS = [
  "Structured dome silhouette on a firm base",
  "Carry it by the top handles, or across the body on the removable strap",
  "Double-zip closure",
  "Gold-tone padlock and key-bell hardware",
  "Monogram-style coated canvas with leather trim",
];

export function AlmaBbShopCopy() {
  return (
    <>
      <section className="py-12 lg:py-20">
        <div className="container mx-auto max-w-3xl px-4 text-center lg:px-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.1] sm:text-4xl lg:text-5xl">From the hand to the shoulder</h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            The dome keeps its shape on a structured base. Hold it by the top handles, or clip on the strap and wear it across the body. A double zip closes the lined interior.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Gold-tone hardware finishes the front: a padlock and a key bell, set against monogram-style coated canvas and leather trim. Morning coffee to evening, it moves with you.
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
