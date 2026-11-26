import { useState } from "react";
import { ALMA_BB_REVIEWS } from "@/lib/almaBbReviews";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function AlmaBbTestimonials() {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  return (
    <section id="alma-bb-testimonials" aria-labelledby="alma-bb-testimonials-title" className="bg-secondary/40 py-12 lg:py-20">
      <div className="container mx-auto max-w-3xl px-4 lg:px-8">
        <div className="text-center">
          <p className="text-xs uppercase text-muted-foreground">Alma BB</p>
          <h2 id="alma-bb-testimonials-title" className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl">What our customers say</h2>
        </div>

        <div aria-label="Alma BB testimonials" className="mt-8 flex items-start gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-3">
          {ALMA_BB_REVIEWS.map((review) => (
            <article key={review.name} className="w-[85%] shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-background sm:w-[48%]">
              {review.image && (
                <Button variant="ghost" aria-label={`View photo from ${review.name}`} onClick={() => setSelectedPhoto(review.image ?? null)} className="h-auto w-full overflow-hidden rounded-none p-0">
                  <img src={review.image} alt={`Alma BB — ${review.name}`} loading="lazy" className="aspect-[3/4] w-full object-cover" />
                </Button>
              )}
              <div className="p-5">
              <h3 className="text-sm font-bold" data-no-translate>{review.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">“{review.text}”</p>
              </div>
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