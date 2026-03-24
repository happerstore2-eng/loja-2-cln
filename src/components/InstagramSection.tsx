import { Instagram } from "lucide-react";
import post1 from "@/assets/instagram/post-1.jpg";
import post2 from "@/assets/instagram/post-2.jpg";
import post3 from "@/assets/instagram/post-3.jpg";
import post4 from "@/assets/instagram/post-4.jpg";
import post5 from "@/assets/instagram/post-5.jpg";
import post6 from "@/assets/instagram/post-6.jpg";

const INSTAGRAM_URL = "https://www.instagram.com/pantharisneakers";

const posts = [post1, post2, post3, post4, post5, post6];

export const InstagramSection = () => {
  return (
    <section className="py-16 lg:py-24">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center mb-10">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 group"
          >
            <Instagram className="h-7 w-7 text-foreground group-hover:scale-110 transition-transform" />
            <h2 className="font-display text-4xl lg:text-5xl tracking-tight">
              @PANTHARISNEAKERS
            </h2>
          </a>
          <p className="text-muted-foreground mt-3 text-sm tracking-wide uppercase">
            Follow us on Instagram for drops &amp; style inspiration
          </p>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 lg:gap-3">
          {posts.map((src, i) => (
            <a
              key={i}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-lg overflow-hidden"
            >
              <img
                src={src}
                alt={`Panthari Sneakers Instagram post ${i + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                width={512}
                height={512}
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-foreground/40">
                <Instagram className="h-6 w-6 text-background" />
              </div>
            </a>
          ))}
        </div>

        <div className="text-center mt-8">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2 px-8"
          >
            <Instagram className="h-4 w-4" />
            FOLLOW US
          </a>
        </div>
      </div>
    </section>
  );
};
