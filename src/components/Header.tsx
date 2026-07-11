import { MaisonHeader } from "@/components/MaisonLayout";

interface HeaderProps {
  showCart?: boolean;
  showSearch?: boolean;
  showWishlist?: boolean;
  showTrackOrder?: boolean;
  hideHomeLink?: boolean;
  variant?: "dark" | "light";
}

// Unified header: every page uses the same header as the home (MaisonHeader).
// Props kept for backwards compatibility but ignored.
export const Header = (_props: HeaderProps = {}) => {
  return <MaisonHeader />;
};
