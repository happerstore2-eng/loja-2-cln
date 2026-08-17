import { supabase } from "@/integrations/supabase/client";
import { getAdminPwd } from "@/lib/adminAuth";

export async function getSetting<T = unknown>(key: string): Promise<T | null> {
  const { data, error } = await supabase.rpc("get_setting", { _key: key });
  if (error) {
    console.error("get_setting", key, error);
    return null;
  }
  return (data as T) ?? null;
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
  return true;
}
