import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ShieldCheck, Truck, Banknote, Star, Lock, Sparkles, ChevronDown, Clock, Monitor, Volume2, Cable, Sun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackInitiateCheckout, trackPurchase } from "@/lib/fbPixel";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { HeaderCO } from "@/components/HeaderCO";
import { FooterCO } from "@/components/FooterCO";

import heroImg from "@/assets/proyector-co/hero.png.asset.json";
import productImg from "@/assets/proyector-co/product.png.asset.json";
import mainImg1 from "@/assets/proyector-co/main-1.png.asset.json";
import conexionesImg from "@/assets/proyector-co/conexiones.png.asset.json";
import cineImg from "@/assets/proyector-co/cine.png.asset.json";
import reviewPhoto1 from "@/assets/proyector-co/review-photo-1.png.asset.json";
import reviewPhoto2 from "@/assets/proyector-co/review-photo-2.png.asset.json";
import reviewPhoto3 from "@/assets/proyector-co/review-photo-3.png.asset.json";

const PRICE = 249000;
const PRODUCT_NAME = "Proyector Ultra HD Panthari";
const VARIANT_ID = "proyector-ultra-hd-co";

const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const DEPARTAMENTOS = [
  "Amazonas","Antioquia","Arauca","Atlántico","Bolívar","Boyacá","Caldas","Caquetá","Casanare","Cauca",
  "Cesar","Chocó","Córdoba","Cundinamarca","Bogotá D.C.","Guainía","Guaviare","Huila","La Guajira","Magdalena",
  "Meta","Nariño","Norte de Santander","Putumayo","Quindío","Risaralda","San Andrés y Providencia","Santander",
  "Sucre","Tolima","Valle del Cauca","Vaupés","Vichada",
];

const FAQS = [
  { q: "¿Cómo funciona el pago contra entrega?", a: "Realizas tu pedido sin pagar nada por adelantado. Pagas en efectivo al transportador cuando recibas el proyector en tu domicilio." },
  { q: "¿En cuánto tiempo llega?", a: "Entregamos en aproximadamente 3 días hábiles a nivel nacional. En zonas rurales puede tardar de 4 a 6 días hábiles." },
  { q: "¿El envío tiene costo?", a: "El envío es GRATIS a toda Colombia." },
  { q: "¿Qué dispositivos puedo conectar?", a: "Puedes conectar celulares, laptops, consolas, USB, TV box y más. Cuenta con entradas HDMI, USB, AV y salida de audio." },
  { q: "¿Tiene garantía?", a: "Sí. Garantía local en Colombia de 6 meses por defectos de fábrica." },
  { q: "¿Necesita Wi-Fi?", a: "No es necesario. Puedes conectar directamente tus dispositivos por HDMI o USB y reproducir películas, series, fútbol y más." },
];

const REVIEW_COUNT = 932;
const REVIEWS = [
  { name: "Carlos M.", city: "Bogotá", time: "hace 2 días", text: "La imagen se ve increíble en la pared. Lo usamos para ver el partido en familia —", highlight: "como tener un cine en casa." },
  { name: "Valentina R.", city: "Medellín", time: "hace 4 días", text: "Súper fácil de conectar al celular. Llegó en 3 días y pagué cuando lo tuve en la mano —", highlight: "totalmente recomendado." },
  { name: "Andrés P.", city: "Cali", time: "hace 1 semana", text: "Lo conecto al PlayStation y se ve gigante. El altavoz integrado tiene buen volumen —", highlight: "vale cada peso." },
  { name: "Laura G.", city: "Barranquilla", time: "hace 1 semana", text: "Mis hijos están felices viendo dibujos. La calidad HD se nota muchísimo —", highlight: "compra perfecta." },
  { name: "Juan David S.", city: "Bucaramanga", time: "hace 2 semanas", text: "Esperaba algo básico, pero la imagen es muy nítida hasta en cuarto semi-iluminado —", highlight: "superó mis expectativas." },
  { name: "Mariana L.", city: "Cartagena", time: "hace 2 semanas", text: "Llegó perfectamente empacado. Lo uso para ver Netflix conectándolo al celular —", highlight: "fácil y práctico." },
  { name: "Sebastián O.", city: "Pereira", time: "hace 2 semanas", text: "Excelente para reuniones familiares y maratones de series. El sonido se escucha muy bien —", highlight: "no necesité parlantes." },
  { name: "Camila T.", city: "Manizales", time: "hace 3 semanas", text: "Confiable y rapidísimo el envío. Pagué al recibir y todo perfecto —", highlight: "proceso 100% seguro." },
  { name: "Felipe R.", city: "Bogotá", time: "hace 3 semanas", text: "La proyección se ve enorme y muy clara. Lo uso para presentaciones de trabajo también —", highlight: "multifuncional." },
  { name: "Daniela M.", city: "Medellín", time: "hace 1 mes", text: "Pequeño y portátil pero proyecta muy grande. Lo movemos del cuarto a la sala —", highlight: "súper versátil." },
  { name: "Nicolás V.", city: "Cali", time: "hace 1 mes", text: "Conecté el USB con mis películas y funciona perfecto. Calidad HD real —", highlight: "10 de 10." },
  { name: "Isabella C.", city: "Ibagué", time: "hace 1 mes", text: "Estaba dudosa por comprar online, pero el pago contra entrega me convenció —", highlight: "ya quiero otro para regalo." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-semibold">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

const PAGE_SIZE = 4;
const ReviewsList = () => {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(REVIEWS.length / PAGE_SIZE);
  const pageReviews = REVIEWS.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const goPage = (p: number) => {
    setPage(p);
    const el = document.getElementById("reviews");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <>
      <div className="space-y-4 mt-6">
        {pageReviews.map((r, i) => (
          <div key={`${page}-${i}`} className="bg-background rounded-2xl border border-border p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center font-bold text-foreground shrink-0">
                {r.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <p className="text-sm sm:text-base font-bold">{r.name}</p>
                    <p className="text-[11px] text-muted-foreground">{r.city}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex">
                    {[...Array(5)].map((_, k) => <Star key={k} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
                  </div>
                  <span className="text-[10px] text-green-700 font-semibold uppercase tracking-wider">✓ Compra verificada</span>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed mt-2">
                  "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
        <button onClick={() => goPage(Math.max(0, page - 1))} disabled={page === 0}
          className="px-3 py-2 rounded-full border border-border text-xs font-semibold disabled:opacity-40">← Anterior</button>
        {Array.from({ length: totalPages }).map((_, p) => (
          <button key={p} onClick={() => goPage(p)}
            className={`w-9 h-9 rounded-full text-xs font-bold border transition ${
              p === page ? "bg-foreground text-background border-foreground" : "border-border hover:bg-secondary"
            }`}>{p + 1}</button>
        ))}
        <button onClick={() => goPage(Math.min(totalPages - 1, page + 1))} disabled={page === totalPages - 1}
          className="px-3 py-2 rounded-full border border-border text-xs font-semibold disabled:opacity-40">Siguiente →</button>
      </div>
      <p className="text-center text-[11px] text-muted-foreground mt-3">
        Mostrando {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, REVIEWS.length)} de {REVIEWS.length} reseñas · {REVIEW_COUNT.toLocaleString("es-CO")} en total
      </p>
    </>
  );
};

const ProyectorColPage = () => {
  const [imgIdx, setImgIdx] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    nombres: "", apellidos: "", telefono: "",
    departamento: "", ciudad: "", direccion: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const images = [heroImg.url, productImg.url, mainImg1.url, conexionesImg.url, cineImg.url];

  // Pixels TikTok + Facebook dedicado ZoomX + CAPI
  const pixelLoaded = useRef(false);
  useEffect(() => {
    if (pixelLoaded.current) return;
    pixelLoaded.current = true;

    const TIKTOK_PIXEL_ID = "D8RULBBC77U2I8M6N20G";
    try {
      const w = window as any;
      if (w.ttq && typeof w.ttq.load === "function") {
        w.ttq.load(TIKTOK_PIXEL_ID);
        const inst = typeof w.ttq.instance === "function" ? w.ttq.instance(TIKTOK_PIXEL_ID) : w.ttq;
        if (inst && typeof inst.page === "function") inst.page();
      }
    } catch (e) { console.warn("[TikTok pixel] failed", e); }

    const FB_PIXEL_ID = "2321354768366677";
    const fbEventId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const w = window as any;
      if (!w.fbq) {
        (function (f: any, b: any, e: any, v: any, n: any, t: any, s: any) {
          if (f.fbq) return;
          n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
          if (!f._fbq) f._fbq = n;
          n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
          t = b.createElement(e); t.async = true; t.src = v;
          s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
        })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js", 0, 0, 0);
        w.fbq("init", FB_PIXEL_ID);
      }
      w.fbq("trackSingle", FB_PIXEL_ID, "PageView", {}, { eventID: fbEventId });
    } catch (e) { console.warn("[FB pixel] failed", e); }

    const ttp = (document.cookie.match(/_ttp=([^;]+)/) || [])[1];
    supabase.functions.invoke("tiktok-events-zoomx", {
      body: { event_name: "Pageview", event_id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        event_source_url: window.location.href, user_data: ttp ? { ttp } : {}, properties: {} },
    }).catch((e) => console.warn("[TikTok CAPI] failed", e));

    supabase.functions.invoke("fb-conversions-zoomx", {
      body: { event_name: "PageView", event_id: fbEventId, event_source_url: window.location.href,
        user_data: {}, custom_data: {} },
    }).catch((e) => console.warn("[FB CAPI] failed", e));
  }, []);

  const fireTtEvent = (eventName: string, properties: Record<string, any> = {}, eventId?: string) => {
    const eid = eventId || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const w = window as any;
      if (w.ttq && typeof w.ttq.instance === "function") {
        const inst = w.ttq.instance("D8RULBBC77U2I8M6N20G");
        if (inst && typeof inst.track === "function") inst.track(eventName, properties, { event_id: eid });
      }
    } catch (e) { console.warn("[TikTok event] failed", e); }
    const ttp = (document.cookie.match(/_ttp=([^;]+)/) || [])[1];
    supabase.functions.invoke("tiktok-events-zoomx", {
      body: { event_name: eventName, event_id: eid, event_source_url: window.location.href,
        user_data: ttp ? { ttp } : {}, properties },
    }).catch((e) => console.warn("[TikTok CAPI event] failed", e));
  };

  const FB_PIXEL_ID = "2321354768366677";
  const fireFbEvent = (eventName: string, customData: Record<string, any> = {}, eventId?: string) => {
    const eid = eventId || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const w = window as any;
      if (w.fbq && typeof w.fbq === "function") {
        w.fbq("trackSingle", FB_PIXEL_ID, eventName, customData, { eventID: eid });
      }
    } catch (e) { console.warn("[FB event] failed", e); }
    supabase.functions.invoke("fb-conversions-zoomx", {
      body: { event_name: eventName, event_id: eid, event_source_url: window.location.href,
        user_data: {}, custom_data: customData },
    }).catch((e) => console.warn("[FB CAPI event] failed", e));
  };

  const total = useMemo(() => PRICE * cantidad, [cantidad]);

  const openOrder = () => {
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return;
    trackInitiateCheckout({ value: total, currency: "COP", numItems: cantidad, contentIds: [VARIANT_ID] });
    fireTtEvent("InitiateCheckout", { value: total, currency: "COP",
      contents: [{ content_id: VARIANT_ID, content_name: PRODUCT_NAME, quantity: cantidad, price: PRICE }] });
    fireFbEvent("InitiateCheckout", { value: total, currency: "COP", content_ids: [VARIANT_ID],
      content_name: PRODUCT_NAME, content_type: "product", num_items: cantidad });
  }, [modalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombres || !form.telefono || !form.departamento || !form.ciudad || !form.direccion) {
      toast.error("Completa todos los campos requeridos");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-proyector-co-order", {
        body: { ...form, nombre: `${form.nombres} ${form.apellidos}`.trim(),
          producto: PRODUCT_NAME, cantidad, variantId: VARIANT_ID },
      });
      if (error || (data && (data as any).error)) {
        throw new Error(error?.message || (data as any).error || "Error");
      }
      const orderId = (data as any)?.orderId || (data as any)?.order_id || (data as any)?.id;
      trackPurchase({ value: total, currency: "COP", numItems: cantidad,
        contentIds: [VARIANT_ID], contentName: PRODUCT_NAME, orderId: orderId ? String(orderId) : undefined });
      fireTtEvent("CompletePayment", { value: total, currency: "COP",
        contents: [{ content_id: VARIANT_ID, content_name: PRODUCT_NAME, quantity: cantidad, price: PRICE }],
        order_id: orderId ? String(orderId) : undefined });
      fireFbEvent("Purchase", { value: total, currency: "COP", content_ids: [VARIANT_ID],
        content_name: PRODUCT_NAME, content_type: "product", num_items: cantidad,
        order_id: orderId ? String(orderId) : undefined });
      setDone(true);
      setModalOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      toast.error("No pudimos registrar tu pedido. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <HeaderCO />
        <div className="flex items-center justify-center px-4 py-20">
          <div className="max-w-md w-full text-center bg-card border border-border rounded-2xl p-8 shadow-lg">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-600 text-white flex items-center justify-center mb-4">
              <Check className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">¡Pedido confirmado!</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Recibimos tu pedido del <strong>{PRODUCT_NAME}</strong>.
              Te contactaremos por WhatsApp al <strong>{form.telefono}</strong> para confirmar la entrega.
            </p>
            <p className="mt-4 text-base font-semibold">Total a pagar al recibir: {formatCOP(total)}</p>
            <p className="mt-2 text-sm text-green-700 font-semibold flex items-center justify-center gap-1">
              <Clock className="w-4 h-4" /> Recibe en aprox. 3 días hábiles
            </p>
            <p className="mt-6 text-xs text-muted-foreground">Pago 100% contra entrega · Envío gratis a toda Colombia</p>
          </div>
        </div>
        <FooterCO />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderCO />

      <div className="bg-green-600 text-white text-[11px] sm:text-xs text-center py-2 tracking-[0.15em] uppercase font-semibold">
        🇨🇴 Pago Contra Entrega · Envío Gratis · Recibe en 3 días
      </div>

      {/* Hero / product */}
      <section className="container mx-auto px-4 lg:px-8 py-6 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-12">
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden">
            <img src={images[imgIdx]} alt={PRODUCT_NAME} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-5 gap-2 mt-2">
            {images.map((src, i) => (
              <button key={i} onClick={() => setImgIdx(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 ${imgIdx === i ? "border-foreground" : "border-transparent"}`}>
                <img src={src} alt={`Vista ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Nuevo · Edición Premium</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl mt-2 leading-tight">
            Proyector Ultra HD Panthari
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Diversión en pantalla grande para toda la familia</p>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-sm font-bold">4.9</span>
            <a href="#reviews" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              {REVIEW_COUNT.toLocaleString("es-CO")} reseñas verificadas
            </a>
          </div>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl sm:text-4xl font-bold text-green-600">{formatCOP(PRICE)}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Pago contra entrega · Envío gratis</p>

          {/* Quick specs */}
          <div className="grid grid-cols-2 gap-2 mt-5">
            {[
              { icon: Monitor, label: "Hasta 1080p HD" },
              { icon: Sun, label: "Imagen brillante" },
              { icon: Volume2, label: "Altavoz integrado" },
              { icon: Cable, label: "HDMI · USB · AV" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2 bg-secondary/40 rounded-lg px-3 py-2">
                <s.icon className="w-4 h-4 text-green-600 shrink-0" />
                <span className="text-xs font-semibold">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Quantity */}
          <div className="mt-5 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Cantidad</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setCantidad(Math.max(1, cantidad - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{cantidad}</span>
              <button onClick={() => setCantidad(Math.min(10, cantidad + 1))} className="w-9 h-9">+</button>
            </div>
          </div>

          <button onClick={openOrder}
            className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg">
            <Banknote className="w-4 h-4" /> Paga al Recibir
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Sin pagos por adelantado · Pagas al recibir
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold">
              <Banknote className="w-4 h-4 shrink-0" />
              <span>Pago contra entrega · Envío gratis</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-green-600 shrink-0" />
              <div>
                <p className="font-semibold">Recibe en 3 días hábiles</p>
                <p className="text-xs text-muted-foreground">Entrega rápida a todo Colombia</p>
              </div>
            </div>
            <ul className="space-y-1.5 text-foreground/80">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Resolución HD hasta 1080p</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Imagen nítida y brillante</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Altavoz integrado de alta calidad</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Conexiones HDMI, USB, AV y más</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Ideal para películas, fútbol y series</li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Envío Gratis</p>
            </div>
            <div className="text-center">
              <Banknote className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Paga al Recibir</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Garantía Local</p>
            </div>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="bg-secondary/40 py-10 lg:py-14">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Características</p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Cine en casa para toda la familia</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 text-left">
            {[
              { icon: Monitor, label: "Resolución HD", v: "Hasta 1080p Full HD" },
              { icon: Sun, label: "Imagen brillante", v: "Colores vivos y nítidos" },
              { icon: Volume2, label: "Altavoz integrado", v: "Sin necesidad de parlantes" },
              { icon: Cable, label: "Multi-conexión", v: "HDMI, USB, AV y audio" },
            ].map((s) => (
              <div key={s.label} className="bg-background rounded-xl p-4">
                <s.icon className="w-5 h-5 mb-2 text-green-600" />
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                <p className="text-sm font-semibold mt-0.5">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 max-w-6xl space-y-16">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="rounded-3xl overflow-hidden bg-secondary/30">
              <img src={mainImg1.url} alt="Proyector Ultra HD Panthari" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Diseño Compacto</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Pequeño por fuera, gigante por dentro
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Diseño portátil y elegante que cabe en la palma de tu mano. Llévalo a cualquier parte y
                transforma cualquier espacio en tu sala de cine personal en segundos.
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                {[
                  "Diseño compacto y portátil",
                  "Fácil de instalar — listo en minutos",
                  "Ideal para casa, oficina o viajes",
                  "Acabado premium amarillo y blanco",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="order-2 lg:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Conexiones Ilimitadas</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Conecta cualquier dispositivo y disfrútalo
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Con entradas <strong>HDMI</strong>, <strong>USB</strong>, <strong>AV</strong> y salida de audio,
                puedes conectar tu celular, PlayStation, Xbox, TV box, computador o memoria USB directamente.
                Sin complicaciones, sin instalaciones extras.
              </p>
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="bg-card border border-border rounded-xl p-4">
                  <p className="text-2xl font-bold text-green-600">1080p</p>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">Resolución HD</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <p className="text-2xl font-bold text-green-600">80"</p>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">Pantalla máx</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 rounded-3xl overflow-hidden bg-secondary/30">
              <img src={conexionesImg.url} alt="Conexiones ilimitadas — HDMI, USB, AV" className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="rounded-3xl overflow-hidden bg-secondary/30">
              <img src={cineImg.url} alt="Cine privado — pantalla hasta 80 pulgadas" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Cine Privado</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Pantalla personalizada de hasta 80 pulgadas
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Disfruta de una pantalla gigante de hasta <strong>80 pulgadas</strong> para compartir con toda
                la familia. Ajusta el tamaño moviendo el proyector entre 0.8m y 2.0m de la pared para la experiencia perfecta.
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                {[
                  "Pantalla ajustable de 24\" a 80\"",
                  "Imagen nítida y brillante",
                  "Perfecto para películas y fútbol",
                  "Ideal para reuniones familiares",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-secondary/40 rounded-3xl p-6 sm:p-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">¿Por qué comprar con nosotros?</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Compra 100% segura en Colombia</h2>
            <div className="grid sm:grid-cols-3 gap-4 mt-6 text-left">
              <div className="bg-background rounded-2xl p-5">
                <Banknote className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Paga al recibir</p>
                <p className="text-xs text-muted-foreground mt-1">No envías dinero por adelantado. Pagas en efectivo cuando el transportador te entregue el producto.</p>
              </div>
              <div className="bg-background rounded-2xl p-5">
                <Truck className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Recibe en 3 días</p>
                <p className="text-xs text-muted-foreground mt-1">Envío GRATIS a todo el territorio colombiano. Entregas en aproximadamente 3 días hábiles.</p>
              </div>
              <div className="bg-background rounded-2xl p-5">
                <ShieldCheck className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Garantía local</p>
                <p className="text-xs text-muted-foreground mt-1">6 meses de garantía por defectos de fábrica. Soporte directo en Colombia.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-10 lg:py-14 bg-secondary/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Testimonios</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Lo que dicen nuestros clientes</h2>
            <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
              <div className="flex">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />)}
              </div>
              <span className="text-lg font-bold">4.9</span>
              <span className="text-sm text-muted-foreground">/ 5 · basado en {REVIEW_COUNT.toLocaleString("es-CO")} reseñas verificadas</span>
            </div>
          </div>

          {/* Customer photos + reviews coupled */}
          <div className="mt-8">
            <p className="text-center text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-4">📸 Fotos reales de nuestros clientes</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                { img: reviewPhoto1, name: "Carlos M.", city: "Bogotá", time: "hace 2 días", text: "La imagen se ve increíble en la pared. Lo usamos para ver el partido en familia —", highlight: "como tener un cine en casa." },
                { img: reviewPhoto2, name: "Valentina R.", city: "Medellín", time: "hace 4 días", text: "Súper fácil de conectar al celular. Llegó en 3 días y pagué cuando lo tuve en la mano —", highlight: "totalmente recomendado." },
                { img: reviewPhoto3, name: "Andrés P.", city: "Cali", time: "hace 1 semana", text: "Lo conecto al PlayStation y se ve gigante. El altavoz integrado tiene buen volumen —", highlight: "vale cada peso." },
              ].map((r, i) => (
                <div key={i} className="rounded-2xl border border-border bg-background overflow-hidden shadow-sm">
                  <div className="aspect-square bg-secondary/40">
                    <img src={r.img.url} alt={`Foto ${r.name}`} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{r.name}</p>
                        <p className="text-[11px] text-muted-foreground">{r.city}</p>
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex">
                        {[...Array(5)].map((_, k) => <Star key={k} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}
                      </div>
                      <span className="text-[10px] text-green-700 font-semibold uppercase tracking-wider">✓ Compra verificada</span>
                    </div>
                    <p className="text-sm text-foreground/80 leading-relaxed mt-2">
                      "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ReviewsList />
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 py-10 lg:py-14 max-w-2xl">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-center mb-4">Preguntas Frecuentes</h2>
        {FAQS.map((f) => <FAQItem key={f.q} {...f} />)}

        <div className="text-center mt-8">
          <button onClick={openOrder}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full uppercase tracking-[0.18em] text-xs font-bold transition inline-flex items-center gap-2 shadow-lg">
            <Banknote className="w-4 h-4" /> Paga al Recibir · {formatCOP(PRICE)}
          </button>
        </div>
      </section>

      <FooterCO />

      {/* Order modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Paga al Recibir</DialogTitle>
            <DialogDescription>
              Completa tus datos. Sin pagos por adelantado · Recibe en 3 días.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3 pb-3 border-b border-border">
            <img src={productImg.url} alt="" className="w-14 h-14 rounded-lg object-cover" />
            <div className="flex-1">
              <p className="text-sm font-semibold">{PRODUCT_NAME}</p>
              <p className="text-xs text-muted-foreground">Cantidad x{cantidad}</p>
            </div>
            <div className="text-right">
              <p className="text-base font-bold text-green-600">{formatCOP(total)}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider">Nombres *</label>
                <input required maxLength={80} value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-green-600" />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider">Apellidos</label>
                <input maxLength={80} value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-green-600" />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider">Teléfono (WhatsApp) *</label>
              <input required type="tel" inputMode="tel" placeholder="3001234567" maxLength={20}
                value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-green-600" />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider">Dirección y Barrio *</label>
              <input required placeholder="Carrera 00 # 00-00, Barrio, Apto" maxLength={300}
                value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-green-600" />
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider">Departamento *</label>
                <select required value={form.departamento} onChange={(e) => setForm({ ...form, departamento: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-green-600">
                  <option value="">Selecciona...</option>
                  {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider">Ciudad *</label>
                <input required maxLength={80} value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-base focus:outline-none focus:ring-2 focus:ring-green-600" />
              </div>
            </div>

            <button type="submit" disabled={submitting}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2">
              <Banknote className="w-4 h-4" />
              {submitting ? "Enviando..." : "Confirmar Pedido"}
            </button>
            <p className="text-[11px] text-center text-muted-foreground">
              <Lock className="w-3 h-3 inline mr-1" />
              Pago 100% contra entrega · Envío gratis · Recibe en 3 días
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProyectorColPage;
