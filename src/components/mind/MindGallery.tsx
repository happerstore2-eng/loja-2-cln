export const MindGallery = () => {
  const galleryImages = [
    "https://i.pinimg.com/736x/18/c4/65/18c46511983a406afd76db499dd41896.jpg",
    "https://i.pinimg.com/1200x/14/b3/a8/14b3a8cc786af79eb1205ae1ae4b1cee.jpg",
    "https://i.pinimg.com/1200x/e7/5f/7c/e75f7c303e6d6a592fdf6c6a5523abe3.jpg",
    "https://i.pinimg.com/1200x/19/9e/c9/199ec94c2ee465d6aef0d3588720fb5d.jpg",
    "https://i.pinimg.com/736x/72/64/ea/7264ea0741637e47af498e0e6c6d42ba.jpg",
    "https://i.pinimg.com/1200x/0d/2e/82/0d2e82e5aa1ce471b498cf9c5e3b3970.jpg",
    "https://i.pinimg.com/1200x/e2/47/88/e24788d42e4eff0fdf6503a44f2b851c.jpg",
    "https://i.pinimg.com/736x/d2/42/e0/d242e04e56d8f91e6e2c3a51cff0c5a0.jpg",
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
