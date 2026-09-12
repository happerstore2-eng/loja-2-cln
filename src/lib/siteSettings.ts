import { supabase } from "@/integrations/supabase/client";
import { getAdminPwd } from "@/lib/adminAuth";

/**
 * Settings are read on every route change (cloaker, page cloak, etc.).
 * Cache them briefly in memory so a browsing session hits the backend once
 * per minute instead of once per page view.
 */
const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

export function clearSettingCache(key?: string) {
  if (key) cache.delete(key);
  else cache.clear();
}

export async function getSetting<T = unknown>(key: string): Promise<T | null> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return (hit.value as T) ?? null;

  const pending = inflight.get(key);
  if (pending) return (await pending) as T | null;

  const req = (async () => {
    const { data, error } = await supabase.rpc("get_setting", { _key: key });
    if (error) {
      console.error("get_setting", key, error);
      return null;
    }
    cache.set(key, { at: Date.now(), value: data ?? null });
    return (data as T) ?? null;
  })();
  inflight.set(key, req);
  try {
    return (await req) as T | null;
  } finally {
    inflight.delete(key);
  }
}

/** Admin-only. Writes go through a password-protected edge function. */
export async function setSetting(key: string, value: unknown): Promise<boolean> {
  const pwd = getAdminPwd();
  if (!pwd) {
    console.error("setSetting: missing admin credentials");
    return false;
  }
  const { data, error } = await supabase.functions.invoke("site-admin", {
    body: { action: "set_setting", key, value },
    headers: { "x-admin-password": pwd },
  });
  if (error || (data as any)?.error) {
    console.error("set_setting", key, error || (data as any)?.error);
    return false;
  }
  clearSettingCache(key);
  return true;
}
