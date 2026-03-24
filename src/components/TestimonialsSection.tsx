const testimonials = [
  { name: "Marcus T.", quote: "Panthari is my go-to for sneakers. The curation is on point and shipping is always fast. Every pair I've ordered has been flawless." },
  { name: "Sarah L.", quote: "I've been shopping here for months. The quality and selection are unmatched — it feels like a premium boutique experience online." },
  { name: "Jay R.", quote: "Clean website, clean sneakers, clean service. Panthari just gets it. Best sneaker shopping experience I've had." },
];

export const TestimonialsSection = () => {
  return (
    <section className="bg-secondary py-16 lg:py-24">
      <div className="container mx-auto px-4 lg:px-8">
        <h2 className="font-display text-4xl lg:text-5xl tracking-tight mb-12 text-center">WHAT OUR CUSTOMERS SAY</h2>
        <div className="grid md:grid-cols-3 gap-4 lg:gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-background p-8 rounded-2xl shadow-sm">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-foreground text-lg">★</span>
                ))}
              </div>
              <p className="text-sm leading-relaxed mb-6 text-muted-foreground">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-sm font-bold">
                  {t.name.charAt(0)}
                </div>
                <p className="text-sm font-semibold">{t.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};