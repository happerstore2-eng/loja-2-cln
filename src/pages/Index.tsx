import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { FeaturedCollections } from "@/components/FeaturedCollections";
import { ProductGrid } from "@/components/ProductGrid";
import { NikeMindBanner } from "@/components/NikeMindBanner";
import { WhyShopSection } from "@/components/WhyShopSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { NewsletterSection } from "@/components/NewsletterSection";
import { Footer } from "@/components/Footer";
import { InstagramSection } from "@/components/InstagramSection";
import { TrustBadges } from "@/components/TrustBadges";
import { BrandsMarquee } from "@/components/BrandsMarquee";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main>
        <HeroSection />
        <BrandsMarquee />
        <TrustBadges />
        <NikeMindBanner />
        <FeaturedCollections />
        <ProductGrid title="TRENDING SNEAKERS" limit={20} id="trending" includeExternal includeHome />
        <ProductGrid title="BEST SELLERS" limit={8} id="best-sellers" includeHome />
        <WhyShopSection />
        <TestimonialsSection />
        <InstagramSection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
