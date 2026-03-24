import { Instagram } from "lucide-react";

const INSTAGRAM_URL = "https://www.instagram.com/pantharisneakers";

const mockPosts = [
  { id: 1, gradient: "from-primary/10 to-accent" },
  { id: 2, gradient: "from-accent to-secondary" },
  { id: 3, gradient: "from-secondary to-muted" },
  { id: 4, gradient: "from-muted to-primary/10" },
  { id: 5, gradient: "from-primary/10 to-accent" },
  { id: 6, gradient: "from-accent to-secondary" },
];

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
          {mockPosts.map((post) => (
            <a
              key={post.id}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square bg-secondary rounded-lg overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${post.gradient}`} />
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
