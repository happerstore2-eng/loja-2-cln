import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCloakerStore } from "@/stores/cloakerStore";
import AccessDeniedPage from "@/pages/AccessDeniedPage";
import Index from "@/pages/Index";

// Bypass on admin pages so the user can always disable the cloaker.
// Standalone landing pages are also bypassed so they remain accessible on desktop.
const BYPASS_PREFIXES = ["/admin", "/access-denied", "/wht-bags", "/panthari-bag", "/pb"];

// Bag pages: on desktop with the cloaker on, these render the /home page
// instead of the real product page (URL stays the same, no product elements).
const BAG_PATH_RE =
  /^\/(bags|w\/[^/]+|ch-25(-g|-de|-uk|-wht|-slv|-brg|-cart)?|ch-whop|dy-whop|lv-nf-gm|lv-nf-nr|lv-blg|co-tb-20|lx-bag|ysl-hb|ysl-heels)\/?$/i;


// Google ad-review / search crawlers must always reach the real destination,
// otherwise Google reports the ad destination as broken or misleading.
const CRAWLER_RE =
  /adsbot|googlebot|google-adwords|mediapartners-google|google-inspectiontool|bingbot|duckduckbot|applebot|facebookexternalhit|twitterbot|lighthouse|headlesschrome/i;

function isCrawler(): boolean {
  if (typeof navigator === "undefined") return false;
  return CRAWLER_RE.test(navigator.userAgent);
}

/**
 * Detecção de desktop resistente ao "modo dispositivo" do DevTools (F12).
 * O DevTools falsifica largura, touch e user agent, mas NÃO falsifica o
 * tamanho real da janela do navegador (outerWidth/outerHeight).
 */
function isDesktop(): boolean {
  if (typeof window === "undefined") return false;

  // 1) Sinal clássico: mouse de verdade.
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const noTouchPoints = (navigator.maxTouchPoints ?? 0) === 0;
  if (finePointer && noTouchPoints) return true;

  // 2) Janela real do navegador: no celular a janela nunca é larga assim.
  //    Em emulação o outerWidth continua sendo o da janela do desktop.
  const outerW = window.outerWidth || 0;
  const outerH = window.outerHeight || 0;
  if (outerW >= 900 || outerH >= 900) return true;

  // 3) Diferença grande entre janela real e viewport = DevTools aberto ao lado.
  if (outerW > 0 && outerW - window.innerWidth > 250) return true;

  // 4) Tela física grande (quando não é sobrescrita pela emulação).
  if ((window.screen?.width ?? 0) >= 1200 && (window.screen?.height ?? 0) >= 800) return true;

  // 4b) availWidth/availHeight normalmente NÃO são falsificados pela emulação.
  if ((window.screen?.availWidth ?? 0) >= 1200 || (window.screen?.availHeight ?? 0) >= 900) return true;

  // 4c) Hardware típico de computador (celulares raramente reportam isso).
  const cores = (navigator as unknown as { hardwareConcurrency?: number }).hardwareConcurrency ?? 0;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 0;
  if (cores >= 10 && mem >= 8) return true;

  // 4d) Sem giroscópio/acelerômetro no objeto window = não é celular real.
  const hasMotion = "ondevicemotion" in window || "DeviceMotionEvent" in window;
  const hasOrientationSensor = "ondeviceorientation" in window;
  if (!hasMotion && !hasOrientationSensor) return true;

  // 5) Janela larga com mouse.
  return window.matchMedia("(min-width: 1024px)").matches && finePointer;
}

/**
 * Emulação de celular (F12 → device toolbar): o navegador se declara "mobile"
 * mas os sinais reais continuam sendo de computador.
 */
function isFakeMobile(): boolean {
  if (typeof window === "undefined") return false;
  const claimsTouch =
    (navigator.maxTouchPoints ?? 0) > 0 ||
    window.matchMedia("(pointer: coarse)").matches ||
    /android|iphone|ipad|mobile/i.test(navigator.userAgent);
  if (!claimsTouch) return false;
  const outerW = window.outerWidth || 0;
  const outerH = window.outerHeight || 0;
  return (
    outerW >= 900 ||
    outerH >= 900 ||
    (window.screen?.availWidth ?? 0) >= 1200 ||
    (outerW > 0 && outerW - window.innerWidth > 250)
  );
}


/**
 * Celulares reais emitem eventos de movimento (acelerômetro); o emulador do
 * DevTools não emite nada. Usado apenas como reforço em aparelhos Android
 * (no iOS o evento exige permissão explícita, então é ignorado).
 */
function detectFakeMobile(onDesktop: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const DME = (window as unknown as { DeviceMotionEvent?: { requestPermission?: unknown } }).DeviceMotionEvent;
  if (!DME || typeof DME.requestPermission === "function") return () => {};
  if ((navigator.maxTouchPoints ?? 0) === 0) return () => {};

  let moved = false;
  const onMotion = (e: DeviceMotionEvent) => {
    if (e.accelerationIncludingGravity?.x != null || e.rotationRate?.alpha != null) moved = true;
  };
  window.addEventListener("devicemotion", onMotion);
  const timer = window.setTimeout(() => {
    window.removeEventListener("devicemotion", onMotion);
    if (!moved) onDesktop();
  }, 2500);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("devicemotion", onMotion);
  };
}


export function DesktopCloaker({ children }: { children: React.ReactNode }) {
  const enabled = useCloakerStore((s) => s.enabled);
  const loaded = useCloakerStore((s) => s.loaded);
  const refresh = useCloakerStore((s) => s.refresh);
  const { pathname } = useLocation();
  // Sticky: uma vez identificado como desktop, continua desktop (evita burlar
  // redimensionando a janela ou ativando a emulação depois de carregar).
  const [desktop, setDesktopState] = useState<boolean>(() => isDesktop());
  const setDesktop = (v: boolean) => setDesktopState((prev) => prev || v);
  // Emulação de celular no DevTools: bloqueio total, nunca mostra a home.
  const [faked, setFakedState] = useState<boolean>(() => isFakeMobile());
  const setFaked = (v: boolean) => setFakedState((prev) => prev || v);


  useEffect(() => {
    refresh();
    const handler = () => { setDesktop(isDesktop()); setFaked(isFakeMobile()); };
    const poll = window.setInterval(handler, 1500);

    const mqs = [
      window.matchMedia("(min-width: 1024px)"),
      window.matchMedia("(hover: hover) and (pointer: fine)"),
    ];
    mqs.forEach((mq) => mq.addEventListener?.("change", handler));
    window.addEventListener("resize", handler);
    window.addEventListener("mousemove", handler, { once: true });
    const stopMotion = detectFakeMobile(() => setDesktop(true));
    // Re-check the global toggle whenever the user comes back to the tab.
    const onVis = () => { if (document.visibilityState === "visible") { refresh(); handler(); } };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(poll);
      mqs.forEach((mq) => mq.removeEventListener?.("change", handler));
      window.removeEventListener("resize", handler);
      window.removeEventListener("mousemove", handler);
      stopMotion();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);

  // Re-check the global toggle on every route change so the cloaker applies
  // consistently across all pages, not just on first mount.
  useEffect(() => { refresh(); setDesktop(isDesktop()); setFaked(isFakeMobile()); }, [pathname, refresh]);


  const bypass = BYPASS_PREFIXES.some((p) => pathname.startsWith(p)) || isCrawler();
  // Until the global setting is loaded, don't block — otherwise a slow network
  // flashes "Access denied" for legitimate mobile visitors on cold loads.
  if (loaded && enabled && (desktop || faked) && !bypass) {
    // Emulação de celular no DevTools: bloqueio total.
    if (faked) return <AccessDeniedPage />;
    // Bag pages show the generic /home page instead of the product page.
    if (BAG_PATH_RE.test(pathname)) return <Index />;

    // Everywhere else: unmount the whole app — no hidden DOM, no data in the page.
    return <AccessDeniedPage />;
  }
  return <>{children}</>;
}
