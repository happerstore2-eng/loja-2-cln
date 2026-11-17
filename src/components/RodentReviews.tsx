import { useState } from 'react';
import { MapPin, Quote, Star } from 'lucide-react';
import { RODENT_REVIEW_AVERAGE, RODENT_REVIEW_TOTAL, RODENT_REVIEWS } from '@/lib/rodentRepellentReviews';

const PAGE = 6;
const totalReviews = RODENT_REVIEW_TOTAL.toLocaleString('en-US');

function Stars({ value, className = 'h-3.5 w-3.5' }: { value: number; className?: string }) {
  return <span className="flex text-review-star" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${className} ${i < Math.round(value) ? 'fill-current' : 'opacity-30'}`} />)}
  </span>;
}

/** Compact rating line used next to the product title. */
export function RodentRatingLine() {
  return <a href="#rodent-reviews" className="mt-2 inline-flex flex-wrap items-center gap-2 text-xs">
    <Stars value={RODENT_REVIEW_AVERAGE} />
    <span className="font-semibold" data-no-translate>{RODENT_REVIEW_AVERAGE.toFixed(1)}</span>
    <span className="text-muted-foreground underline underline-offset-2"><span data-no-translate>{totalReviews}</span> reviews</span>
  </a>;
}

export function RodentReviewsSection() {
  const [shown, setShown] = useState(PAGE);
  return <section id="rodent-reviews" className="scroll-mt-4 py-12 lg:py-16">
    <div className="mx-auto max-w-5xl px-4">
      <div className="text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">What customers say</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Customer Reviews</h2>
        <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-3xl bg-secondary px-8 py-5">
          <p className="font-serif text-5xl leading-none" data-no-translate>{RODENT_REVIEW_AVERAGE.toFixed(1)}</p>
          <div className="mt-2"><Stars value={RODENT_REVIEW_AVERAGE} className="h-4 w-4" /></div>
          <p className="mt-2 text-xs text-muted-foreground">Based on <span data-no-translate>{totalReviews}</span> reviews</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {RODENT_REVIEWS.slice(0, shown).map((r) => <article key={r.name} className="flex flex-col rounded-2xl bg-secondary p-5">
          <Quote className="h-5 w-5 text-muted-foreground/50" />
          <h3 className="mt-2 text-sm font-semibold">{r.title}</h3>
          <p className="mt-1 flex-1 text-sm leading-relaxed text-foreground/80">{r.body}</p>
          <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background text-sm font-semibold" data-no-translate>{r.name.charAt(0)}</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold" data-no-translate>{r.name}</p>
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground" data-no-translate><MapPin className="h-3 w-3 shrink-0" />{r.location}</p>
            </div>
          </div>
        </article>)}
      </div>

      {shown < RODENT_REVIEWS.length && <div className="mt-6 text-center">
        <button type="button" onClick={() => setShown(shown + PAGE)} className="rounded-full border-2 border-foreground px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em]">Show more reviews</button>
      </div>}
    </div>
  </section>;
}
