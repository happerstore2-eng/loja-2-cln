import { useParams } from "react-router-dom";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductGrid } from "@/components/ProductGrid";

const COLLECTION_CONFIG: Record<string, { title: string; query?: string; includeExternal?: boolean }> = {
  nike: { title: "NIKE", query: "vendor:Nike", includeExternal: false },
  adidas: { title: "ADIDAS", query: "vendor:Adidas", includeExternal: false },
  "new-balance": { title: "NEW BALANCE", query: "vendor:\"New Balance\"", includeExternal: false },
  streetwear: { title: "STREETWEAR PICKS", includeExternal: true },
  "new-arrivals": { title: "NEW ARRIVALS", includeExternal: true },
  sale: { title: "ON SALE", includeExternal: true },
  "best-sellers": { title: "BEST SELLERS", includeExternal: false },
  "nike-mind": { title: "NIKE MIND 001", includeExternal: true, query: undefined },
};

const CollectionPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const config = COLLECTION_CONFIG[slug || ""] || { title: slug?.toUpperCase().replace(/-/g, " ") || "COLLECTION", includeExternal: true };

  // For nike-mind, we only show external products
  const isNikeMind = slug === "nike-mind";

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="pt-4">
        {isNikeMind ? (
          <ProductGrid title={config.title} limit={20} id="collection" includeExternal query="nike-mind" />
        ) : (
          <ProductGrid
            title={config.title}
            limit={40}
            id="collection"
            query={config.query}
            includeExternal={config.includeExternal}
          />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default CollectionPage;
