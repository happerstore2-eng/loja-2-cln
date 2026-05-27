import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "How do Mind 001 sneakers fit?",
    a: "Mind 001 runs true to size. If you're between sizes, we recommend sizing up half a size for a more relaxed fit. Check our size guide for full US/UK/EU conversions.",
  },
  {
    q: "What makes the midsole different?",
    a: "Mind 001 uses a sculpted EVA midsole with signature massage nodes that stimulate pressure points underfoot. The result: a cloud-soft step-in feel with active arch support.",
  },
  {
    q: "How long does shipping take?",
    a: "Standard shipping is 5–9 business days within the US, and 7–14 business days internationally. You'll receive a tracking link as soon as your order leaves our warehouse.",
  },
  {
    q: "What's the return policy?",
    a: "We offer a 30-day risk-free trial. If they're not for you, send them back in original condition for a full refund — return shipping on us.",
  },
  {
    q: "Are Mind 001 unisex?",
    a: "Yes. All four colorways are designed as unisex sizing. Refer to the US/UK conversion in each size dropdown.",
  },
];

export const MindFAQ = () => {
  return (
    <section id="faq" className="max-w-3xl mx-auto py-16 scroll-mt-24">
      <div className="text-center mb-10">
        <span className="inline-block bg-secondary text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
          FAQ
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          Frequently Asked
        </h2>
      </div>
      <Accordion type="single" collapsible className="space-y-3">
        {faqs.map((f, i) => (
          <AccordionItem
            key={i}
            value={`item-${i}`}
            className="bg-card border border-border rounded-2xl px-5 shadow-[0_4px_12px_rgba(0,0,0,0.03)]"
          >
            <AccordionTrigger className="text-left text-[15px] font-bold hover:no-underline py-5">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-5">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
};
