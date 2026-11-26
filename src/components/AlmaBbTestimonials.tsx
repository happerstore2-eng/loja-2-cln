import { useState } from "react";
import { ALMA_BB_REVIEWS } from "@/lib/almaBbReviews";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const REVIEW_TIMES = ["2 days ago", "3 days ago", "5 days ago", "1 week ago", "1 week ago", "2 weeks ago", "2 weeks ago", "3 weeks ago", "1 month ago"];

export function AlmaBbTestimonials() {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  return (
    <section id="alma-bb-testimonials" aria-labelledby="alma-bb-testimonials-title" className="bg-secondary/40 py-12 lg:py-20">
      <div className="container mx-auto max-w-3xl px-4 lg:px-8">
        <div className="text-center">
          <p className="text-xs uppercase text-muted-foreground">Alma BB</p>
          <h2 id="alma-bb-testimonials-title" className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl">What our customers say</h2>
        </div>

        <div aria-label="Alma BB testimonials" className="mt-8 flex flex-col gap-4">
          {ALMA_BB_REVIEWS.map((review, i) => (
            <article key={review.name} className="overflow-hidden rounded-3xl border border-border bg-background p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold" data-no-translate>{review.name}</h3>
                <span className="shrink-0 text-[11px] text-muted-foreground">{review.time ?? REVIEW_TIMES[i % REVIEW_TIMES.length]}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-sm tracking-tight text-amber-500" aria-label="5 stars">★★★★★</p>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-green-700">Verified Purchase</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">“{review.text}”</p>
              {review.image && (
                <Button variant="ghost" aria-label={`View photo from ${review.name}`} onClick={() => setSelectedPhoto(review.image ?? null)} className="mt-3 h-auto w-full overflow-hidden rounded-2xl p-0">
                  <img src={review.image} alt={`Alma BB — ${review.name}`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                </Button>
              )}
            </article>
          ))}
        </div>
      </div>

      <Dialog open={selectedPhoto !== null} onOpenChange={(open) => { if (!open) setSelectedPhoto(null); }}>
        <DialogContent className="max-w-2xl p-4">
          <DialogTitle className="sr-only">Alma BB unboxing</DialogTitle>
          {selectedPhoto && <img src={selectedPhoto} alt="Alma BB unboxing" className="max-h-[80dvh] w-full object-contain" />}
        </DialogContent>
      </Dialog>
    </section>
  );
}