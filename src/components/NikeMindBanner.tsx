import { Link } from "react-router-dom";
import bannerImg from "@/assets/banner-nike-mind.jpg";

export const NikeMindBanner = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-8 lg:py-12">
      <Link to="/nike-mind-001" className="group block relative overflow-hidden rounded-3xl">
        <img
          src={bannerImg}
          alt="Nike Mind 001 Collection - Black Chrome, Solar Red, Light Smoke Grey"
          className="w-full h-[280px] sm:h-[340px] lg:h-[420px] object-cover group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
          width={1920}
          height={800}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        {/* Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 lg:p-14">
          <span className="inline-flex w-fit items-center gap-2 bg-sale text-sale-foreground text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full mb-3">
            🔥 Exclusive Drop — 40% OFF
          </span>
          <h3 className="font-display text-3xl sm:text-4xl lg:text-6xl text-white tracking-tight leading-[0.95] mb-2">
            NIKE MIND 001
          </h3>
          <p className="text-white/70 text-sm sm:text-base max-w-md mb-4">
            3 colorways. Limited edition. From $119.
          </p>
          <span className="inline-flex w-fit bg-white text-black uppercase tracking-[0.15em] font-semibold text-xs sm:text-sm px-6 py-3 rounded-full group-hover:bg-white/90 transition-colors">
            SHOP NOW →
          </span>
        </div>
      </Link>
    </section>
  );
};