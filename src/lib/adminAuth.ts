// Unified admin password storage.
// A single gate (AdminAuthGate) collects the password once and mirrors it into
// the legacy per-page keys so existing admin pages/edge fn calls keep working.

export const ADMIN_PWD_KEY = "admin-pwd";

// Legacy keys used across individual admin pages / components.
const LEGACY_SESSION_KEYS = ["orders-admin-pwd", "checkout-admin-pwd"];
const LEGACY_LOCAL_KEYS = ["review_admin_pwd"];

export function getAdminPwd(): string {
  try {
    return (
      sessionStorage.getItem(ADMIN_PWD_KEY) ||
      localStorage.getItem(ADMIN_PWD_KEY) ||
      ""
    );
  } catch {
    return "";
  }
}

export function setAdminPwd(pwd: string) {
  try {
    sessionStorage.setItem(ADMIN_PWD_KEY, pwd);
    localStorage.setItem(ADMIN_PWD_KEY, pwd);
    for (const k of LEGACY_SESSION_KEYS) sessionStorage.setItem(k, pwd);
    for (const k of LEGACY_LOCAL_KEYS) localStorage.setItem(k, pwd);
  } catch {
    /* ignore */
  }
}

export function clearAdminPwd() {
  try {
    sessionStorage.removeItem(ADMIN_PWD_KEY);
    localStorage.removeItem(ADMIN_PWD_KEY);
    for (const k of LEGACY_SESSION_KEYS) sessionStorage.removeItem(k);
    for (const k of LEGACY_LOCAL_KEYS) localStorage.removeItem(k);
  } catch {
    /* ignore */
  }
}
