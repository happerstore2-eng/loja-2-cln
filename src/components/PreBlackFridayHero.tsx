import { Link } from "react-router-dom";
import campaignHero from "@/assets/panthari-pre-black-friday-main.png.asset.json";

export const PreBlackFridayHero = ({ collection = false }: { collection?: boolean }) => (
  <section className="w-full overflow-hidden bg-background" aria-label="Panthari Pre Black Friday Sale">
    {collection ? (
      <a href="#collection" className="block" aria-label="Explore the Pre Black Friday collection">
        <BannerImage />
      </a>
    ) : (
      <Link to="/bags" className="block" aria-label="Shop the Pre Black Friday collection">
        <BannerImage />
      </Link>
    )}
  </section>
);

const BannerImage = () => (
  <img
    src={campaignHero.url}
    alt="Panthari Pre Black Friday Sale — iconic handbags"
    width={1920}
    height={720}
    fetchPriority="high"
    className="block h-auto w-full object-contain"
  />
);