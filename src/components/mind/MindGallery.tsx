export const MindGallery = () => {
  const galleryImages = [
    "https://i.pinimg.com/736x/fd/63/94/fd639420af3918daa52d26f722c3f24d.jpg",
    "https://i.pinimg.com/736x/a8/2f/52/a82f520a38e470fac6dfce9efcad0655.jpg",
    "https://i.pinimg.com/736x/c7/7b/e0/c77be055ce0459743f87504389c961b9.jpg",
    "https://i.pinimg.com/736x/0e/4b/f9/0e4bf969a5a5edc2696fd11cff6f45b9.jpg",
    "https://i.pinimg.com/736x/74/19/75/741975eadf13aa4c9eecb0712fc42a78.jpg",
    "https://i.pinimg.com/736x/d4/64/5b/d4645b2c2d3ccf0d22f9550c790a53c5.jpg",
    "https://i.pinimg.com/736x/93/8c/b7/938cb762c04389c8907b15f12d783894.jpg",
  ];

  // Double for seamless infinite scroll
  const images = [...galleryImages, ...galleryImages];

  return (
    <section className="py-16 lg:py-24 overflow-hidden">
      <div className="text-center mb-10">
        <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
          Join the Panthari Community
        </h2>
        <p className="text-muted-foreground mt-2 text-sm sm:text-base">
          See how others are rocking the Nike Mind 001.
        </p>
      </div>
      <div className="relative w-full overflow-hidden">
        <div
          className="flex gap-4 animate-scroll-gallery"
          style={{ width: `${images.length * 280}px` }}
        >
          {images.map((src, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-64 h-64 sm:w-72 sm:h-72 rounded-2xl overflow-hidden bg-secondary"
            >
              <img
                src={src}
                alt={`Panthari community - ${(i % galleryImages.length) + 1}`}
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
