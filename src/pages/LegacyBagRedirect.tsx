import { Navigate, useLocation } from "react-router-dom";
import { whopHrefForKey } from "@/lib/whopBags";

/**
 * Legacy branded bag pages now use the same sales page + Whop checkout
 * as /w/<slug>. Each old route maps to its catalog key.
 */
const ROUTE_KEYS: Record<string, string> = {
  "/ch-25": "chanel-25-mini",
  "/chanel-25-mini": "chanel-25-mini",
  "/ch-25-wht": "chanel-25-mini-white",
  "/chanel-25-mini-white": "chanel-25-mini-white",
  "/ch-25-slv": "chanel-25-mini-silver",
  "/chanel-25-mini-silver": "chanel-25-mini-silver",
  "/ch-25-brg": "chanel-25-mini-burgundy",
  "/chanel-25-mini-burgundy": "chanel-25-mini-burgundy",
  "/lv-nf-gm": "lv-neverfull-gm",
  "/lv-nf-nr": "lv-neverfull-noir",
  "/lv-blg": "lv-boulogne",
  "/co-tb-20": "coach-tabby",
  "/ysl-hb": "ysl-heels-bag",
};

const LegacyBagRedirect = () => {
  const { pathname } = useLocation();
  const key = ROUTE_KEYS[pathname.replace(/\/+$/, "").toLowerCase()];
  const href = whopHrefForKey(key);
  return <Navigate to={href ?? "/home"} replace />;
};

export default LegacyBagRedirect;
