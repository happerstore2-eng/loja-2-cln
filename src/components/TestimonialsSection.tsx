const testimonials = [
  { name: "Marcus T.", quote: "Panthari is my go-to for sneakers. The curation is on point and shipping is always fast. Every pair I've ordered has been flawless." },
  { name: "Sarah L.", quote: "I've been shopping here for months. The quality and selection are unmatched — it feels like a premium boutique experience online." },
  { name: "Jay R.", quote: "Clean website, clean sneakers, clean service. Panthari just gets it. Best sneaker shopping experience I've had." },
];

export const TestimonialsSection = () => {
  return (
    <section className="bg-secondary py-16 lg:py-24">
      <div className="container mx-auto px-4 lg:px-8">
        <h2 className="font-display text-4xl lg:text-5xl tracking-tight mb-10 text-center">WHAT OUR CUSTOMERS SAY</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-background p-8 border border-border">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-foreground">★</span>
                ))}
              </div>
              <p className="text-sm leading-relaxed mb-6 text-muted-foreground italic">"{t.quote}"</p>
              <p className="text-sm font-semibold uppercase tracking-[0.1em]">— {t.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
