import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WHOP_BAGS, bagDisplayName, bagBrand, bagCheckoutKey, type WhopBag } from "@/lib/whopBags";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { configuredVariantId, getActiveLuxuryConfig } from "@/lib/luxuryCheckout";

interface Props {
  excludeSlug?: string;
  title?: string;
  eyebrow?: string;
}

/** "You may also like" carousel showing the checkout-backed bag catalog. */
export const WhopBagsCarousel = ({
  excludeSlug,
  title = "You may also like",
  eyebrow = "Discover more",
}: Props) => {
  const currency = useLiveCurrency();
  const scrollId = "whop-bags-also-like";
  const [bags, setBags] = useState<WhopBag[]>([]);

  useEffect(() => {
    let cancelled = false;
    getActiveLuxuryConfig().then((cfg) => {
      if (cancelled) return;
      setBags(WHOP_BAGS.filter((bag) => (
        bag.slug !== excludeSlug && Boolean(configuredVariantId(cfg, bagCheckoutKey(bag)))
      )));
    }).catch(() => setBags([]));
    return () => { cancelled = true; };
  }, [excludeSlug]);

  if (!bags.length) return null;

  return (
    <section className="bg-white py-12 lg:py-16 border-t border-black/5">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">{eyebrow}</p>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl mt-2 leading-tight">{title}</h2>
          </div>
          <div className="hidden sm:flex gap-2">
            <button
              onClick={() => document.getElementById(scrollId)?.scrollBy({ left: -260, behavior: "smooth" })}
              className="w-9 h-9 border border-black/20 flex items-center justify-center rounded-full hover:bg-black hover:text-white transition"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => document.getElementById(scrollId)?.scrollBy({ left: 260, behavior: "smooth" })}
              className="w-9 h-9 border border-black/20 flex items-center justify-center rounded-full hover:bg-black hover:text-white transition"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        id={scrollId}
        className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide px-4 lg:px-8 pb-2"
        style={{ scrollbarWidth: "none" }}
      >
        {bags.map((b) => (
          <Link key={b.slug} to={`/w/${b.slug}`} className="snap-start shrink-0 w-[180px] sm:w-[220px] group">
            <div className="aspect-square bg-neutral-50 rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src={b.images[0]}
                alt={bagDisplayName(b)}
                loading="lazy"
                className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            {bagBrand(b) && (
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500 mt-3">{bagBrand(b)}</p>
            )}
            <p className="font-serif text-sm sm:text-base leading-tight mt-1 line-clamp-2 min-h-[2.5rem]">
              {bagDisplayName(b)}
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-sm font-semibold">{formatProductMarketPrice(bagCheckoutKey(b), b.price, currency)}</span>
              <span className="text-xs text-neutral-400 line-through">{formatPrice(b.compare, currency)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default WhopBagsCarousel;
