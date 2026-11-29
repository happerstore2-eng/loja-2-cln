import { Navigate, useLocation } from "react-router-dom";

/**
 * The admin catalog link is /shop/:handle. This offer already has an isolated
 * landing page, so the shop URL follows the same direct checkout instead of
 * the shared cart. Query and hash stay so ?country= and attribution survive.
 */
export default function BlueHaloBirdWatchShopRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={`/blue-halo-bird-watch-br-129${search}${hash}`} replace />;
}
