import { externalProducts } from "@/data/externalProducts";

export const MindGallery = () => {
  // Collect all images from all colorways
  const allImages = externalProducts.flatMap((p) =>
    p.images.map((img, i) => ({ src: img, alt: `${p.title} - ${i + 1}` }))
  );

  // Double for seamless scroll
  const images = [...allImages, ...allImages];

  return (
    <section className="py-16 lg:py-24 overflow-hidden">
      <div className="text-center mb-10">
        <h2 className="font-display text-3xl sm:text-4xl tracking-tight">Gallery</h2>
      </div>

      <div className="relative w-full overflow-hidden">
        <div className="flex gap-4 animate-scroll-gallery">
          {images.map((img, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-64 h-64 sm:w-72 sm:h-72 rounded-2xl overflow-hidden bg-secondary"
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
