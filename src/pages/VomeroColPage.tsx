import { useMemo, useState } from "react";
import { Check, ShieldCheck, Truck, Banknote, Star, Lock, Zap, Wind, Package, Sparkles, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

import whiteGold from "@/assets/vomero-co/white-gold.jpg.asset.json";
import allBlack from "@/assets/vomero-co/all-black.jpg.asset.json";
import whiteVolt from "@/assets/vomero-co/white-volt.jpg.asset.json";
import blackCream from "@/assets/vomero-co/black-cream.jpg.asset.json";
import whiteTiffany from "@/assets/vomero-co/white-tiffany.jpg.asset.json";
import blackWhite from "@/assets/vomero-co/black-white.jpg.asset.json";
import detailZoomx from "@/assets/vomero-co/detail-zoomx.jpg.asset.json";
import beachPair from "@/assets/vomero-co/beach-pair.jpg.asset.json";
import soleDetail from "@/assets/vomero-co/sole-detail.jpg.asset.json";

const PRICE = 249000;
const COMPARE = 780000;
const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

const COLORS = [
  { id: "blanco-tiffany", name: "Blanco / Tiffany", swatch: "#7de7d7", img: whiteTiffany.url },
  { id: "blanco-dorado", name: "Blanco / Dorado", swatch: "#e8d8a8", img: whiteGold.url },
  { id: "negro-total", name: "Negro Total", swatch: "#111111", img: allBlack.url },
  { id: "blanco-verde-neon", name: "Blanco / Verde Neón", swatch: "#c6ff3a", img: whiteVolt.url },
  { id: "negro-crema", name: "Negro / Crema", swatch: "#f3ead3", img: blackCream.url },
  { id: "negro-blanco", name: "Negro / Blanco", swatch: "#f5f5f5", img: blackWhite.url },
];


const SIZES = ["36", "37", "38", "39", "40", "41", "42", "43"];

const DEPARTAMENTOS = [
  "Amazonas","Antioquia","Arauca","Atlántico","Bolívar","Boyacá","Caldas","Caquetá","Casanare","Cauca",
  "Cesar","Chocó","Córdoba","Cundinamarca","Bogotá D.C.","Guainía","Guaviare","Huila","La Guajira","Magdalena",
  "Meta","Nariño","Norte de Santander","Putumayo","Quindío","Risaralda","San Andrés y Providencia","Santander",
  "Sucre","Tolima","Valle del Cauca","Vaupés","Vichada",
];

const REVIEWS = [
  { name: "Andrés M.", city: "Bogotá", text: "Llegaron en 3 días, súper cómodos. La amortiguación ZoomX es brutal." },
  { name: "Camila R.", city: "Medellín", text: "Pagué al recibir, todo perfecto. Los uso para caminar y entrenar." },
  { name: "Juan D.", city: "Cali", text: "Calidad altísima por el precio. Me llegó la talla exacta." },
  { name: "Laura P.", city: "Barranquilla", text: "Hermosos, livianos y muy bien terminados. Repetiré color." },
];

const FAQS = [
  { q: "¿Cómo funciona el pago contra entrega?", a: "Realizas tu pedido sin pagar nada por adelantado. Pagas en efectivo al transportador cuando recibas el producto en tu domicilio." },
  { q: "¿En cuánto tiempo llega?", a: "Entregamos en 2 a 5 días hábiles en las principales ciudades y de 4 a 8 días hábiles en zonas rurales." },
  { q: "¿Puedo cambiar la talla?", a: "Sí. Tienes 7 días para solicitar cambio de talla sin costo si el producto no ha sido usado." },
  { q: "¿El envío tiene costo?", a: "El envío es GRATIS a toda Colombia." },
  { q: "¿Cómo sé qué talla pedir?", a: "Las tallas son colombianas estándar. Si estás entre dos tallas, recomendamos pedir la talla mayor." },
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

const VomeroColPage = () => {
  const [colorIdx, setColorIdx] = useState(0);
  const [talla, setTalla] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [form, setForm] = useState({
    nombre: "", telefono: "", email: "", departamento: "", ciudad: "", direccion: "", notas: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const color = COLORS[colorIdx];
  const total = useMemo(() => PRICE * cantidad, [cantidad]);

  const scrollToForm = () => {
    document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!talla) {
      toast.error("Selecciona una talla");
      document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!form.nombre || !form.telefono || !form.departamento || !form.ciudad || !form.direccion) {
      toast.error("Completa todos los campos requeridos");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("submit-vomero-co-order", {
        body: {
          ...form,
          color: color.name,
          talla,
          cantidad,
        },
      });
      if (error || (data && (data as any).error)) {
        throw new Error(error?.message || (data as any).error || "Error");
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      toast.error("No pudimos registrar tu pedido. Intenta de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center bg-card border border-border rounded-2xl p-8 shadow-lg">
          <div className="w-16 h-16 mx-auto rounded-full bg-green-600 text-white flex items-center justify-center mb-4">
            <Check className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">¡Pedido confirmado!</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Recibimos tu pedido de <strong>Nike Vomero ZoomX · {color.name} · Talla {talla}</strong>.
            Te contactaremos por WhatsApp al <strong>{form.telefono}</strong> para confirmar la entrega.
          </p>
          <p className="mt-4 text-base font-semibold">Total a pagar al recibir: {formatCOP(total)}</p>
          <p className="mt-6 text-xs text-muted-foreground">Pago 100% contra entrega · Envío gratis a toda Colombia</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <div className="bg-foreground text-background text-[11px] sm:text-xs text-center py-2 tracking-[0.18em] uppercase">
        🇨🇴 Pago Contra Entrega · Envío Gratis a Toda Colombia
      </div>

      {/* Minimal brand bar — no nav, no cart */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <span className="font-display font-bold text-lg tracking-tight">Nike · ZoomX</span>
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground hidden sm:inline">Oferta por tiempo limitado</span>
        </div>
      </header>

      {/* Hero / product */}
      <section className="container mx-auto px-4 lg:px-8 py-6 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-12">
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden">
            <img src={color.img} alt={`Nike Vomero ZoomX ${color.name}`} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-6 gap-2 mt-2">
            {COLORS.map((c, i) => (
              <button
                key={c.id}
                onClick={() => setColorIdx(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 ${colorIdx === i ? "border-foreground" : "border-transparent"}`}
                aria-label={c.name}
              >
                <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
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

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-xs text-muted-foreground">4.9 / 5 · clientes en Colombia</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl sm:text-4xl font-bold text-green-600">{formatCOP(PRICE)}</span>
            <span className="text-base text-muted-foreground line-through">{formatCOP(COMPARE)}</span>
            <span className="text-[10px] uppercase tracking-wider bg-red-600 text-white px-2 py-1 rounded-full font-bold">68% OFF</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Pago contra entrega · Envío gratis</p>

          <ul className="space-y-1.5 mt-5 text-sm">
            {[
              "Amortiguación ZoomX de máxima respuesta",
              "Diseño liviano y transpirable",
              "Suela duradera con excelente agarre",
              "Ideal para correr, entrenar y uso diario",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600 shrink-0" /> {f}
              </li>
            ))}
          </ul>

          {/* Color picker */}
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider font-semibold mb-2">Color: <span className="text-muted-foreground normal-case tracking-normal">{color.name}</span></p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => setColorIdx(i)}
                  className={`w-9 h-9 rounded-full border-2 ring-1 ring-border ${colorIdx === i ? "border-foreground scale-110" : "border-background"} transition`}
                  style={{ backgroundColor: c.swatch }}
                  aria-label={c.name}
                />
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

          {/* Quantity */}
          <div className="mt-4 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Cantidad</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setCantidad(Math.max(1, cantidad - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{cantidad}</span>
              <button onClick={() => setCantidad(Math.min(10, cantidad + 1))} className="w-9 h-9">+</button>
            </div>
          </div>

          <button
            onClick={scrollToForm}
            className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg"
          >
            <Banknote className="w-4 h-4" /> Pedir Ahora · Pago Contra Entrega
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Sin pagos por adelantado · Pagas al recibir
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

          {/* Block 1: Beach pair */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="rounded-3xl overflow-hidden bg-secondary/30">
              <img src={beachPair.url} alt="Nike Vomero ZoomX en la playa" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Diseño Premium</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Estilo que se adapta a cada paso
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                El Nike Vomero ZoomX combina una silueta deportiva moderna con detalles cuidadosamente
                pensados. La paleta de colores Blanco / Tiffany aporta frescura y un toque urbano que
                funciona tanto para entrenar como para tu día a día. Cada par está diseñado para sentirse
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

          {/* Block 2: ZoomX detail */}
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
                Ya sea que corras 5K o camines todo el día, sentirás la diferencia desde el primer paso.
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
              <img src={detailZoomx.url} alt="Detalle de la entresuela ZoomX" className="w-full h-full object-cover" loading="lazy" />
            </div>
          </div>

          {/* Block 3: Sole */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="rounded-3xl overflow-hidden bg-secondary/30">
              <img src={soleDetail.url} alt="Suela y amortiguación" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Construcción</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl mt-2 leading-tight">
                Suela diseñada para durar
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                La suela de caucho de alta densidad ofrece un agarre excepcional en superficies secas y
                húmedas. Los patrones direccionales en la zona de impacto distribuyen el peso de forma
                uniforme, mientras que el refuerzo en el talón aporta estabilidad en cada apoyo.
                Una zapatilla pensada para acompañarte kilómetro tras kilómetro.
              </p>
              <ul className="mt-5 space-y-2 text-sm">
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Caucho resistente a la abrasión</li>
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Agarre multidireccional</li>
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Estabilidad reforzada en el talón</li>
                <li className="flex items-start gap-2"><Check className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> Peso ligero: solo 280g (talla 40)</li>
              </ul>
            </div>
          </div>

          {/* Why choose us */}
          <div className="bg-secondary/40 rounded-3xl p-6 sm:p-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">¿Por qué comprar con nosotros?</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Compra 100% segura en Colombia</h2>
            <div className="grid sm:grid-cols-3 gap-4 mt-6 text-left">
              <div className="bg-background rounded-2xl p-5">
                <Banknote className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Paga al recibir</p>
                <p className="text-xs text-muted-foreground mt-1">No envías dinero por adelantado. Pagas en efectivo cuando el transportador te entregue el producto en tu casa.</p>
              </div>
              <div className="bg-background rounded-2xl p-5">
                <Truck className="w-6 h-6 text-green-600 mb-2" />
                <p className="text-sm font-bold">Envío gratis</p>
                <p className="text-xs text-muted-foreground mt-1">Cubrimos todo el territorio colombiano sin costo extra. Entregas de 2 a 5 días en ciudades principales.</p>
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
      <section className="py-10 lg:py-14">

        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Testimonios</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Lo que dicen nuestros clientes</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 mt-6">
            {REVIEWS.map((r) => (
              <div key={r.name} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">{r.name}</p>
                  <span className="text-[10px] text-muted-foreground">{r.city}</span>
                </div>
                <p className="text-amber-500 text-xs mt-0.5">★★★★★</p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Order form */}
      <section id="order-form" className="bg-foreground text-background py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-6">
            <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Completa tu pedido</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl mt-2">Pago Contra Entrega</h2>
            <p className="mt-2 text-sm opacity-80">Sin pagos por adelantado. Pagas en efectivo al recibir.</p>
          </div>

          <div className="bg-background text-foreground rounded-2xl p-5 sm:p-7 shadow-2xl">
            {/* Summary */}
            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <img src={color.img} alt="" className="w-16 h-16 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="text-sm font-semibold">Nike Vomero ZoomX</p>
                <p className="text-xs text-muted-foreground">{color.name} · Talla {talla ?? "—"} · x{cantidad}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">{formatCOP(total)}</p>
                <p className="text-[10px] text-muted-foreground line-through">{formatCOP(COMPARE * cantidad)}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider">Nombre completo *</label>
                <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider">Teléfono (WhatsApp) *</label>
                  <input required type="tel" inputMode="tel" placeholder="3001234567"
                    value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider">Correo (opcional)</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider">Departamento *</label>
                  <select required value={form.departamento} onChange={(e) => setForm({ ...form, departamento: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-green-600">
                    <option value="">Selecciona...</option>
                    {DEPARTAMENTOS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider">Ciudad / Municipio *</label>
                  <input required value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
                    className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider">Dirección completa *</label>
                <input required placeholder="Carrera 00 # 00-00, Barrio, Apto"
                  value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-green-600" />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white py-4 rounded-full uppercase tracking-[0.18em] text-sm font-bold transition flex items-center justify-center gap-2 mt-2"
              >
                <Banknote className="w-4 h-4" />
                {submitting ? "Enviando..." : `Confirmar Pedido · ${formatCOP(total)}`}
              </button>
              <p className="text-[11px] text-center text-muted-foreground">
                <Lock className="w-3 h-3 inline mr-1" />
                Pago 100% contra entrega · Envío gratis · No pagas nada ahora
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 py-10 lg:py-14 max-w-2xl">
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-center mb-4">Preguntas Frecuentes</h2>
        {FAQS.map((f) => <FAQItem key={f.q} {...f} />)}

        <div className="text-center mt-8">
          <button
            onClick={scrollToForm}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full uppercase tracking-[0.18em] text-xs font-bold transition inline-flex items-center gap-2"
          >
            <Banknote className="w-4 h-4" /> Pedir Ahora · {formatCOP(PRICE)}
          </button>
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-[11px] text-muted-foreground">
        © {new Date().getFullYear()} · Nike Vomero ZoomX Colombia · Pago Contra Entrega
      </footer>
    </div>
  );
};

export default VomeroColPage;
