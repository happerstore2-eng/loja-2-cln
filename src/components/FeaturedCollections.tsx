import { Link } from "react-router-dom";
import collectionNike from "@/assets/collection-nike.jpg";
import collectionAdidas from "@/assets/collection-adidas.jpg";
import collectionNewBalance from "@/assets/collection-newbalance.jpg";
import collectionStreetwear from "@/assets/collection-streetwear.jpg";

const collections = [
  { title: "Nike Essentials", desc: "Iconic silhouettes that define the culture.", img: collectionNike, href: "/collection/nike" },
  { title: "Adidas Classics", desc: "Timeless designs, modern appeal.", img: collectionAdidas, href: "/collection/adidas" },
  { title: "New Balance Icons", desc: "Heritage meets everyday comfort.", img: collectionNewBalance, href: "/collection/new-balance" },
  { title: "Streetwear Picks", desc: "Curated for the culture-forward.", img: collectionStreetwear, href: "/collection/streetwear" },
];

export const FeaturedCollections = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
      <h2 className="font-display text-4xl lg:text-5xl tracking-tight mb-10">SHOP BY COLLECTION</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {collections.map((c) => (
          <div key={c.title} className="group cursor-pointer">
            <div className="aspect-[3/4] bg-secondary overflow-hidden mb-4 rounded-2xl">
              <img
                src={c.img}
                alt={c.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                width={800}
                height={1067}
              />
            </div>
            <h3 className="font-semibold text-sm uppercase tracking-[0.1em]">{c.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{c.desc}</p>
            <span className="text-xs uppercase tracking-[0.15em] font-semibold mt-2 inline-block group-hover:underline">
              Shop Now →
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};