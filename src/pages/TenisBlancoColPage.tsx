import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { Check, ShieldCheck, Truck, Banknote, Star, Lock, ChevronDown, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { trackInitiateCheckout, trackPurchase } from "@/lib/fbPixel";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HeaderCO } from "@/components/HeaderCO";
import { FooterCO } from "@/components/FooterCO";

import mainImg from "@/assets/tenis-blanco-co/main.jpg";
import sideImg from "@/assets/tenis-blanco-co/side.jpg";
import lifestyleImg from "@/assets/tenis-blanco-co/lifestyle.jpg";

const PRICE = 169000;
const COMPARE_AT_PRICE = 329000;
const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const GALLERY = [mainImg, sideImg, lifestyleImg];
const SIZES = ["35", "36", "37", "38", "39", "40", "41", "42", "43"];

const VARIANT_IDS: Record<string, string> = {
  "35": "460100", "36": "460101", "37": "460102", "38": "460103", "39": "460104",
  "40": "460105", "41": "460106", "42": "460107", "43": "460108",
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

const REVIEWS = [
  { name: "Andrés P.", city: "Cali", text: "Se ven muy limpios y son súper cómodos. Combinan con todo — mis favoritos del armario." },
  { name: "Laura G.", city: "Barranquilla", text: "Llegaron en 3 días y el pago contra entrega me dio total confianza. 100% recomendados." },
  { name: "Sebastián O.", city: "Pereira", text: "Los uso para el día a día. Livianos y muy bien terminados." },
  { name: "Sofía A.", city: "Villavicencio", text: "Súper cómodos desde el primer día, no necesitan ablandar." },
  { name: "Camila T.", city: "Manizales", text: "Excelente relación calidad-precio. Ya pedí otro par." },
  { name: "Juan David S.", city: "Bogotá", text: "Diseño minimalista, se ven elegantes. Perfectos para la universidad." },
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

const CountdownTimer = () => {
  const getTimeLeft = () => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const diff = end.getTime() - now.getTime();
    if (diff <= 0) return { h: 0, m: 0, s: 0 };
    return {
      h: Math.floor(diff / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  };
  const [t, setT] = useState(getTimeLeft());
  useEffect(() => {
    const i = setInterval(() => setT(getTimeLeft()), 1000);
    return () => clearInterval(i);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-2.5 py-1 rounded-full border border-red-200">
      <Clock className="w-3 h-3" />
      <span className="text-[11px] font-bold tabular-nums tracking-tight">
        Termina hoy: {pad(t.h)}:{pad(t.m)}:{pad(t.s)}
      </span>
    </div>
  );
};

const TenisBlancoColPage = () => {
  const [imgIdx, setImgIdx] = useState(0);
  const [talla, setTalla] = useState<string>("38");
  const [cantidad, setCantidad] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    nombres: "", apellidos: "", telefono: "",
    departamento: "", ciudad: "", direccion: "", barrio: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const variantId = VARIANT_IDS[talla] ?? "";
  const total = PRICE * cantidad;

  const openOrder = () => setModalOpen(true);

  useEffect(() => {
    if (!modalOpen) return;
    trackInitiateCheckout({ value: total, currency: "COP", numItems: cantidad, contentIds: [variantId] });
  }, [modalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombres || !form.apellidos || !form.telefono || !form.departamento || !form.ciudad || !form.direccion) {
      toast.error("Completa todos los campos requeridos");
      return;
    }
    if (!variantId) { toast.error("Selecciona una talla"); return; }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-tenis-blanco-co-order", {
        body: { ...form, nombre: `${form.nombres} ${form.apellidos}`.trim(), talla, cantidad, unitPrice: PRICE, variantId },
      });
      if (error || (data && (data as any).error)) throw new Error(error?.message || (data as any).error || "Error");
      const orderId = (data as any)?.orderId;
      trackPurchase({ value: total, currency: "COP", numItems: cantidad, contentIds: [variantId], contentName: "Tenis Blanco Clásico", orderId });
      setDone(true);
      setModalOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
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
              Recibimos tu pedido de <strong>Tenis Blanco Clásico · Talla {talla}</strong>. Te contactaremos por WhatsApp al <strong>{form.telefono}</strong> para confirmar la entrega.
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

      <section className="container mx-auto px-4 lg:px-8 py-6 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-12">
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden">
            <img src={GALLERY[imgIdx]} alt="Tenis Blanco Clásico" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {GALLERY.map((src, i) => (
              <button key={i} onClick={() => setImgIdx(i)} className={`aspect-square rounded-lg overflow-hidden border-2 ${imgIdx === i ? "border-foreground" : "border-transparent"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Nuevo · Edición Básica</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl mt-2 leading-tight">Tenis Blanco Clásico</h1>
          <p className="text-sm text-muted-foreground mt-1">Diseño minimalista · Uso diario</p>

          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}</div>
            <span className="text-sm font-bold">4.9</span>
            <a href="#reviews" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              842 reseñas verificadas
            </a>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-3xl sm:text-4xl font-bold text-green-600">{formatCOP(PRICE)}</span>
            <span className="text-lg text-muted-foreground line-through">{formatCOP(COMPARE_AT_PRICE)}</span>
            <span className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
              -{Math.round(((COMPARE_AT_PRICE - PRICE) / COMPARE_AT_PRICE) * 100)}% OFF
            </span>
            <CountdownTimer />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Pago contra entrega · Envío gratis</p>

          <div id="size-picker" className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold">Talla (Colombia)</span>
              <span className="text-[10px] text-muted-foreground">Tallas estándar CO</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {SIZES.map((s) => (
                <button key={s} onClick={() => setTalla(s)}
                  className={`py-2 rounded-lg text-sm font-semibold border transition ${talla === s ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Cantidad</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setCantidad(Math.max(1, cantidad - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{cantidad}</span>
              <button onClick={() => setCantidad(Math.min(10, cantidad + 1))} className="w-9 h-9">+</button>
            </div>
          </div>

          <ProductPurchaseButton showBenefits onClick={openOrder}
            className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg">
            <Banknote className="w-4 h-4" /> Paga al Recibir
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Sin pagos por adelantado · Pagas al recibir
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-green-700 font-semibold">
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
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Diseño minimalista blanco — combina con todo</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Suela de caucho antideslizante</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Plantilla acolchada para máximo confort</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600 shrink-0" /> Livianos y transpirables — ideales para uso diario</li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center"><Truck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Envío Gratis</p></div>
            <div className="text-center"><Banknote className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Paga al Recibir</p></div>
            <div className="text-center"><ShieldCheck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Calidad Garantizada</p></div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-20 bg-secondary/30">
        <div className="container mx-auto px-4 max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="rounded-3xl overflow-hidden bg-background">
            <img src={lifestyleImg} alt="Tenis blanco en uso" className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Estilo Atemporal</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">Un básico que nunca falla</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              El blanco es el color más versátil del armario. Estos tenis se adaptan a cualquier outfit — desde jeans casuales hasta looks más elegantes — sin perder su esencia minimalista.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {["Upper premium fácil de limpiar","Cordones planos ajustables","Refuerzo en talón para mayor durabilidad","Peso ligero para uso prolongado"].map((f) => (
                <li key={f} className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> <span>{f}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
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
                <p className="text-xs text-muted-foreground mt-1">Tienes 7 días para cambiar la talla sin costo si el producto no ha sido usado.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="reviews" className="py-10 lg:py-14 bg-secondary/30">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Testimonios</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Lo que dicen nuestros clientes</h2>
            <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />)}</div>
              <span className="text-lg font-bold">4.9</span>
              <span className="text-sm text-muted-foreground">/ 5 · basado en 842 reseñas verificadas</span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-6">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl border border-border p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <p className="text-sm font-bold">{r.name}</p>
                    <p className="text-[11px] text-muted-foreground">{r.city}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex">{[...Array(5)].map((_, k) => <Star key={k} className="w-4 h-4 fill-amber-500 text-amber-500" />)}</div>
                  <span className="text-[10px] text-green-700 font-semibold uppercase tracking-wider">✓ Compra verificada</span>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 lg:py-14 max-w-2xl">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-center mb-4">Preguntas Frecuentes</h2>
        {FAQS.map((f) => <FAQItem key={f.q} {...f} />)}
        <div className="text-center mt-8">
          <ProductPurchaseButton onClick={openOrder}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full uppercase tracking-[0.18em] text-xs font-bold transition inline-flex items-center gap-2 shadow-lg">
            <Banknote className="w-4 h-4" /> Paga al Recibir · {formatCOP(PRICE)}
          </ProductPurchaseButton>
        </div>
      </section>

      <FooterCO />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl p-0 gap-0">
          <div className="px-5 pt-5 pb-3 border-b border-border">
            <DialogTitle className="text-center text-sm font-bold uppercase tracking-wide pr-6">
              Completa este formulario para realizar tu pedido
            </DialogTitle>
          </div>

          <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
            <div className="rounded-xl border-2 border-green-600 bg-green-50 p-3 flex items-center gap-3">
              <img src={mainImg} alt="" className="w-14 h-14 rounded-md object-cover bg-secondary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold">Tenis Blanco Clásico</p>
                <p className="text-[11px] text-muted-foreground">Talla {talla} · Cantidad {cantidad}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-green-700">{formatCOP(total)}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {SIZES.map((s) => (
                <button type="button" key={s} onClick={() => setTalla(s)}
                  className={`py-2 rounded-lg text-xs font-semibold border transition ${talla === s ? "bg-foreground text-background border-foreground" : "bg-background border-border"}`}>
                  {s}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-border space-y-3">
              <h4 className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Datos de contacto</h4>
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Nombres *" value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
                <input required placeholder="Apellidos *" value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
              </div>
              <input required type="tel" placeholder="Teléfono / WhatsApp *" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
              <select required value={form.departamento} onChange={(e) => setForm({ ...form, departamento: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm">
                <option value="">Departamento *</option>
                {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <input required placeholder="Ciudad *" value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
              <input required placeholder="Dirección completa *" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
              <input placeholder="Barrio (opcional)" value={form.barrio} onChange={(e) => setForm({ ...form, barrio: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm" />
            </div>

            <button type="submit" disabled={submitting}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-60">
              {submitting ? "Enviando…" : <><Banknote className="w-4 h-4" /> Confirmar Pedido · {formatCOP(total)}</>}
            </button>
            <p className="text-[11px] text-center text-muted-foreground">Pago 100% contra entrega · Envío gratis</p>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TenisBlancoColPage;
