import { create } from "zustand";
import { getSetting, setSetting } from "@/lib/siteSettings";

export type PageCloak = {
  /** Route pattern that will be replaced when enabled */
  source: string;
  /** Route pattern whose page is rendered instead */
  target: string;
  enabled: boolean;
};

type State = {
  cloaks: PageCloak[];
  loaded: boolean;
  refresh: () => Promise<void>;
  save: (cloaks: PageCloak[]) => Promise<void>;
};

const SETTING_KEY = "page_cloaks";

function normalize(raw: unknown): PageCloak[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c: any) => c && typeof c.source === "string" && typeof c.target === "string")
    .map((c: any) => ({ source: c.source, target: c.target, enabled: !!c.enabled }));
}

const CACHE_KEY = "page-cloaks-cache-v1";

function readCache(): PageCloak[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = normalize(JSON.parse(raw));
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(cloaks: PageCloak[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cloaks));
  } catch {
    /* ignore */
  }
}

const cached = typeof window !== "undefined" ? readCache() : null;

export const usePageCloakStore = create<State>()((set) => ({
  // Render instantly using the last known config; the fresh value replaces it
  // as soon as the backend answers.
  cloaks: cached ?? [],
  loaded: cached !== null,

  refresh: async () => {
    // Never let a slow/unreachable backend keep the site blank: give up after
    // 2.5s and render the original pages.
    try {
      const value = await Promise.race([
        getSetting<PageCloak[]>(SETTING_KEY),
        new Promise<"timeout">((resolve) => setTimeout(() => resolve("timeout"), 1500)),
      ]);
      if (value === "timeout") {
        set({ loaded: true });
        return;
      }
      const next = normalize(value);
      writeCache(next);
      set({ cloaks: next, loaded: true });
    } catch {
      set({ cloaks: [], loaded: true });
    }
  },

  save: async (cloaks) => {
    set({ cloaks });
    writeCache(cloaks);
    await setSetting(SETTING_KEY, cloaks);
  },
}));

/** Returns the target path for a given pathname, or null when not cloaked. */
export function resolveCloak(cloaks: PageCloak[], pathname: string): string | null {
  const hit = cloaks.find((c) => c.enabled && c.source === pathname && c.target && c.target !== c.source);
  return hit ? hit.target : null;
}
