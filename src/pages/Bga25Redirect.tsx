import { Navigate, useLocation } from "react-router-dom";

/**
 * Paid-traffic entry point. Sends every visitor to /ch-whop, keeping the
 * query string and hash so campaign attribution survives the redirect.
 */
export default function Bga25Redirect() {
  const location = useLocation();
  return <Navigate to={`/ch-whop${location.search}${location.hash}`} replace />;
}
