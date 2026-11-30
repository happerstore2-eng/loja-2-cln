import { useState } from "react";
import { Star } from "lucide-react";
import { ALMA_BB_REVIEWS } from "@/lib/almaBbReviews";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const REVIEW_TIMES = ["2 days ago", "3 days ago", "5 days ago", "1 week ago", "1 week ago", "2 weeks ago", "2 weeks ago", "3 weeks ago", "1 month ago"];

type Review = (typeof ALMA_BB_REVIEWS)[number];

function reviewTime(review: Review, index: number) {
  return review.time ?? REVIEW_TIMES[index % REVIEW_TIMES.length];
}

export function AlmaBbTestimonials({ layout = "stack" }: { layout?: "stack" | "paired" }) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const photoReviews = ALMA_BB_REVIEWS.filter((review) => review.image);
  const textReviews = ALMA_BB_REVIEWS.filter((review) => !review.image);

  return (
    <section id="alma-bb-testimonials" aria-labelledby="alma-bb-testimonials-title" className={`bg-secondary/40 py-12 lg:py-20 ${layout === "paired" ? "" : ""}`}>
      <div className={`container mx-auto px-4 lg:px-8 ${layout === "paired" ? "max-w-3xl" : "max-w-3xl"}`}>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{layout === "paired" ? "Real Customers · Real Photos" : "Alma BB"}</p>
          <h2 id="alma-bb-testimonials-title" className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">
            {layout === "paired" ? "Loved by thousands" : "What our customers say"}
          </h2>
          {layout === "paired" && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 5,728 reviews</span>
            </div>
          )}
        </div>

        {layout === "paired" ? (
          <>
            <div className="mt-8 overflow-hidden">
              <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-0 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Alma BB photo reviews">
                {photoReviews.map((review, i) => (
                  <article key={review.name} className="w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl border border-border bg-background shadow-sm sm:w-[46%]">
                    <Button variant="ghost" aria-label={`View photo from ${review.name}`} onClick={() => setSelectedPhoto(review.image ?? null)} className="h-auto w-full rounded-none p-0">
                      <img src={review.image} alt={`Alma BB — ${review.name}`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                    </Button>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold" data-no-translate>{review.name}</h3>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{reviewTime(review, i)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <p className="text-sm tracking-tight text-amber-500" aria-label="5 stars">★★★★★</p>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-green-700">Verified Purchase</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">“{review.text}”</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div className="mt-12">
              <p className="text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">More Reviews</p>
              <h3 className="mt-2 text-center font-serif text-2xl sm:text-3xl">Thousands more love it too</h3>
              <div className="mt-6 overflow-hidden">
                <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Alma BB reviews">
                  {textReviews.map((review, i) => (
                    <article key={review.name} className="w-[75%] shrink-0 snap-start rounded-2xl border border-border bg-background p-4 sm:w-[40%]">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold" data-no-translate>{review.name}</h3>
                        <span className="shrink-0 text-[10px] text-muted-foreground">{reviewTime(review, i + photoReviews.length)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <p className="text-xs tracking-tight text-amber-500" aria-label="5 stars">★★★★★</p>
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-green-700">Verified</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">“{review.text}”</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div aria-label="Alma BB testimonials" className="mt-8 flex flex-col gap-4">
            {ALMA_BB_REVIEWS.map((review, i) => (
              <article key={review.name} className="overflow-hidden rounded-3xl border border-border bg-background p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold" data-no-translate>{review.name}</h3>
                  <span className="shrink-0 text-[11px] text-muted-foreground">{reviewTime(review, i)}</span>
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
        )}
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
