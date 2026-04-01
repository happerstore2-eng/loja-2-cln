import chanelLogo from "@/assets/chanel-logo.png";

const brandLogos = [
  { src: chanelLogo, alt: "Chanel" },
  { src: "https://cdn.shopify.com/s/files/1/0871/3355/2939/files/pngwing.com_2.png?v=1765512299", alt: "Nike" },
  { src: "https://cdn.shopify.com/s/files/1/0871/3355/2939/files/on-seeklogo.png?v=1765512425", alt: "On" },
  { src: "https://cdn.shopify.com/s/files/1/0871/3355/2939/files/adidas-39.svg?v=1765726618", alt: "Adidas" },
  { src: "https://cdn.shopify.com/s/files/1/0871/3355/2939/files/cdnlogo.com_hoka.png?v=1765726852", alt: "Hoka" },
  { src: "https://cdn.shopify.com/s/files/1/0862/0166/3735/files/3_7e01796c-f3bd-48e2-b63f-e13534b99138.png?v=1764638968", alt: "New Balance" },
  { src: "https://cdn.shopify.com/s/files/1/0862/0166/3735/files/1.svg?v=1764638968", alt: "Asics" },
  { src: "https://cdn.shopify.com/s/files/1/0862/0166/3735/files/2.svg?v=1764638968", alt: "Puma" },
  { src: "https://cdn.shopify.com/s/files/1/0862/0166/3735/files/5_c98926c7-c26d-4390-a8a5-6ee1224b61c8.png?v=1764639047", alt: "Reebok" },
];

export const BrandsMarquee = () => {
  const doubled = [...brandLogos, ...brandLogos];

  return (
    <section className="py-10 lg:py-14 overflow-hidden">
      <p className="text-center text-[10px] uppercase tracking-[0.25em] font-bold text-muted-foreground mb-8">
        Premium Brands
      </p>
      <div className="relative w-full overflow-hidden">
        <div
          className="flex items-center gap-12 sm:gap-16 animate-scroll-brands"
          style={{ width: `${doubled.length * 140}px` }}
        >
          {doubled.map((logo, i) => (
            <img
              key={i}
              src={logo.src}
              alt={logo.alt}
              className="h-8 sm:h-10 w-auto object-contain opacity-50 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300"
              loading="lazy"
            />
          ))}
        </div>
      </div>
    </section>
  );
};
