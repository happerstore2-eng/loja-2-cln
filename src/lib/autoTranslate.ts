// DOM-level auto-translator.
// Walks the rendered DOM, collects visible text nodes, batches them
// to the `translate-batch` edge function, and swaps textContent in place.
// Caches translations per (lang, sourceText) in localStorage.
// Skips: script/style/code/textarea/input, [data-no-translate] subtrees,
// admin routes, and strings that are only numbers / prices / symbols.

import { supabase } from "@/integrations/supabase/client";
import { MANUAL_TRANSLATIONS } from "@/lib/manualTranslations";


const CACHE_KEY = "panthari-i18n-cache-v2";
const MAX_CACHE_ENTRIES = 5000;

type Lang = string;
type Cache = Record<Lang, Record<string, string>>;

let cache: Cache = load();

function load(): Cache {
  let base: Cache = {};
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    base = raw ? (JSON.parse(raw) as Cache) : {};
  } catch { /* ignore */ }
  // Owner-approved wording always wins over machine output.
  for (const [lang, map] of Object.entries(MANUAL_TRANSLATIONS)) {
    base[lang] = { ...base[lang], ...map };
  }
  return base;
}

function save() {
  try {
    // trim if too big
    for (const lang of Object.keys(cache)) {
      const entries = Object.entries(cache[lang]);
      if (entries.length > MAX_CACHE_ENTRIES) {
        cache[lang] = Object.fromEntries(entries.slice(-MAX_CACHE_ENTRIES));
      }
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch { /* ignore quota */ }
}

const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "INPUT",
  "SVG", "PATH", "CANVAS", "VIDEO", "AUDIO", "IFRAME",
]);

// Strings that shouldn't be translated (prices, numbers, single chars, urls, emails).
const SKIP_REGEX = /^(?:[\s\d.,:;/\\\-+*%€$£¥₩₹#()!?[\]{}<>|_=@&"'`~]+|https?:\/\/\S+|[\w.+-]+@[\w.-]+\.\w+)$/;

function shouldSkipNode(node: Node): boolean {
  let el: Node | null = node;
  while (el && el !== document.body) {
    if (el.nodeType === 1) {
      const e = el as HTMLElement;
      if (SKIP_TAGS.has(e.tagName)) return true;
      if (e.hasAttribute("data-no-translate")) return true;
      if (e.getAttribute("contenteditable") === "true") return true;
    }
    el = el.parentNode;
  }
  return false;
}

interface Pending {
  node: Text;
  original: string;
}

let inflight = false;
let currentLang: Lang = "en";
const processed = new WeakSet<Text>();
// Node -> original text (so we can restore or re-translate when language switches).
const originals = new WeakMap<Text, string>();

function collectTextNodes(root: Node): Pending[] {
  const out: Pending[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const text = n.nodeValue;
      if (!text) return NodeFilter.FILTER_REJECT;
      const trimmed = text.trim();
      if (trimmed.length < 2) return NodeFilter.FILTER_REJECT;
      if (SKIP_REGEX.test(trimmed)) return NodeFilter.FILTER_REJECT;
      if (shouldSkipNode(n)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node: Node | null;
  // eslint-disable-next-line no-cond-assign
  while ((node = walker.nextNode())) {
    const t = node as Text;
    const original = originals.get(t) ?? t.nodeValue ?? "";
    if (!originals.has(t)) originals.set(t, original);
    out.push({ node: t, original: original.trim() });
  }
  return out;
}

/** Strips bidi control chars that can flip text alignment to the right. */
function sanitize(text: string): string {
  return text.replace(/[\u200E\u200F\u061C\u202A-\u202E\u2066-\u2069]/g, "").trim();
}

function applyTranslation(node: Text, lang: Lang, translatedRaw: string) {
  const translated = sanitize(translatedRaw);
  const original = originals.get(node) ?? node.nodeValue ?? "";
  // preserve leading/trailing whitespace of the original
  const leading = original.match(/^\s*/)?.[0] ?? "";
  const trailing = original.match(/\s*$/)?.[0] ?? "";
  node.nodeValue = `${leading}${translated}${trailing}`;
  processed.add(node);
  // Keep the layout direction stable — never let the browser infer RTL.
  const parent = node.parentElement;
  if (parent && parent.getAttribute("dir") && parent.getAttribute("dir") !== "ltr") {
    parent.setAttribute("dir", "ltr");
  }
  if (!cache[lang]) cache[lang] = {};
  cache[lang][original.trim()] = translated;
}

async function translateBatch(lang: Lang, uniqueTexts: string[]): Promise<Record<string, string>> {
  if (uniqueTexts.length === 0) return {};
  try {
    const { data, error } = await supabase.functions.invoke("translate-batch", {
      body: { texts: uniqueTexts, target: lang, source: "en" },
    });
    if (error) throw error;
    const translations: string[] = (data as any)?.translations ?? [];
    const map: Record<string, string> = {};
    uniqueTexts.forEach((src, i) => {
      const t = translations[i];
      if (typeof t === "string" && t.trim()) map[src] = t;
    });
    return map;
  } catch (e) {
    console.warn("[autoTranslate] batch failed", e);
    return {};
  }
}

async function processPending(pendings: Pending[], lang: Lang) {
  if (inflight) return;
  inflight = true;
  try {
    const langCache = cache[lang] ?? {};
    const toFetch: string[] = [];
    const seen = new Set<string>();

    // First pass: apply anything already cached, collect the rest.
    for (const p of pendings) {
      const src = p.original;
      if (!src) continue;
      const cached = langCache[src];
      if (cached) {
        applyTranslation(p.node, lang, cached);
      } else if (!seen.has(src)) {
        seen.add(src);
        toFetch.push(src);
      }
    }

    // Fetch in chunks of 40 to keep latency + payload reasonable.
    const CHUNK = 40;
    for (let i = 0; i < toFetch.length; i += CHUNK) {
      const chunk = toFetch.slice(i, i + CHUNK);
      const map = await translateBatch(lang, chunk);
      // Apply to every pending node that matches a fetched src.
      for (const p of pendings) {
        const src = p.original;
        if (map[src] && p.node.isConnected) {
          applyTranslation(p.node, lang, map[src]);
        }
      }
    }
    save();
  } finally {
    inflight = false;
  }
}

function shouldSkipRoute(pathname: string) {
  return pathname.startsWith("/admin") || pathname.startsWith("/access-denied");
}

let observer: MutationObserver | null = null;
let debounceTimer: number | null = null;
let dirty = false;

function scheduleScan() {
  dirty = true;
  if (debounceTimer !== null) return;
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    if (!dirty) return;
    dirty = false;
    if (shouldSkipRoute(window.location.pathname)) return;
    if (currentLang === "en") return;
    const pendings = collectTextNodes(document.body).filter((p) => !processed.has(p.node) || (cache[currentLang]?.[p.original] === undefined));
    if (pendings.length) void processPending(pendings, currentLang);
  }, 250);
}

export function startAutoTranslate(lang: Lang) {
  currentLang = lang;
  // Layout must stay left-to-right / centered regardless of the target language.
  document.documentElement.setAttribute("dir", "ltr");
  document.documentElement.setAttribute("lang", lang);

  // Reset processed set when language changes so nodes get re-translated.
  // We do that by simply rescanning; original text is preserved in `originals`.
  if (lang !== "en") {
    // restore originals first so we re-translate from source
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const t = n as Text;
      const orig = originals.get(t);
      if (orig !== undefined && t.nodeValue !== orig) t.nodeValue = orig;
    }
  } else {
    // language is english -> restore originals and stop
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const t = n as Text;
      const orig = originals.get(t);
      if (orig !== undefined && t.nodeValue !== orig) t.nodeValue = orig;
    }
    return;
  }

  scheduleScan();

  if (observer) return;
  observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "childList" && m.addedNodes.length) { scheduleScan(); return; }
      if (m.type === "characterData") { scheduleScan(); return; }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
}

export function stopAutoTranslate() {
  observer?.disconnect();
  observer = null;
}
