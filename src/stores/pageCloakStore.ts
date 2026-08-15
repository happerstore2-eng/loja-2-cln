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

export const usePageCloakStore = create<State>()((set) => ({
  cloaks: [],
  loaded: false,

  refresh: async () => {
    const value = await getSetting<PageCloak[]>(SETTING_KEY);
    set({ cloaks: normalize(value), loaded: true });
  },

  save: async (cloaks) => {
    set({ cloaks });
    await setSetting(SETTING_KEY, cloaks);
  },
}));

/** Returns the target path for a given pathname, or null when not cloaked. */
export function resolveCloak(cloaks: PageCloak[], pathname: string): string | null {
  const hit = cloaks.find((c) => c.enabled && c.source === pathname && c.target && c.target !== c.source);
  return hit ? hit.target : null;
}
