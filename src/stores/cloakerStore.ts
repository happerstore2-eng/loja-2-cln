import { create } from "zustand";
import { getSetting, setSetting } from "@/lib/siteSettings";

type CloakerState = {
  enabled: boolean;
  loaded: boolean;
  setEnabled: (v: boolean) => Promise<void>;
  toggle: () => Promise<void>;
  refresh: () => Promise<void>;
};

export const useCloakerStore = create<CloakerState>()((set, get) => ({
  // Default to ENABLED until we've loaded the real global value, so a slow
  // backend never accidentally exposes the site to desktop crawlers.
  enabled: true,
  loaded: false,

  refresh: async () => {
    try {
      const value = await getSetting<boolean>("cloaker_enabled");
      set({ enabled: value === null ? true : !!value, loaded: true });
    } catch {
      set({ enabled: true, loaded: true });
    }
  },

  setEnabled: async (v) => {
    set({ enabled: v });
    await setSetting("cloaker_enabled", v);
  },

  toggle: async () => {
    const next = !get().enabled;
    await get().setEnabled(next);
  },
}));
