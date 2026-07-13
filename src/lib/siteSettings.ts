import { supabase } from "@/integrations/supabase/client";

export async function getSetting<T = unknown>(key: string): Promise<T | null> {
  const { data, error } = await supabase.rpc("get_setting", { _key: key });
  if (error) {
    console.error("get_setting", key, error);
    return null;
  }
  return (data as T) ?? null;
}

export async function setSetting(key: string, value: unknown): Promise<boolean> {
  const { error } = await supabase.rpc("set_setting", { _key: key, _value: value as any });
  if (error) {
    console.error("set_setting", key, error);
    return false;
  }
  return true;
}
