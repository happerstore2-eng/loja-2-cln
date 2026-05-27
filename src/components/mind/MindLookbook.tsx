import { externalProducts } from "@/data/externalProducts";

export const MindLookbook = () => {
  const shots = externalProducts.flatMap((p) => p.images.slice(0, 2).map((img) => ({ img, title: p.title, handle: p.handle })));
  return (
    <section className="my-16">
      <div className="text-center mb-8">
        <span className="inline-block bg-secondary text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
          Lookbook
        </span>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          Every Step, Iconic
        </h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {shots.slice(0, 8).map((s, i) => (
          <a
            key={i}
            href={`#${s.handle}`}
            className="group relative aspect-square overflow-hidden rounded-2xl bg-secondary"
          >
            <img
              src={s.img}
              alt={s.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
              <span className="text-white text-xs font-bold">{s.title}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
