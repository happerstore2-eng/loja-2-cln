import { useState } from 'react';
import { Star, X } from 'lucide-react';
import { NINJA_CUSTOMER_PHOTOS, NINJA_ORDER_COUNT, NINJA_REVIEWS, ninjaReviewSummary } from '@/lib/ninjaCookerReviews';

const PAGE = 6;

function Stars({ value, className = 'h-3.5 w-3.5' }: { value: number; className?: string }) {
  return <span className="flex text-review-star" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${className} ${i < Math.round(value) ? 'fill-current' : 'opacity-30'}`} />)}
  </span>;
}

const orders = NINJA_ORDER_COUNT.toLocaleString('en-US');

/** Compact rating line used next to the product title. */
export function NinjaRatingLine() {
  const { average, total } = ninjaReviewSummary();
  return <a href="#ninja-reviews" className="mt-2 inline-flex flex-wrap items-center gap-2 text-xs">
    <Stars value={average} />
    <span className="font-semibold">{average.toFixed(1)}</span>
    <span className="text-muted-foreground underline underline-offset-2">{total} reviews</span>
    <span className="text-muted-foreground">· {orders} orders</span>
  </a>;
}

export function NinjaReviewsSection() {
  const [shown, setShown] = useState(PAGE);
  const [zoom, setZoom] = useState<string | null>(null);
  const { average, total, breakdown } = ninjaReviewSummary();

  return <section id="ninja-reviews" className="scroll-mt-4 bg-secondary py-12 lg:py-16">
    <div className="mx-auto max-w-3xl px-4">
      <div className="text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{orders} orders</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Customer Reviews</h2>
      </div>

      <div className="mt-8 grid items-center gap-6 rounded-3xl bg-background p-5 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-6">
        <div className="text-center">
          <p className="font-serif text-5xl leading-none">{average.toFixed(1)}</p>
          <div className="mt-2 flex justify-center"><Stars value={average} className="h-4 w-4" /></div>
          <p className="mt-2 text-xs text-muted-foreground">Based on {total} reviews</p>
        </div>
        <ul className="space-y-1.5">
          {breakdown.map((count, i) => <li key={i} className="flex items-center gap-2 text-xs">
            <span className="w-3 text-right font-semibold">{5 - i}</span>
            <Star className="h-3 w-3 fill-current text-review-star" />
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary"><span className="block h-full rounded-full bg-review-star" style={{ width: `${total ? (count / total) * 100 : 0}%` }} /></span>
            <span className="w-6 text-right text-muted-foreground">{count}</span>
          </li>)}
        </ul>
      </div>

      {NINJA_CUSTOMER_PHOTOS.length > 0 && <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-wider">Customer photos</p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {NINJA_CUSTOMER_PHOTOS.map((src, i) => <button key={src} type="button" onClick={() => setZoom(src)} aria-label={`Open customer photo ${i + 1}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-background">
            <img src={src} alt={`Customer photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
          </button>)}
        </div>
      </div>}

      <div className="mt-6 divide-y divide-border border-y border-border">
        {NINJA_REVIEWS.slice(0, shown).map((r) => <article key={r.id} className="py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background text-sm font-semibold">{r.name.charAt(0).toUpperCase()}</span>
              <div>
                <p className="text-sm font-semibold" data-no-translate>{r.name}</p>
                <Stars value={r.rating} className="h-3 w-3" />
              </div>
            </div>
            <span className="shrink-0 text-[11px] text-muted-foreground">{r.date}</span>
          </div>
          <h3 className="mt-3 text-sm font-semibold">{r.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-foreground/80">{r.body}</p>
        </article>)}
      </div>

      {shown < NINJA_REVIEWS.length && <div className="mt-6 text-center">
        <button type="button" onClick={() => setShown(shown + PAGE)} className="rounded-full border-2 border-foreground px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em]">Show more reviews</button>
      </div>}
    </div>

    {zoom && <div role="dialog" aria-modal="true" aria-label="Customer photo" onClick={() => setZoom(null)} className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/90 p-4">
      <button type="button" aria-label="Close photo" onClick={() => setZoom(null)} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground"><X className="h-5 w-5" /></button>
      <img src={zoom} alt="Customer photo" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
    </div>}
  </section>;
}
