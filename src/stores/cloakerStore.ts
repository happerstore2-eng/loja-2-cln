import { create } from "zustand";
import { getSetting, setSetting } from "@/lib/siteSettings";

type CloakerState = {
  enabled: boolean;
  loaded: boolean;
  setEnabled: (v: boolean) => Promise<void>;
  toggle: () => Promise<void>;
  refresh: () => Promise<void>;
};

const CACHE_KEY = "cloaker-enabled-v1";

function readCache(): boolean | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw === "1") return true;
    if (raw === "0") return false;
    return null;
  } catch {
    return null;
  }
}

function writeCache(v: boolean) {
  try {
    localStorage.setItem(CACHE_KEY, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}

const cached = typeof window !== "undefined" ? readCache() : null;

export const useCloakerStore = create<CloakerState>()((set, get) => ({
  // Start from the last known value so the first paint already matches the
  // real setting (no home page flashing before the product page).
  enabled: cached ?? true,
  loaded: cached !== null,

  refresh: async () => {
    try {
      const value = await getSetting<boolean>("cloaker_enabled");
      const next = value === null ? true : !!value;
      writeCache(next);
      set({ enabled: next, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },

  setEnabled: async (v) => {
    writeCache(v);
    set({ enabled: v });
    await setSetting("cloaker_enabled", v);
  },

  toggle: async () => {
    const next = !get().enabled;
    await get().setEnabled(next);
  },
}));
