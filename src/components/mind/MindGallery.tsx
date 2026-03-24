import { externalProducts } from "@/data/externalProducts";

export const MindGallery = () => {
  const allImages = externalProducts.flatMap((p) =>
    p.images.map((img, i) => ({ src: img, alt: `${p.title} - ${i + 1}` }))
  );

  // Double for seamless infinite scroll
  const images = [...allImages, ...allImages];

  return (
    <section className="py-16 lg:py-24 overflow-hidden">
      <div className="relative w-full overflow-hidden">
        <div
          className="flex gap-4 animate-scroll-gallery"
          style={{ width: `${images.length * 280}px` }}
        >
          {images.map((img, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-64 h-64 sm:w-72 sm:h-72 rounded-2xl overflow-hidden bg-secondary"
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
