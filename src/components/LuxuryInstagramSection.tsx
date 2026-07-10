import { Instagram } from "lucide-react";
import post1 from "@/assets/instagram-luxury/post-1.png.asset.json";
import post2 from "@/assets/instagram-luxury/post-2.png.asset.json";
import post3 from "@/assets/instagram-luxury/post-3.png.asset.json";
import post4 from "@/assets/instagram-luxury/post-4.png.asset.json";
import post5 from "@/assets/instagram-luxury/post-5.png.asset.json";
import post6 from "@/assets/instagram-luxury/post-6.png.asset.json";
import post7 from "@/assets/instagram-luxury/post-7.png.asset.json";
import post8 from "@/assets/instagram-luxury/post-8.png.asset.json";
import post9 from "@/assets/instagram-luxury/post-9.png.asset.json";
import post10 from "@/assets/instagram-luxury/post-10.png.asset.json";

const IG_URL = "https://www.instagram.com/panthari.luxury/";
const posts = [post1, post2, post3, post4, post5, post6, post7, post8, post9, post10].map((p) => p.url);
// duplicate for seamless marquee loop
const loop = [...posts, ...posts];

export const LuxuryInstagramSection = () => {
  return (
    <section className="py-12 lg:py-16 bg-white overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">Community</p>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl mt-2 leading-tight">
          Over 100,000 happy customers
        </h2>
        <a
          href={IG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 mt-3 text-xs sm:text-sm text-neutral-700 hover:text-black transition"
        >
          <Instagram className="w-4 h-4" />
          <span className="tracking-[0.15em]">@panthari.luxury</span>
        </a>
      </div>

      <div className="relative mt-8 w-full">
        <div
          className="flex gap-3 sm:gap-4 animate-scroll-gallery"
          style={{ width: `${loop.length * 148}px` }}
        >
          {loop.map((src, i) => (
            <a
              key={i}
              href={IG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative shrink-0 w-[132px] sm:w-[150px] aspect-[9/16] rounded-[22px] overflow-hidden bg-neutral-100 shadow-sm ring-1 ring-black/5"
              aria-label="View on Instagram"
            >
              <img
                src={src}
                alt={`@panthari.luxury post ${(i % posts.length) + 1}`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/85 backdrop-blur flex items-center justify-center">
                <Instagram className="w-2.5 h-2.5 text-black" />
              </div>
            </a>
          ))}
        </div>
      </div>

      <div className="text-center mt-6">
        <a
          href={IG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border border-black px-6 py-2.5 rounded-full text-[10px] uppercase tracking-[0.3em] hover:bg-black hover:text-white transition"
        >
          <Instagram className="w-3.5 h-3.5" /> Follow us
        </a>
      </div>
    </section>
  );
};

export default LuxuryInstagramSection;
