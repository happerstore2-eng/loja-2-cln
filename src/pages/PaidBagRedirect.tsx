import { Navigate, useLocation } from "react-router-dom";
import { isBrandUnlocked } from "@/lib/brandUnlock";

/**
 * Paid-traffic entry points for the Shoulder Bag 26 - Brown.
 * Every visitor lands on /w/sh-26-brn; the query string (and therefore the
 * brand-unlock parameter) survives the redirect.
 */
const TARGETS: Record<string, string> = {
  "/bgc": "/w/sh-26-brn", // TikTok Ads
  "/chbb": "/w/sh-26-brn", // Facebook Ads
};

export default function PaidBagRedirect() {
  const location = useLocation();
  // Persists the unlock in sessionStorage when a secret param is present.
  isBrandUnlocked();
  const target = TARGETS[location.pathname.replace(/\/+$/, "").toLowerCase()] ?? "/home";
  return <Navigate to={`${target}${location.search}${location.hash}`} replace />;
}
