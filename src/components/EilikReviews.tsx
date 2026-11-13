import { useState } from 'react';
import { BadgeCheck, Camera, Star, X } from 'lucide-react';
import { EILIK_REVIEWS, EILIK_REVIEW_SUMMARY } from '@/lib/eilikReviews';

const PAGE = 6;

function Stars({ value, className = 'h-3.5 w-3.5' }: { value: number; className?: string }) {
  return <span className="flex text-review-star" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${className} ${i < Math.round(value) ? 'fill-current' : 'opacity-30'}`} />)}
  </span>;
}

const formatDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Compact rating line used next to the product title. */
export function EilikRatingLine() {
  const { average, total } = EILIK_REVIEW_SUMMARY;
  return <a href="#eilik-reviews" className="mt-2 inline-flex items-center gap-2 text-xs">
    <Stars value={average} />
    <span className="font-semibold">{average.toFixed(2)}</span>
    <span className="text-muted-foreground underline underline-offset-2">{total.toLocaleString('en-GB')} reviews</span>
  </a>;
}

export function EilikReviewsSection() {
  const [shown, setShown] = useState(PAGE);
  const [photosOnly, setPhotosOnly] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const { average, total, breakdown } = EILIK_REVIEW_SUMMARY;
  const list = photosOnly ? EILIK_REVIEWS.filter((r) => r.photos.length) : EILIK_REVIEWS;

  return <section id="eilik-reviews" className="scroll-mt-4 py-12 lg:py-16">
    <div className="mx-auto max-w-3xl px-4">
      <div className="text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">What owners say</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Customer Reviews</h2>
      </div>

      <div className="mt-8 grid items-center gap-6 rounded-3xl bg-secondary p-5 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-6">
        <div className="text-center">
          <p className="font-serif text-5xl leading-none">{average.toFixed(2)}</p>
          <div className="mt-2 flex justify-center"><Stars value={average} className="h-4 w-4" /></div>
          <p className="mt-2 text-xs text-muted-foreground">Based on {total.toLocaleString('en-GB')} reviews</p>
        </div>
        <ul className="space-y-1.5">
          {breakdown.map((count, i) => {
            const stars = 5 - i;
            return <li key={stars} className="flex items-center gap-2 text-xs">
              <span className="w-3 text-right font-semibold">{stars}</span>
              <Star className="h-3 w-3 fill-current text-review-star" />
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-background"><span className="block h-full rounded-full bg-review-star" style={{ width: `${(count / total) * 100}%` }} /></span>
              <span className="w-9 text-right text-muted-foreground">{count}</span>
            </li>;
          })}
        </ul>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Showing {Math.min(shown, list.length)} of {list.length} featured reviews</p>
        <button type="button" onClick={() => { setPhotosOnly(!photosOnly); setShown(PAGE); }} aria-pressed={photosOnly} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${photosOnly ? 'border-foreground bg-foreground text-background' : 'border-border'}`}>
          <Camera className="h-3.5 w-3.5" />With photos
        </button>
      </div>

      <div className="mt-4 divide-y divide-border border-y border-border">
        {list.slice(0, shown).map((r) => <article key={r.id} className="py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold">{r.name.charAt(0).toUpperCase()}</span>
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold"><span data-no-translate>{r.name}</span>{r.verified && <span className="flex items-center gap-0.5 text-[10px] font-medium uppercase tracking-wider text-checkout-soft"><BadgeCheck className="h-3.5 w-3.5" />Verified</span>}</p>
                <Stars value={r.rating} className="h-3 w-3" />
              </div>
            </div>
            <time dateTime={r.date} className="shrink-0 text-[11px] text-muted-foreground">{formatDate(r.date)}</time>
          </div>
          {r.title && <h3 className="mt-3 text-sm font-semibold">{r.title}</h3>}
          <p className="mt-1 text-sm leading-relaxed text-foreground/80">{r.body}</p>
          {r.note && <p className="mt-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">{r.note}</p>}
          {r.photos.length > 0 && <div className="mt-3 flex gap-2">
            {r.photos.map((src, i) => <button key={src} type="button" onClick={() => setZoom(src)} aria-label={`Open photo ${i + 1} from ${r.name}`} className="h-24 w-24 overflow-hidden rounded-xl bg-secondary">
              <img src={src} alt={`Eilik photo shared by ${r.name}`} loading="lazy" className="h-full w-full object-cover" />
            </button>)}
          </div>}
        </article>)}
      </div>

      {shown < list.length && <div className="mt-6 text-center">
        <button type="button" onClick={() => setShown(shown + PAGE)} className="rounded-full border-2 border-foreground px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em]">Show more reviews</button>
      </div>}
    </div>

    {zoom && <div role="dialog" aria-modal="true" aria-label="Review photo" onClick={() => setZoom(null)} className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/90 p-4">
      <button type="button" aria-label="Close photo" onClick={() => setZoom(null)} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background text-foreground"><X className="h-5 w-5" /></button>
      <img src={zoom} alt="Customer photo of Eilik" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
    </div>}
  </section>;
}
