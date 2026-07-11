import { useReviewOverrides } from "@/hooks/useReviewOverrides";

/**
 * Renders a "Photo Reviews" section for bag pages that don't have hardcoded photos.
 * Only renders slots that have an override uploaded via /admin-reviews.
 */
export function PhotoReviewsSection({
  productKey,
  slots = 6,
  title = "Photo Reviews",
}: {
  productKey: string;
  slots?: number;
  title?: string;
}) {
  const images = useReviewOverrides(productKey, new Array(slots).fill(""));
  const present = images.map((url, i) => ({ url, i })).filter((x) => x.url);
  if (present.length === 0) return null;

  return (
    <section className="py-10 px-4 border-t border-border">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{title}</p>
          <span className="text-xs text-muted-foreground">4.9/5</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {present.map((p) => (
            <img
              key={p.i}
              src={p.url}
              alt={`Customer review ${p.i + 1}`}
              className="w-full aspect-square object-cover rounded-lg"
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
