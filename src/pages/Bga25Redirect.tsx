import { Navigate, useLocation } from "react-router-dom";
import { isBrandUnlocked } from "@/lib/brandUnlock";

/**
 * Paid-traffic entry point. Sends every visitor to /ch-whop, keeping the
 * query string so the brand-unlock parameter survives the redirect.
 */
export default function Bga25Redirect() {
  const location = useLocation();
  // Persists the unlock in sessionStorage when the secret param is present.
  isBrandUnlocked();
  return <Navigate to={`/ch-whop${location.search}${location.hash}`} replace />;
}
