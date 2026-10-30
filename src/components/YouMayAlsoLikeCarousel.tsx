import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DEFAULT_BAG_IMAGE_CLASS, BAG_SURFACE, BAG_IMAGE_BLEND } from "@/lib/luxuryBagsCatalog";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { useAllBags } from "@/hooks/useAllBags";
import { formatPrice } from "@/lib/currency";
import type { LuxuryProductKey } from "@/lib/luxuryCheckout";

interface Props {
  excludeKey?: LuxuryProductKey;
  title?: string;
  eyebrow?: string;
}

export const YouMayAlsoLikeCarousel = ({
  excludeKey,
  title = "You may also like",
  eyebrow = "Discover more",
}: Props) => {
  const currency = useLiveCurrency();
  // Always show the full catalog (static + dashboard products).
  const bags = useAllBags();
  const scrollId = "you-may-also-like-scroll";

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
          <Link
            key={b.key}
            to={b.href}
            className="snap-start shrink-0 w-[180px] sm:w-[220px] group"
          >
            <div className={`aspect-square ${BAG_SURFACE} rounded-2xl overflow-hidden flex items-center justify-center`}>
              <img
                src={b.image}
                alt={b.name}
                loading="lazy"
                className={`w-full h-full ${b.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND} transition-transform duration-500 group-hover:scale-105`}
              />
            </div>
            <p className="font-serif text-sm sm:text-base leading-tight mt-3 line-clamp-2 min-h-[2.5rem]">
              {b.name}
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-sm font-semibold">{formatProductMarketPrice(b.key, b.price, currency)}</span>
              <span className="text-xs text-neutral-400 line-through">{formatPrice(b.compare, currency)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default YouMayAlsoLikeCarousel;
