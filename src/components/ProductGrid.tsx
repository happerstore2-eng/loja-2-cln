import { useEffect, useState } from "react";
import { storefrontApiRequest, PRODUCTS_QUERY, ShopifyProduct } from "@/lib/shopify";
import { ProductCard } from "./ProductCard";
import { Loader2 } from "lucide-react";
import { externalProducts, externalProductToShopifyFormat } from "@/data/externalProducts";
import { homeProducts, homeProductToShopifyFormat } from "@/data/homeProducts";

const HIDDEN_HANDLES = ["nike-total-90"];

interface Props {
  title?: string;
  limit?: number;
  query?: string;
  id?: string;
  includeExternal?: boolean;
  includeHome?: boolean;
}

export const ProductGrid = ({ title = "ALL SNEAKERS", limit = 20, query, id, includeExternal = false, includeHome = false }: Props) => {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await storefrontApiRequest(PRODUCTS_QUERY, { first: limit, query });
        const shopifyProducts = (data?.data?.products?.edges || []).filter(
          (p: ShopifyProduct) => !HIDDEN_HANDLES.includes(p.node.handle)
        );
        
        const extras: ShopifyProduct[] = [];
        if (includeExternal) {
          extras.push(...externalProducts.map(externalProductToShopifyFormat));
        }
        if (includeHome) {
          extras.push(...homeProducts.map(homeProductToShopifyFormat));
        }
        setProducts([...extras, ...shopifyProducts]);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        const extras: ShopifyProduct[] = [];
        if (includeExternal) {
          extras.push(...externalProducts.map(externalProductToShopifyFormat));
        }
        if (includeHome) {
          extras.push(...homeProducts.map(homeProductToShopifyFormat));
        }
        setProducts(extras);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [limit, query, includeExternal, includeHome]);

  return (
    <section id={id} className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
      <h2 className="font-display text-4xl lg:text-5xl tracking-tight mb-10">{title}</h2>
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-secondary rounded-2xl">
          <p className="text-muted-foreground text-lg mb-2">No products found</p>
          <p className="text-sm text-muted-foreground">Add products to your Shopify store to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product.node.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};
