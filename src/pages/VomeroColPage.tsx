import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ShieldCheck, Truck, Banknote, Star, Lock, Zap, Wind, Package, Sparkles, ChevronDown, Clock, User, Phone, MapPin, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackInitiateCheckout, trackPurchase } from "@/lib/fbPixel";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { HeaderCO } from "@/components/HeaderCO";
import { FooterCO } from "@/components/FooterCO";

import azulLife1 from "@/assets/vomero-co-v2/azul-life-1.jpg.asset.json";
import azulWhite from "@/assets/vomero-co-v2/azul-white.jpg.asset.json";
import negroLife1 from "@/assets/vomero-co-v2/negro-life-1.jpg.asset.json";
import negroLife2 from "@/assets/vomero-co-v2/negro-life-2.jpg.asset.json";
import negroWhite from "@/assets/vomero-co-v2/negro-white.jpg.asset.json";
import naranjaLife1 from "@/assets/vomero-co-v2/naranja-life-1.jpg.asset.json";
import naranjaLife2 from "@/assets/vomero-co-v2/naranja-life-2.jpg.asset.json";
import naranjaWhite from "@/assets/vomero-co-v2/naranja-white.jpg.asset.json";
import verdeLife1 from "@/assets/vomero-co-v2/verde-life-1.jpg.asset.json";
import verdeWhite from "@/assets/vomero-co-v2/verde-white.jpg.asset.json";
import mainBanner from "@/assets/vomero-co-v2/main-banner.jpg.asset.json";
import reviewVerde from "@/assets/vomero-co-reviews/verde.png.asset.json";
import reviewAzul from "@/assets/vomero-co-reviews/azul.png.asset.json";
import reviewNegro from "@/assets/vomero-co-reviews/negro.png.asset.json";
import reviewNaranja from "@/assets/vomero-co-reviews/naranja.png.asset.json";

const PRICE = 179000;
const COMPARE_AT_PRICE = 379000;
const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const COLORS: Array<{ id: string; name: string; swatch: string; img: string }> = [
  { id: "verde", name: "Verde", swatch: "#c6ff3d", img: verdeWhite.url },
  { id: "azul", name: "Azul", swatch: "#1a3a8a", img: azulWhite.url },
  { id: "negro", name: "Negro", swatch: "#111111", img: negroWhite.url },
  { id: "naranja", name: "Naranja", swatch: "#ff7a2e", img: naranjaWhite.url },
];

// Fotos lifestyle primeiro; as de fundo branco (variantes) por último.
const GALLERY: Array<{ src: string; colorId: string }> = [
  { src: mainBanner.url, colorId: "banner" },
  { src: azulLife1.url, colorId: "azul" },
  { src: negroLife1.url, colorId: "negro" },
  { src: negroLife2.url, colorId: "negro" },
  { src: naranjaLife1.url, colorId: "naranja" },
  { src: naranjaLife2.url, colorId: "naranja" },
  { src: verdeLife1.url, colorId: "verde" },
  { src: azulWhite.url, colorId: "azul" },
  { src: negroWhite.url, colorId: "negro" },
  { src: naranjaWhite.url, colorId: "naranja" },
  { src: verdeWhite.url, colorId: "verde" },
];

const SIZES = ["35", "36", "37", "38", "39", "40", "41", "42", "43"];

const VARIANT_IDS: Record<string, Record<string, string>> = {
  "Azul": {
    "35": "300208", "36": "300209", "37": "300210", "38": "300211", "39": "300212",
    "40": "300213", "41": "300214", "42": "300215", "43": "300216",
  },
  "Negro": {
    "35": "300217", "36": "300218", "37": "300219", "38": "300220", "39": "300221",
    "40": "300222", "41": "300223", "42": "300224", "43": "300225",
  },
  "Naranja": {
    "35": "300226", "36": "300227", "37": "300228", "38": "300229", "39": "300230",
    "40": "300231", "41": "300232", "42": "300233", "43": "300234",
  },
  "Verde": {
    "35": "300235", "36": "300236", "37": "300237", "38": "300238", "39": "300239",
    "40": "300240", "41": "300241", "42": "300242", "43": "300243",
  },
};

const getVariantId = (colorName: string, talla: string | null) => {
  if (!talla) return "";
  return VARIANT_IDS[colorName]?.[talla] ?? "";
};

const DEPARTAMENTOS = [
  "Amazonas","Antioquia","Arauca","Atlántico","Bolívar","Boyacá","Caldas","Caquetá","Casanare","Cauca",
  "Cesar","Chocó","Córdoba","Cundinamarca","Bogotá D.C.","Guainía","Guaviare","Huila","La Guajira","Magdalena",
  "Meta","Nariño","Norte de Santander","Putumayo","Quindío","Risaralda","San Andrés y Providencia","Santander",
  "Sucre","Tolima","Valle del Cauca","Vaupés","Vichada",
];

const FAQS = [
  { q: "¿Cómo funciona el pago contra entrega?", a: "Realizas tu pedido sin pagar nada por adelantado. Pagas en efectivo al transportador cuando recibas el producto en tu domicilio." },
  { q: "¿En cuánto tiempo llega?", a: "Entregamos en aproximadamente 3 días hábiles a nivel nacional. En zonas rurales puede tardar de 4 a 6 días hábiles." },
  { q: "¿Puedo cambiar la talla?", a: "Sí. Tienes 7 días para solicitar cambio de talla sin costo si el producto no ha sido usado." },
  { q: "¿El envío tiene costo?", a: "El envío es GRATIS a toda Colombia." },
  { q: "¿Cómo sé qué talla pedir?", a: "Las tallas son colombianas estándar. Si estás entre dos tallas, recomendamos pedir la talla mayor." },
];

const REVIEW_COUNT = 1247;

const PHOTO_REVIEWS = [
  { name: "Carlos M.", city: "Bogotá", time: "hace 2 días", text: "Llegaron en la caja original, impecables. La amortiguación ZoomX es increíble —", highlight: "se siente como caminar sobre nubes.", photo: reviewVerde.url },
  { name: "Valentina R.", city: "Medellín", time: "hace 4 días", text: "El color azul es espectacular en persona. Las uso todo el día y cero fatiga —", highlight: "valen cada peso.", photo: reviewAzul.url },
  { name: "Andrés P.", city: "Cali", time: "hace 1 semana", text: "El negro combina con todo. Calidad premium, silueta moderna y el ajuste es perfecto —", highlight: "mis favoritas del armario.", photo: reviewNegro.url },
  { name: "Laura G.", city: "Barranquilla", time: "hace 1 semana", text: "El diseño naranja es un golazo, llaman la atención por donde paso. Pago contra entrega me dio total confianza —", highlight: "100% recomendadas.", photo: reviewNaranja.url },
];

const TEXT_REVIEWS = [
  { name: "Juan David S.", city: "Bucaramanga", time: "hace 2 semanas", text: "Me sorprendió la calidad del material. Esperaba algo bueno, pero esto superó todo —", highlight: "ya pedí otro par." },
  { name: "Mariana L.", city: "Cartagena", time: "hace 2 semanas", text: "La suela tiene un agarre brutal —", highlight: "no resbalan en nada." },
  { name: "Sebastián O.", city: "Pereira", time: "hace 2 semanas", text: "Las uso para correr y para el día a día. La diferencia con otros tenis es enorme —", highlight: "no quiero usar otra cosa." },
  { name: "Camila T.", city: "Manizales", time: "hace 3 semanas", text: "Llegaron antes de lo esperado y pagué cuando las tuve en mis manos —", highlight: "proceso súper confiable." },
  { name: "Felipe R.", city: "Bogotá", time: "hace 3 semanas", text: "El acabado es impecable. Mis amigos me preguntaron dónde las compré —", highlight: "se ven mucho más caras." },
  { name: "Daniela M.", city: "Medellín", time: "hace 1 mes", text: "Trabajo de pie 10 horas al día y mis pies por fin descansan. La suela ZoomX hace la diferencia —", highlight: "cambiaron mi rutina." },
  { name: "Nicolás V.", city: "Cali", time: "hace 1 mes", text: "Talla perfecta, exactamente como en la guía —", highlight: "10 de 10." },
  { name: "Isabella C.", city: "Ibagué", time: "hace 1 mes", text: "Estaba dudosa por comprar online, pero el pago contra entrega me convenció —", highlight: "ya pedí para mi hermana." },
  { name: "Mateo H.", city: "Santa Marta", time: "hace 5 semanas", text: "La construcción es sólida, no son tenis baratos. Se nota la calidad —", highlight: "increíble por el precio." },
  { name: "Sofía A.", city: "Villavicencio", time: "hace 6 semanas", text: "Súper cómodas desde el primer día, no necesitan ablandar —", highlight: "todos me preguntan." },
  { name: "Alejandro G.", city: "Cúcuta", time: "hace 6 semanas", text: "Los uso para el gym y para salir. Versátiles, ligeros y con estilo brutal —", highlight: "mejor compra del año." },
  { name: "Paula V.", city: "Pasto", time: "hace 2 meses", text: "Llegaron en 3 días a Pasto, increíble. Tal cual las fotos —", highlight: "súper recomendados." },
  { name: "Diego B.", city: "Armenia", time: "hace 2 meses", text: "Probé varias marcas y estos superan a todos en comodidad —", highlight: "no exageran nada." },
  { name: "Catalina F.", city: "Neiva", time: "hace 2 meses", text: "Mi esposo los vio y también pidió un par. Calidad excelente y entrega rapidísima —", highlight: "compra segura 100%." },
];

const TOTAL_REVIEWS = PHOTO_REVIEWS.length + TEXT_REVIEWS.length;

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

const TEXT_PAGE_SIZE = 6;
const ReviewsList = () => {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(TEXT_REVIEWS.length / TEXT_PAGE_SIZE);
  const pageReviews = TEXT_REVIEWS.slice(page * TEXT_PAGE_SIZE, page * TEXT_PAGE_SIZE + TEXT_PAGE_SIZE);
  const goPage = (p: number) => {
    setPage(p);
    if (typeof window !== "undefined") {
      const el = document.getElementById("reviews-more");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  return (
    <>
      {/* Big photo reviews */}
      <div className="space-y-6 mt-6">
        {PHOTO_REVIEWS.map((r, i) => (
          <div key={i} className="bg-background rounded-2xl border border-border overflow-hidden shadow-sm">
            <div className="w-full aspect-[4/5] sm:aspect-[4/3] overflow-hidden bg-secondary">
              <img src={r.photo} alt={`Foto de ${r.name}`} className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="p-5">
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
        ))}
      </div>

      {/* Text-only reviews */}
      <div id="reviews-more" className="mt-10 pt-8 border-t border-border">
        <h3 className="text-base font-bold mb-4">Más reseñas verificadas</h3>
        <div className="space-y-3">
          {pageReviews.map((r, i) => (
            <div key={`${page}-${i}`} className="bg-background rounded-2xl border border-border p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold">
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-tight">{r.name}</p>
                    <p className="text-[10px] text-muted-foreground">{r.city}</p>
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex">
                  {[...Array(5)].map((_, k) => <Star key={k} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}
                </div>
                <span className="text-[9px] text-green-700 font-semibold uppercase tracking-wider">✓ Verificada</span>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed mt-2">
                "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
          <button onClick={() => goPage(Math.max(0, page - 1))} disabled={page === 0} className="px-3 py-2 rounded-full border border-border text-xs font-semibold disabled:opacity-40">← Anterior</button>
          {Array.from({ length: totalPages }).map((_, p) => (
            <button key={p} onClick={() => goPage(p)} className={`w-9 h-9 rounded-full text-xs font-bold border transition ${p === page ? "bg-foreground text-background border-foreground" : "border-border hover:bg-secondary"}`}>{p + 1}</button>
          ))}
          <button onClick={() => goPage(Math.min(totalPages - 1, page + 1))} disabled={page === totalPages - 1} className="px-3 py-2 rounded-full border border-border text-xs font-semibold disabled:opacity-40">Siguiente →</button>
        </div>
        <p className="text-center text-[11px] text-muted-foreground mt-3">
          Mostrando {PHOTO_REVIEWS.length + page * TEXT_PAGE_SIZE + 1}–{PHOTO_REVIEWS.length + Math.min((page + 1) * TEXT_PAGE_SIZE, TEXT_REVIEWS.length)} de {TOTAL_REVIEWS} reseñas en esta página · {REVIEW_COUNT.toLocaleString("es-CO")} en total
        </p>
      </div>
    </>
  );
};

const CountdownTimer = () => {
  const getTimeLeft = () => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const diff = end.getTime() - now.getTime();
    if (diff <= 0) return { h: 0, m: 0, s: 0 };
    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);
    return { h, m, s };
  };
  const [time, setTime] = useState(getTimeLeft());
  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => clearInterval(interval);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1 rounded-full border border-red-200">
      <Clock className="w-3 h-3" />
      <span className="text-[11px] font-bold tabular-nums tracking-tight">
        Termina hoy: {pad(time.h)}:{pad(time.m)}:{pad(time.s)}
      </span>
    </div>
  );
};

const VomeroColPage = () => {
  const [imgIdx, setImgIdx] = useState(0);
  const [talla, setTalla] = useState<string | null>("35");
  const [selectedColorId, setSelectedColorId] = useState<string>("verde");
  const [modalOpen, setModalOpen] = useState(false);
  const [offer, setOffer] = useState<0 | 1>(0);
  const [secondColorId, setSecondColorId] = useState<string>("verde");
  const [secondTalla, setSecondTalla] = useState<string | null>("35");
  const [form, setForm] = useState({
    nombres: "", apellidos: "", telefono: "",
    departamento: "", ciudad: "", direccion: "", barrio: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const color = COLORS.find(c => c.id === selectedColorId) ?? COLORS[0];
  const secondColor = COLORS.find(c => c.id === secondColorId) ?? COLORS[0];

  const TWO_PAIRS_SAVE = 50000;
  const offerQty = offer === 0 ? 1 : 2;
  const offerTotal = offer === 0 ? PRICE : PRICE * 2 - TWO_PAIRS_SAVE;
  const total = offerTotal;

  const openOrder = () => {
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return;
    const variantIdNow = color ? getVariantId(color.name, talla) : "";
    trackInitiateCheckout({
      value: total,
      currency: "COP",
      numItems: offerQty,
      contentIds: variantIdNow ? [variantIdNow] : undefined,
    });
  }, [modalOpen]);


  const variantId = color ? getVariantId(color.name, talla) : "";
  const secondVariantId = secondColor ? getVariantId(secondColor.name, secondTalla) : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombres || !form.telefono || !form.departamento || !form.ciudad || !form.direccion) {
      toast.error("Completa todos los campos requeridos");
      return;
    }
    if (!variantId || (offer === 1 && !secondVariantId)) {
      toast.error("Variante no encontrada. Selecciona color y talla.");
      return;
    }
    setSubmitting(true);
    try {
      const direccionCompleta = form.barrio
        ? `${form.direccion} — Barrio: ${form.barrio}`
        : form.direccion;
      const colorPayload = offer === 1
        ? `${color.name} (Talla ${talla}) + ${secondColor.name} (Talla ${secondTalla})`
        : color.name;
      const tallaPayload = offer === 1 ? `${talla} + ${secondTalla}` : talla;
      const unitPricePayload = offer === 1
        ? Math.round((PRICE * 2 - TWO_PAIRS_SAVE) / 2)
        : PRICE;
      const { data, error } = await supabase.functions.invoke("submit-vomero-co-order", {
        body: {
          ...form,
          direccion: direccionCompleta,
          nombre: `${form.nombres} ${form.apellidos}`.trim(),
          color: colorPayload,
          talla: tallaPayload,
          cantidad: offerQty,
          unitPrice: unitPricePayload,
          variantId,
          secondVariantId: offer === 1 ? secondVariantId : undefined,
        },
      });
      if (error || (data && (data as any).error)) {
        throw new Error(error?.message || (data as any).error || "Error");
      }
      const orderId = (data as any)?.orderId || (data as any)?.order_id || (data as any)?.id;
      trackPurchase({
        value: total,
        currency: "COP",
        numItems: offerQty,
        contentIds: variantId ? [variantId] : undefined,
        contentName: `Nike Vomero ZoomX ${color?.name ?? ""}`,
        orderId: orderId ? String(orderId) : undefined,
      });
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
              Recibimos tu pedido de <strong>Nike Vomero ZoomX · {color?.name ?? "—"} · Talla {talla}</strong>.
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

      {/* Promo bar */}
      <div className="bg-green-600 text-white text-[11px] sm:text-xs text-center py-2 tracking-[0.15em] uppercase font-semibold">
        🇨🇴 Pago Contra Entrega · Envío Gratis · Recibe en 3 días
      </div>

      {/* Hero / product */}
      <section className="container mx-auto px-4 lg:px-8 py-6 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-12">
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden">
            <img src={GALLERY[imgIdx]?.src ?? COLORS[0].img} alt={`Nike Vomero ZoomX ${color?.name ?? ""}`} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-6 gap-2 mt-2">
            {GALLERY.map((item, i) => (
              <button
                key={`${item.colorId}-${i}`}
                onClick={() => setImgIdx(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 ${imgIdx === i ? "border-foreground" : "border-transparent"}`}
                aria-label={`Ver imagen ${i + 1}`}
              >
                <img src={item.src} alt={`${COLORS.find(c => c.id === item.colorId)?.name} ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Nuevo · Edición Premium</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl mt-2 leading-tight">
            Nike Vomero ZoomX
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Amortiguación ZoomX · Diseño Premium</p>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-sm font-bold">4.9</span>
            <a href="#reviews" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              {REVIEW_COUNT.toLocaleString("es-CO")} reseñas verificadas
            </a>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-3xl sm:text-4xl font-bold text-green-600">{formatCOP(PRICE)}</span>
            <span className="text-lg sm:text-xl text-muted-foreground line-through">{formatCOP(COMPARE_AT_PRICE)}</span>
            <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">-{Math.round((1 - PRICE / COMPARE_AT_PRICE) * 100)}%</span>
            <CountdownTimer />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Pago contra entrega · Envío gratis</p>


          {/* Color picker */}
          <div id="color-picker" className="mt-6">
            <p className="text-xs uppercase tracking-wider font-semibold mb-2">Color: <span className="text-muted-foreground normal-case tracking-normal">{color?.name ?? "Selecciona un color"}</span></p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedColorId(c.id);
                    const first = GALLERY.findIndex(g => g.src === c.img);
                    setImgIdx(first >= 0 ? first : 0);
                  }}
                  className={`w-14 h-14 rounded-lg border-2 overflow-hidden transition ${selectedColorId === c.id ? "border-foreground ring-2 ring-foreground/20" : "border-border hover:border-foreground"}`}
                  aria-label={c.name}
                  title={c.name}
                >
                  <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div id="size-picker" className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold">Talla (Colombia)</span>
              <span className="text-[10px] text-muted-foreground">Tallas estándar CO</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setTalla(s)}
                  className={`py-2 rounded-lg text-sm font-semibold border transition ${talla === s ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>


          <ProductPurchaseButton showBenefits
            onClick={openOrder}
            className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Banknote className="w-4 h-4" /> Paga al Recibir
          </ProductPurchaseButton>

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
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Amortiguación ZoomX de máxima respuesta</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Diseño liviano y transpirable</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Suela duradera con excelente agarre</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Ideal para correr, entrenar y uso diario</li>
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
              <p className="text-[10px] uppercase tracking-wider">Calidad Garantizada</p>
            </div>
          </div>
        </div>
      </section>

      {/* Tech specs */}
      <section className="bg-secondary/40 py-10 lg:py-14">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Tecnología</p>
          <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Diseñados para máximo confort</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 text-left">
            {[
              { icon: Zap, label: "Espuma ZoomX", v: "Retorno de energía élite" },
              { icon: Sparkles, label: "Air Cushion", v: "Amortiguación reactiva" },
              { icon: Wind, label: "Malla Premium", v: "Fresca y transpirable" },
              { icon: Package, label: "Uso Diario", v: "Correr y lifestyle" },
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

      {/* Editorial / image story */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 max-w-6xl space-y-16">

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="rounded-3xl overflow-hidden bg-secondary/30">
              <img src={negroLife1.url} alt="Nike Vomero ZoomX par completo" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Diseño Premium</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Estilo que se adapta a cada paso
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                El Nike Vomero ZoomX combina una silueta deportiva moderna con detalles cuidadosamente
                pensados. La paleta Blanco / Tiffany aporta frescura y un toque urbano que funciona
                tanto para entrenar como para tu día a día. Cada par está diseñado para sentirse
                tan bien como se ve.
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                {[
                  "Upper de malla ingenieril ultra-transpirable",
                  "Sistema de cordones ajustable y seguro",
                  "Refuerzos estratégicos para mayor durabilidad",
                  "Estética premium digna de las mejores zapatillas del mercado",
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
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Tecnología ZoomX</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                La espuma más reactiva, ahora a tus pies
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                La entresuela <strong>ZoomX</strong> es la tecnología de amortiguación más avanzada
                jamás desarrollada para correr. Devuelve hasta un <strong>85% de la energía</strong>
                en cada zancada, reduciendo la fatiga y permitiéndote llegar más lejos sin esfuerzo.
              </p>
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="bg-card border border-border rounded-xl p-4">
                  <p className="text-2xl font-bold text-green-600">85%</p>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">Retorno de energía</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <p className="text-2xl font-bold text-green-600">-30%</p>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">Menos fatiga</p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2 rounded-3xl overflow-hidden bg-secondary/30">
              <img src={naranjaWhite.url} alt="Detalle lateral de la entresuela ZoomX" className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="rounded-3xl overflow-hidden bg-secondary/30">
              <img src={verdeLife1.url} alt="Nike Vomero ZoomX en uso" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Construcción</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Suela diseñada para durar
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                La suela de caucho de alta densidad ofrece un agarre excepcional en superficies secas y
                húmedas. Los patrones direccionales distribuyen el peso de forma uniforme, mientras que
                el refuerzo en el talón aporta estabilidad en cada apoyo.
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Caucho resistente a la abrasión</li>
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Agarre multidireccional</li>
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Estabilidad reforzada en el talón</li>
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Peso ligero: solo 280g (talla 40)</li>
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
                <p className="text-sm font-bold">Garantía de cambio</p>
                <p className="text-xs text-muted-foreground mt-1">Tienes 7 días para cambiar la talla o el color sin costo si el producto no ha sido usado.</p>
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
          <ReviewsList />
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 py-10 lg:py-14 max-w-2xl">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-center mb-4">Preguntas Frecuentes</h2>
        {FAQS.map((f) => <FAQItem key={f.q} {...f} />)}

        <div className="text-center mt-8">
          <ProductPurchaseButton
            onClick={openOrder}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full uppercase tracking-[0.18em] text-xs font-bold transition inline-flex items-center gap-2 shadow-lg"
          >
            <Banknote className="w-4 h-4" /> Paga al Recibir · {formatCOP(PRICE)}
          </ProductPurchaseButton>
        </div>
      </section>

      <FooterCO />

      {/* Order modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl p-0 gap-0">
          <div className="px-5 pt-5 pb-3 border-b border-border">
            <DialogTitle className="text-center text-sm font-bold uppercase tracking-wide pr-6">
              Completa este formulario para realizar tu pedido
            </DialogTitle>
          </div>

          <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
            <h3 className="text-base font-bold">Elige tu Color y Talla:</h3>

            {/* Offer 1: 1 par */}
            <button type="button" onClick={() => setOffer(0)}
              className={`w-full text-left rounded-xl border-2 transition overflow-hidden ${offer === 0 ? "border-green-600 bg-green-50" : "border-border bg-background"}`}>
              <div className="flex items-center gap-3 p-3">
                <img src={color.img} alt="" className="w-12 h-12 rounded-md object-cover bg-secondary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">Compra <span className="text-green-700">1 par</span>:</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold">{formatCOP(PRICE)}</p>
                </div>
              </div>
              {offer === 0 && (
                <div className="px-3 pb-3 grid grid-cols-[auto_1fr_1fr] gap-2 items-end">
                  <span className="text-sm font-bold pb-2">1.</span>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground mb-1">COLOR</p>
                    <select value={color.name}
                      onChange={(e) => {
                        const c = COLORS.find(x => x.name === e.target.value);
                        if (c) setSelectedColorId(c.id);
                      }}
                      className="w-full px-2 py-2 rounded-md border border-border bg-background text-sm uppercase font-semibold">
                      {COLORS.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground mb-1">TALLA</p>
                    <select value={talla ?? "35"} onChange={(e) => setTalla(e.target.value)}
                      className="w-full px-2 py-2 rounded-md border border-border bg-background text-sm font-semibold">
                      {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}
            </button>

            {/* Offer 2: 2 pares */}
            <button type="button" onClick={() => setOffer(1)}
              className={`w-full text-left rounded-xl border-2 transition overflow-hidden ${offer === 1 ? "border-green-600 bg-green-50" : "border-border bg-background"}`}>
              <div className="flex items-center gap-3 p-3">
                <img src={color.img} alt="" className="w-12 h-12 rounded-md object-cover bg-secondary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">Compra <span className="text-green-700">2 pares</span>:</p>
                  <span className="inline-block mt-1 bg-green-600 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                    Ahorra {formatCOP(TWO_PAIRS_SAVE)}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground line-through">{formatCOP(PRICE * 2)}</p>
                  <p className="text-base font-bold">{formatCOP(PRICE * 2 - TWO_PAIRS_SAVE)}</p>
                </div>
              </div>
              {offer === 1 && (
                <div className="px-3 pb-3 space-y-3">
                  <div className="grid grid-cols-[auto_1fr_1fr] gap-2 items-end">
                    <span className="text-sm font-bold pb-2">1.</span>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground mb-1">COLOR</p>
                      <select value={color.name}
                        onChange={(e) => {
                          const c = COLORS.find(x => x.name === e.target.value);
                          if (c) setSelectedColorId(c.id);
                        }}
                        className="w-full px-2 py-2 rounded-md border border-border bg-background text-sm uppercase font-semibold">
                        {COLORS.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground mb-1">TALLA</p>
                      <select value={talla ?? "35"} onChange={(e) => setTalla(e.target.value)}
                        className="w-full px-2 py-2 rounded-md border border-border bg-background text-sm font-semibold">
                        {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-[auto_1fr_1fr] gap-2 items-end">
                    <span className="text-sm font-bold pb-2">2.</span>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground mb-1">COLOR</p>
                      <select value={secondColor.name}
                        onChange={(e) => {
                          const c = COLORS.find(x => x.name === e.target.value);
                          if (c) setSecondColorId(c.id);
                        }}
                        className="w-full px-2 py-2 rounded-md border border-border bg-background text-sm uppercase font-semibold">
                        {COLORS.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground mb-1">TALLA</p>
                      <select value={secondTalla ?? "35"} onChange={(e) => setSecondTalla(e.target.value)}
                        className="w-full px-2 py-2 rounded-md border border-border bg-background text-sm font-semibold">
                        {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </button>


            <div className="space-y-3 pt-2">
              {[
                { key: "nombres", label: "Nombre", icon: User, placeholder: "Nombre", type: "text", required: true },
                { key: "apellidos", label: "Apellido", icon: User, placeholder: "Apellido", type: "text", required: true },
                { key: "telefono", label: "Whatsapp", icon: Phone, placeholder: "Eje: 300 951 44 77", type: "tel", required: true },
                { key: "direccion", label: "Dirección Completa", icon: MapPin, placeholder: "Eje: Calle 17 #11-22, Barrio Santafe", type: "text", required: true },
              ].map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.key} className="grid grid-cols-[110px_1fr] items-center gap-2">
                    <label className="text-xs font-bold">
                      {f.label}{f.required && <span className="text-red-500"> *</span>}
                    </label>
                    <div className="flex items-center rounded-md border border-border bg-background overflow-hidden focus-within:ring-2 focus-within:ring-green-600">
                      <span className="pl-2 pr-1 text-muted-foreground"><Icon className="w-4 h-4" /></span>
                      <input
                        type={f.type}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={(form as any)[f.key]}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        className="flex-1 py-2 pr-2 text-sm bg-transparent outline-none"
                      />
                    </div>
                  </div>
                );
              })}

              <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                <label className="text-xs font-bold">Departamento <span className="text-red-500">*</span></label>
                <select required value={form.departamento} onChange={(e) => setForm({ ...form, departamento: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm">
                  <option value="">Departamento</option>
                  {DEPARTAMENTOS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-[110px_1fr] items-center gap-2">
                <label className="text-xs font-bold">Ciudad <span className="text-red-500">*</span></label>
                <input required maxLength={80} placeholder="Ciudad" value={form.ciudad}
                  onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-border bg-background text-sm" />
              </div>
            </div>

            <p className="text-base font-bold pt-1">
              Pagarás al recibir: <span className="text-foreground">{formatCOP(total)}</span>
            </p>

            <button type="submit" disabled={submitting}
              className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white py-3.5 rounded-lg uppercase tracking-wide text-sm font-extrabold transition flex items-center justify-center gap-2 shadow-md border border-black/10">
              {submitting ? "Enviando..." : (<>Confirmar Pedido <ArrowRight className="w-4 h-4" /></>)}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VomeroColPage;
