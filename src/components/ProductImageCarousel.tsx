import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ProductCarouselPhoto = { src: string; alt: string };

/**
 * One main photo at a time, with swipe, previous/next, and a single row of small thumbnails.
 * Photo order and alt text are preserved.
 */
export function ProductImageCarousel({
  photos,
  className,
  imageClassName = 'h-full w-full object-contain',
}: {
  photos: ProductCarouselPhoto[];
  className?: string;
  imageClassName?: string;
}) {
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);
  const count = photos.length;
  const index = count === 0 ? 0 : Math.min(active, count - 1);
  const photo = photos[index];
  const go = (step: number) => setActive((current) => (current + step + count) % count);

  if (!photo) return null;

  return (
    <div className={cn('min-w-0 w-full max-w-full', className)}>
      <div
        className="relative aspect-square overflow-hidden rounded-xl bg-secondary"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientX;
          const start = touchStart.current;
          touchStart.current = null;
          if (start == null || end == null || Math.abs(end - start) < 40) return;
          go(end < start ? 1 : -1);
        }}
      >
        <img src={photo.src} alt={photo.alt} className={imageClassName} />
        {count > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {photos.map((item, i) => (
            <button
              key={`${item.src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View photo ${i + 1}: ${item.alt}`}
              aria-pressed={i === index}
              className={cn(
                'h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 bg-secondary',
                i === index ? 'border-foreground' : 'border-transparent',
              )}
            >
              <img src={item.src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
