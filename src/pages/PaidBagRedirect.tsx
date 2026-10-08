import { Navigate, useLocation } from "react-router-dom";

/**
 * Paid-traffic entry points for the Shoulder Bag 26 - Brown.
 * Every visitor lands on /w/sh-26-brn; campaign attribution and the hash
 * survive the redirect without controlling page content.
 */
const TARGETS: Record<string, string> = {
  "/bgc": "/w/sh-26-brn", // TikTok Ads
  "/chbb": "/w/sh-26-brn", // Facebook Ads
};

export default function PaidBagRedirect() {
  const location = useLocation();
  const target = TARGETS[location.pathname.replace(/\/+$/, "").toLowerCase()] ?? "/home";
  return <Navigate to={`${target}${location.search}${location.hash}`} replace />;
}
