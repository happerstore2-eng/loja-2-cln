import { useEffect, useMemo, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  RefreshCw, TrendingUp, Package, DollarSign, Target, Settings as SettingsIcon, X,
  Megaphone, Boxes, Calculator as CalcIcon, Truck, LineChart as LineChartIcon, Trash2, Pencil,
  Send, CheckCircle2, AlertCircle, Loader2, Download,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { lookupProduct } from "@/lib/codProductCatalog";
import { getAdminPwd } from "@/lib/adminAuth";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar,
} from "recharts";

const ORDER_STATUSES = [
  "Pendiente",
  "Confirmado",
  "Enviado",
  "En camino",
  "Entregado",
  "Cancelado",
  "Devuelto",
] as const;
type OrderStatus = typeof ORDER_STATUSES[number];

const STATUS_STYLES: Record<OrderStatus, string> = {
  "Pendiente":  "bg-slate-700/60 text-slate-200 border-slate-600",
  "Confirmado": "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
  "Enviado":    "bg-indigo-500/15 text-indigo-300 border-indigo-500/40",
  "En camino":  "bg-amber-500/15 text-amber-300 border-amber-500/40",
  "Entregado":  "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  "Cancelado":  "bg-red-500/15 text-red-300 border-red-500/40",
  "Devuelto":   "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/40",
};

function useOrderStatuses() {
  const [map, setMap] = useState<Record<string, OrderStatus>>(() => {
    try { return JSON.parse(localStorage.getItem("cod_status_v1") || "{}"); } catch { return {}; }
  });
  useEffect(() => { localStorage.setItem("cod_status_v1", JSON.stringify(map)); }, [map]);
  const set = (key: string, status: OrderStatus) => setMap(prev => ({ ...prev, [key]: status }));
  return { map, set };
}

type Order = {
  idx: number;
  identificador: string;
  fecha: string;
  nombres: string;
  apellidos: string;
  nombre: string;
  telefono: string;
  email: string;
  departamento: string;
  ciudad: string;
  direccion: string;
  productId: string;
  variantId: string;
  color: string;
  talla: string;
  cantidad: number;
  unitPrice: number;
  total: number;
  confirmado: string;
  nota: string;
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const fmtBRL = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);
const fmtBRL2 = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 2 }).format(n);

function parseFecha(s: string): Date | null {
  if (!s) return null;
  const m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})[, ]+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!m) {
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  const [, dd, mm, yyyy, hh, mi, ss] = m;
  return new Date(+yyyy, +mm - 1, +dd, +hh, +mi, ss ? +ss : 0);
}

const dateKey = (d: Date) => d.toISOString().slice(0, 10);
const todayKey = () => dateKey(new Date());
const orderKey = (o: Pick<Order, "fecha" | "telefono" | "total">) => `${o.fecha}|${o.telefono}|${o.total}`;

type AdEntry = { id: string; date: string; amount: number; platform: string; note?: string };
type ProductInfo = { variantId: string; name: string; image: string; cost: number };
type DeliveryStat = { delivered: number; total: number };

type Settings = {
  productCost: number;           // fallback cost (BRL/un) when variant not registered
  deliveryRate: number;          // % global default
  copToBrl: number;
  unitPriceCop: number;
  ads: AdEntry[];
  products: Record<string, ProductInfo>;
  hiddenOrders: string[];        // orderKeys
  delivery: Record<string, DeliveryStat>; // by variantId
};

const DEFAULT_SETTINGS: Settings = {
  productCost: 55,
  deliveryRate: 40,
  copToBrl: 0.0012,
  unitPriceCop: 249000,
  ads: [],
  products: {},
  hiddenOrders: [],
  delivery: {},
};

function useSettings() {
  const [s, setS] = useState<Settings>(() => {
    try {
      const raw = localStorage.getItem("cod_settings_v2");
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      // migrate v1
      const v1 = localStorage.getItem("cod_settings_v1");
      if (v1) {
        const old = JSON.parse(v1);
        const ads: AdEntry[] = Object.entries(old.adSpendByDate || {}).map(([date, amount]) => ({
          id: `${date}-mig`, date, amount: Number(amount) || 0, platform: "Outro",
        }));
        return { ...DEFAULT_SETTINGS, ...old, ads };
      }
    } catch {}
    return DEFAULT_SETTINGS;
  });
  useEffect(() => {
    localStorage.setItem("cod_settings_v2", JSON.stringify(s));
  }, [s]);
  return [s, setS] as const;
}

type ForwardStatus = "sent" | "failed" | "sending";
type ForwardEntry = { status: ForwardStatus; at: number; message?: string };

function useForwardStatus() {
  const [map, setMap] = useState<Record<string, ForwardEntry>>(() => {
    try { return JSON.parse(localStorage.getItem("cod_fwd_v1") || "{}"); } catch { return {}; }
  });
  useEffect(() => { localStorage.setItem("cod_fwd_v1", JSON.stringify(map)); }, [map]);
  const set = (key: string, entry: ForwardEntry) => setMap(prev => ({ ...prev, [key]: entry }));
  const setMany = (entries: Record<string, ForwardEntry>) => setMap(prev => ({ ...prev, ...entries }));
  return { map, set, setMany };
}

function buildForwardPayload(o: any, settings: Settings) {
  const product = settings.products[o.variantId];
  const nameParts = (o.nombre || "").trim().split(/\s+/);
  const nombres = nameParts.shift() || o.nombre || "";
  const apellidos = nameParts.join(" ");
  return {
    source: "cod-dashboard-manual",
    identificador: `FS_${o.fecha}`,
    fecha: o.fecha,
    product_id: "",
    variant_id: o.variantId || "",
    color: o.color || "",
    talla: o.talla || "",
    cantidad: o.cantidad,
    unit_price: settings.unitPriceCop,
    total: Number(o.total) || 0,
    currency: "COP",
    producto: product?.name || `${o.color || ""}${o.talla ? ` · ${o.talla}` : ""}`.trim(),
    customer: {
      nombres,
      apellidos,
      telefono: o.telefono || "",
      email: o.email || "",
    },
    shipping: {
      direccion: o.direccion || "",
      ciudad: o.ciudad || "",
      departamento: o.departamento || "",
      pais: "CO",
    },
    nota: `Color: ${o.color || ""} · Talla: ${o.talla || ""}`,
  };
}

async function forwardOne(payload: any): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/forward-order-manual`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ANON}`,
        apikey: ANON,
        "x-admin-password": getAdminPwd(),
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return { ok: false, message: data?.error || `HTTP ${data?.status ?? res.status}` };
    return { ok: true, message: `HTTP ${data.status}` };
  } catch (e: any) {
    return { ok: false, message: e.message };
  }
}


type Range = "today" | "yesterday" | "7d" | "30d" | "all" | "custom";

function rangeBounds(r: Range, from?: string, to?: string): [Date | null, Date | null] {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  switch (r) {
    case "today": return [startOfDay(now), endOfDay(now)];
    case "yesterday": {
      const y = new Date(now); y.setDate(now.getDate() - 1);
      return [startOfDay(y), endOfDay(y)];
    }
    case "7d": { const a = new Date(now); a.setDate(now.getDate() - 6); return [startOfDay(a), endOfDay(now)]; }
    case "30d": { const a = new Date(now); a.setDate(now.getDate() - 29); return [startOfDay(a), endOfDay(now)]; }
    case "custom": return [from ? startOfDay(new Date(from)) : null, to ? endOfDay(new Date(to)) : null];
    default: return [null, null];
  }
}

const ACCENTS = {
  orders:   { ring: "ring-cyan-500/30",    bg: "bg-cyan-500/10",    text: "text-cyan-300",    icon: "text-cyan-400",    glow: "shadow-cyan-500/20" },
  revenue:  { ring: "ring-emerald-500/30", bg: "bg-emerald-500/10", text: "text-emerald-300", icon: "text-emerald-400", glow: "shadow-emerald-500/20" },
  forecast: { ring: "ring-amber-500/30",   bg: "bg-amber-500/10",   text: "text-amber-300",   icon: "text-amber-400",   glow: "shadow-amber-500/20" },
  profit:   { ring: "ring-fuchsia-500/40", bg: "bg-fuchsia-500/10", text: "text-fuchsia-300", icon: "text-fuchsia-400", glow: "shadow-fuchsia-500/30" },
};

const PLATFORMS = ["TikTok Ads", "Meta Ads", "Google Ads", "Pinterest Ads", "Kwai Ads", "Outro"];

const inputCls = "bg-slate-900/60 border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:ring-cyan-500/40";

export default function DashboardCodPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [range, setRange] = useState<Range>("today");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [settings, setSettings] = useSettings();
  const [showSettings, setShowSettings] = useState(false);
  const forward = useForwardStatus();
  const orderStatus = useOrderStatuses();
  const [bulkSending, setBulkSending] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleSelect = useCallback((key: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);
  const clearSelection = useCallback(() => setSelected(new Set()), []);

  const exportSelected = useCallback((rows: any[]) => {
    const chosen = rows.filter(o => selected.has(orderKey(o)));
    if (chosen.length === 0) {
      toast.info("Selecione pelo menos um pedido");
      return;
    }
    const data = chosen.flatMap(o => {
      const qty = Math.max(1, Number(o.cantidad) || 1);
      const row = {
        "IDENTIFICADOR": o.identificador,
        "NOMBRES*": o.nombres,
        "APELLIDOS": o.apellidos,
        "CEDULA (OPCIONAL)": "",
        "TELÉFONO": o.telefono,
        "DIRECCIÓN Y BARRIO*": o.direccion,
        "DEPARTAMENTO*": o.departamento,
        "CIUDAD*": o.ciudad,
        "ID DE PRODUCTO*": o.productId,
        "ID DE VARIACION*": o.variantId,
        "CANTIDAD*": 1,
        "PRECIO UNITARIO (SIN PUNTOS NI COMAS)*": o.unitPrice,
        "OTROS CARGOS": "",
        "VALOR OTROS CARGOS": "",
        "CON RECAUDO (SI/NO)*": o.confirmado || "SI",
        "NOTA": o.nota,
        "EMAIL (OPCIONAL)": o.email,
      };
      // Repeat one row per unit, keeping the same IDENTIFICADOR (order ID)
      return Array.from({ length: qty }, () => ({ ...row }));
    });
    const ws = XLSX.utils.json_to_sheet(data);
    // widen columns
    const cols = Object.keys(data[0] || {}).map(k => ({
      wch: Math.max(k.length, ...data.map(d => String((d as any)[k] ?? "").length)) + 2,
    }));
    (ws as any)["!cols"] = cols;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pedidos");
    const fname = `pedidos-cod-${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.xlsx`;
    XLSX.writeFile(wb, fname);
    toast.success(`Exportados ${chosen.length} pedidos`);
    clearSelection();
  }, [selected, orderStatus.map, clearSelection]);

  const sendOrder = useCallback(async (o: any) => {
    const key = orderKey(o);
    forward.set(key, { status: "sending", at: Date.now() });
    const payload = buildForwardPayload(o, settings);
    const r = await forwardOne(payload);
    forward.set(key, { status: r.ok ? "sent" : "failed", at: Date.now(), message: r.message });
    if (r.ok) toast.success(`Pedido enviado · ${o.nombre}`);
    else toast.error(`Falha ao enviar`, { description: r.message });
    return r.ok;
  }, [forward, settings]);

  const sendPending = useCallback(async (rows: any[]) => {
    const pending = rows.filter(o => {
      const s = forward.map[orderKey(o)]?.status;
      return s !== "sent" && s !== "sending";
    });
    if (pending.length === 0) { toast.info("Nenhum pedido pendente"); return; }
    setBulkSending(true);
    let ok = 0, fail = 0;
    for (const o of pending) {
      const r = await sendOrder(o);
      if (r) ok++; else fail++;
    }
    setBulkSending(false);
    toast.success(`Envio em lote concluído`, { description: `${ok} enviados · ${fail} falhas` });
  }, [forward.map, sendOrder]);

  const [seenIds, setSeenIds] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem("cod_seen_v1") || "[]")); } catch { return new Set(); }
  });

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/cod-dashboard-orders`, {
        headers: { Authorization: `Bearer ${ANON}`, apikey: ANON, "x-admin-password": getAdminPwd() },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Falha");
      const list: Order[] = data.orders || [];

      const newOnes = list.filter(o => !seenIds.has(orderKey(o)));
      if (newOnes.length && seenIds.size > 0) {
        newOnes.forEach(o => {
          toast.success(`Nova venda — ${fmtBRL(o.total * settings.copToBrl)}`, {
            description: `${o.nombre} · ${o.ciudad}`,
          });
          if ("Notification" in window && Notification.permission === "granted") {
            try { new Notification("Nova venda COD", { body: `${fmtBRL(o.total * settings.copToBrl)} — ${o.nombre}`, icon: "/cod-icon.svg" }); } catch {}
          }
        });
      }
      const next = new Set(seenIds);
      list.forEach(o => next.add(orderKey(o)));
      setSeenIds(next);
      localStorage.setItem("cod_seen_v1", JSON.stringify([...next]));

      setOrders(list);
      setLastSync(new Date());

      // auto-register new variants in product registry
      setSettings(prev => {
        const products = { ...prev.products };
        let changed = false;
        list.forEach(o => {
          if (!o.variantId) return;
          const cat = lookupProduct(o.variantId);
          const existing = products[o.variantId];
          if (!existing) {
            products[o.variantId] = {
              variantId: o.variantId,
              name: cat?.name || `${o.color || "Variante"}${o.talla ? ` · ${o.talla}` : ""}`,
              image: cat?.image || "",
              cost: prev.productCost,
            };
            changed = true;
          } else if (cat && (!existing.image || !existing.name || existing.name.startsWith("Variante"))) {
            products[o.variantId] = {
              ...existing,
              name: existing.name && !existing.name.startsWith("Variante") ? existing.name : cat.name,
              image: existing.image || cat.image,
            };
            changed = true;
          }
        });
        return changed ? { ...prev, products } : prev;
      });
    } catch (e: any) {
      if (!silent) toast.error("Erro ao sincronizar", { description: e.message });
    } finally {
      if (!silent) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.title = "Dashboard COD · Panthari";
    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (!link) { link = document.createElement("link"); link.rel = "manifest"; document.head.appendChild(link); }
    const prev = link.href;
    link.href = "/cod-manifest.json";
    const metas: HTMLMetaElement[] = [];
    const add = (name: string, content: string, isProp = false) => {
      const m = document.createElement("meta");
      if (isProp) m.setAttribute("property", name); else m.name = name;
      m.content = content; document.head.appendChild(m); metas.push(m);
    };
    add("apple-mobile-web-app-capable", "yes");
    add("apple-mobile-web-app-status-bar-style", "black-translucent");
    add("apple-mobile-web-app-title", "COD");
    add("theme-color", "#0f172a");
    const appleIcon = document.createElement("link");
    appleIcon.rel = "apple-touch-icon"; appleIcon.href = "/cod-icon.svg";
    document.head.appendChild(appleIcon);

    load();
    const id = setInterval(() => load(true), 30000);
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    return () => {
      clearInterval(id);
      if (link) link.href = prev;
      metas.forEach(m => m.remove());
      appleIcon.remove();
    };
  }, [load]);

  const hiddenSet = useMemo(() => new Set(settings.hiddenOrders), [settings.hiddenOrders]);

  const normalized = useMemo(() => {
    const unit = Math.max(1, settings.unitPriceCop);
    return orders
      .filter(o => !hiddenSet.has(orderKey(o)))
      .map((o) => {
        let qtd = Number(o.cantidad) || 0;
        const totalCop = Number(o.total) || 0;
        if (qtd <= 0 || qtd > 20) {
          const derived = Math.round(totalCop / unit);
          qtd = Math.max(1, Math.min(10, derived || 1));
        }
        const totalBrl = totalCop * settings.copToBrl;
        const prod = settings.products[o.variantId];
        return {
          ...o,
          cantidad: qtd,
          totalBrl,
          totalCop,
          prodName: prod?.name || `${o.color || "—"}${o.talla ? ` · ${o.talla}` : ""}`,
          prodImage: prod?.image || "",
          unitCost: prod?.cost ?? settings.productCost,
        };
      });
  }, [orders, hiddenSet, settings.copToBrl, settings.unitPriceCop, settings.products, settings.productCost]);

  const filtered = useMemo(() => {
    const [a, b] = rangeBounds(range, from, to);
    const ql = q.trim().toLowerCase();
    return normalized.filter(o => {
      const d = parseFecha(o.fecha);
      if (a && (!d || d < a)) return false;
      if (b && (!d || d > b)) return false;
      if (ql) {
        const hay = `${o.nombre} ${o.telefono} ${o.ciudad} ${o.departamento} ${o.color} ${o.talla} ${o.prodName}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [normalized, range, from, to, q]);

  const stats = useMemo(() => {
    const pedidos = filtered.length;
    const unidades = filtered.reduce((s, o) => s + o.cantidad, 0);
    const faturamentoBruto = filtered.reduce((s, o) => s + o.totalBrl, 0);
    const taxa = Math.max(0, Math.min(100, settings.deliveryRate)) / 100;
    const faturamentoPrevisto = faturamentoBruto * taxa;
    const custoProduto = filtered.reduce((s, o) => s + o.unitCost * o.cantidad, 0) * taxa;

    const [a, b] = rangeBounds(range, from, to);
    const adSpend = settings.ads.reduce((s, ad) => {
      const d = new Date(ad.date + "T12:00:00");
      if (a && d < a) return s;
      if (b && d > b) return s;
      return s + (Number(ad.amount) || 0);
    }, 0);

    const lucro = faturamentoPrevisto - custoProduto - adSpend;
    const roas = adSpend > 0 ? faturamentoPrevisto / adSpend : 0;
    const ticket = pedidos > 0 ? faturamentoBruto / pedidos : 0;
    return { pedidos, unidades, faturamentoBruto, faturamentoPrevisto, custoProduto, adSpend, lucro, roas, ticket };
  }, [filtered, settings, range, from, to]);

  // chart series: aggregate by day
  const chartData = useMemo(() => {
    const byDay = new Map<string, { date: string; faturamento: number; previsto: number; lucro: number; pedidos: number; ads: number }>();
    filtered.forEach(o => {
      const d = parseFecha(o.fecha);
      if (!d) return;
      const k = dateKey(d);
      const cur = byDay.get(k) || { date: k, faturamento: 0, previsto: 0, lucro: 0, pedidos: 0, ads: 0 };
      cur.faturamento += o.totalBrl;
      cur.pedidos += 1;
      byDay.set(k, cur);
    });
    const taxa = settings.deliveryRate / 100;
    settings.ads.forEach(ad => {
      const cur = byDay.get(ad.date);
      if (cur) cur.ads += ad.amount;
    });
    const arr = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
    arr.forEach(d => {
      d.previsto = d.faturamento * taxa;
      const cost = filtered.filter(o => {
        const dd = parseFecha(o.fecha);
        return dd && dateKey(dd) === d.date;
      }).reduce((s, o) => s + o.unitCost * o.cantidad, 0) * taxa;
      d.lucro = d.previsto - cost - d.ads;
    });
    return arr.map(d => ({ ...d, label: d.date.slice(5) }));
  }, [filtered, settings.deliveryRate, settings.ads]);

  // delivery rate per product
  const deliveryByProduct = useMemo(() => {
    const map = new Map<string, { variantId: string; name: string; image: string; total: number; delivered: number }>();
    normalized.forEach(o => {
      const k = o.variantId || `${o.color}-${o.talla}`;
      const cur = map.get(k) || { variantId: k, name: o.prodName, image: o.prodImage, total: 0, delivered: 0 };
      cur.total += 1;
      map.set(k, cur);
    });
    // overlay manual delivery stats
    map.forEach((v, k) => {
      const stat = settings.delivery[k];
      if (stat) { v.delivered = stat.delivered; v.total = Math.max(v.total, stat.total); }
      else v.delivered = Math.round(v.total * (settings.deliveryRate / 100));
    });
    return [...map.values()].sort((a, b) => b.total - a.total);
  }, [normalized, settings.delivery, settings.deliveryRate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 relative overflow-x-hidden">
      <div aria-hidden className="pointer-events-none fixed -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-cyan-500/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none fixed -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-fuchsia-500/10 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 space-y-6">
        <header className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-cyan-300 via-emerald-300 to-fuchsia-300 bg-clip-text text-transparent">
                COD Dashboard
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {lastSync ? `Última sincronização: ${lastSync.toLocaleTimeString("pt-BR")}` : "Aguardando..."}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            <Button onClick={() => sendPending(filtered)} disabled={bulkSending}
              className="bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:opacity-90 text-white font-semibold border-0">
              {bulkSending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Send className="h-4 w-4 mr-1" />}
              Enviar pendentes
            </Button>
            <Button onClick={() => exportSelected(filtered)} disabled={selected.size === 0}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:opacity-90 text-white font-semibold border-0 disabled:opacity-40">
              <Download className="h-4 w-4 mr-1" />
              Exportar selecionados ({selected.size})
            </Button>
            {selected.size > 0 && (
              <Button onClick={clearSelection} variant="outline"
                className="bg-slate-900/60 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
                title="Limpar seleção">
                <X className="h-4 w-4" />
              </Button>
            )}
            <Button onClick={() => load()} disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:opacity-90 text-slate-950 font-semibold shadow-lg shadow-cyan-500/20 border-0">
              <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} /> Atualizar
            </Button>
            <Button onClick={() => setShowSettings(true)} variant="outline"
              className="bg-slate-900/60 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white">
              <SettingsIcon className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Filters */}
        <Card className="bg-slate-900/40 border-slate-800 backdrop-blur">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <Label className="text-slate-400 text-xs mb-1 block">Período</Label>
                <Select value={range} onValueChange={(v) => setRange(v as Range)}>
                  <SelectTrigger className={`w-[140px] ${inputCls}`}><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700 text-slate-100">
                    <SelectItem value="today">Hoje</SelectItem>
                    <SelectItem value="yesterday">Ontem</SelectItem>
                    <SelectItem value="7d">7 dias</SelectItem>
                    <SelectItem value="30d">30 dias</SelectItem>
                    <SelectItem value="all">Tudo</SelectItem>
                    <SelectItem value="custom">Personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {range === "custom" && (
                <>
                  <div><Label className="text-slate-400 text-xs mb-1 block">De</Label>
                    <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} /></div>
                  <div><Label className="text-slate-400 text-xs mb-1 block">Até</Label>
                    <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} /></div>
                </>
              )}
              <div className="flex-1 min-w-[200px]">
                <Label className="text-slate-400 text-xs mb-1 block">Buscar</Label>
                <Input placeholder="nome, telefone, cidade, produto..." value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard accent={ACCENTS.orders}   icon={<Package className="h-4 w-4" />}     label="Pedidos" value={String(stats.pedidos)} sub={`${stats.unidades} unidades`} />
          <StatCard accent={ACCENTS.revenue}  icon={<DollarSign className="h-4 w-4" />}  label="Faturamento Bruto" value={fmtBRL(stats.faturamentoBruto)} sub={`ticket ${fmtBRL(stats.ticket)}`} />
          <StatCard accent={ACCENTS.forecast} icon={<Target className="h-4 w-4" />}      label={`Previsto (${settings.deliveryRate}%)`} value={fmtBRL(stats.faturamentoPrevisto)} sub={`custo prod ${fmtBRL(stats.custoProduto)}`} />
          <StatCard accent={ACCENTS.profit}   icon={<TrendingUp className="h-4 w-4" />}  label="Lucro Previsto" value={fmtBRL(stats.lucro)} sub={`ads ${fmtBRL(stats.adSpend)} · ROAS ${stats.roas.toFixed(2)}`} highlight />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-slate-900/60 border border-slate-800 p-1 flex flex-wrap h-auto gap-1">
            <TabsTrigger value="overview" className="data-[state=active]:bg-slate-800 data-[state=active]:text-cyan-300"><LineChartIcon className="h-4 w-4 mr-1" />Visão</TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-slate-800 data-[state=active]:text-cyan-300"><Package className="h-4 w-4 mr-1" />Pedidos</TabsTrigger>
            <TabsTrigger value="ads" className="data-[state=active]:bg-slate-800 data-[state=active]:text-cyan-300"><Megaphone className="h-4 w-4 mr-1" />Anúncios</TabsTrigger>
            <TabsTrigger value="products" className="data-[state=active]:bg-slate-800 data-[state=active]:text-cyan-300"><Boxes className="h-4 w-4 mr-1" />Produtos</TabsTrigger>
            <TabsTrigger value="calc" className="data-[state=active]:bg-slate-800 data-[state=active]:text-cyan-300"><CalcIcon className="h-4 w-4 mr-1" />Calculadora</TabsTrigger>
            <TabsTrigger value="delivery" className="data-[state=active]:bg-slate-800 data-[state=active]:text-cyan-300"><Truck className="h-4 w-4 mr-1" />Entrega</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <OverviewTab chartData={chartData} />
          </TabsContent>
          <TabsContent value="orders">
            <OrdersTab
              filtered={filtered}
              forwardMap={forward.map}
              onSend={sendOrder}
              onHide={(k) => setSettings({ ...settings, hiddenOrders: [...settings.hiddenOrders, k] })}
              selected={selected}
              onToggleSelect={toggleSelect}
              onSelectAll={(rows) => {
                const allKeys = rows.map(r => orderKey(r));
                const allSelected = allKeys.every(k => selected.has(k));
                setSelected(prev => {
                  const next = new Set(prev);
                  if (allSelected) allKeys.forEach(k => next.delete(k));
                  else allKeys.forEach(k => next.add(k));
                  return next;
                });
              }}
              statusMap={orderStatus.map}
              onStatusChange={orderStatus.set}
            />
          </TabsContent>
          <TabsContent value="ads">
            <AdsTab settings={settings} setSettings={setSettings} />
          </TabsContent>
          <TabsContent value="products">
            <ProductsTab settings={settings} setSettings={setSettings} />
          </TabsContent>
          <TabsContent value="calc">
            <CalculatorTab />
          </TabsContent>
          <TabsContent value="delivery">
            <DeliveryTab rows={deliveryByProduct} settings={settings} setSettings={setSettings} />
          </TabsContent>
        </Tabs>

        <p className="text-center text-slate-500 text-xs pt-2">
          Adicione à tela inicial: compartilhar → "Adicionar à Tela de Início"
        </p>
      </div>

      {/* Settings panel */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 max-w-md">
          <DialogHeader><DialogTitle>Configurações gerais</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-slate-400 text-xs mb-1 block">Câmbio COP → BRL</Label>
              <Input type="number" step="0.0001" value={settings.copToBrl}
                onChange={(e) => setSettings({ ...settings, copToBrl: Number(e.target.value) || 0 })} className={inputCls} /></div>
            <div><Label className="text-slate-400 text-xs mb-1 block">Preço unitário (COP)</Label>
              <Input type="number" value={settings.unitPriceCop}
                onChange={(e) => setSettings({ ...settings, unitPriceCop: Number(e.target.value) || 1 })} className={inputCls} /></div>
          </div>
          <div><Label className="text-slate-400 text-xs mb-1 block">Custo padrão por unidade (BRL)</Label>
            <Input type="number" value={settings.productCost}
              onChange={(e) => setSettings({ ...settings, productCost: Number(e.target.value) || 0 })} className={inputCls} /></div>
          <div><Label className="text-slate-400 text-xs mb-1 block">Taxa de entrega padrão (%)</Label>
            <Input type="number" min={0} max={100} value={settings.deliveryRate}
              onChange={(e) => setSettings({ ...settings, deliveryRate: Number(e.target.value) || 0 })} className={inputCls} /></div>
          {settings.hiddenOrders.length > 0 && (
            <Button variant="outline" className="bg-slate-800 border-slate-700 hover:bg-slate-700"
              onClick={() => { setSettings({ ...settings, hiddenOrders: [] }); toast.success("Pedidos restaurados"); }}>
              Restaurar {settings.hiddenOrders.length} pedido(s) removido(s)
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ============== Tabs ============== */

function OverviewTab({ chartData }: { chartData: any[] }) {
  return (
    <>
      <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
        <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm font-semibold">Faturamento × Lucro por dia</CardTitle></CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `R$${Math.round(v/1000)}k`} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} formatter={(v: any) => fmtBRL2(Number(v))} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="faturamento" stroke="#34d399" strokeWidth={2} dot={false} name="Faturamento" />
              <Line type="monotone" dataKey="previsto" stroke="#fbbf24" strokeWidth={2} dot={false} name="Previsto" />
              <Line type="monotone" dataKey="lucro" stroke="#e879f9" strokeWidth={2} dot={false} name="Lucro" />
              <Line type="monotone" dataKey="ads" stroke="#22d3ee" strokeWidth={2} dot={false} name="Ads" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
        <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm font-semibold">Pedidos por dia</CardTitle></CardHeader>
        <CardContent className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} />
              <Bar dataKey="pedidos" fill="#22d3ee" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </>
  );
}

function StatusBadge({ entry }: { entry?: ForwardEntry }) {
  if (!entry) return <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">Pendente</span>;
  if (entry.status === "sending") return <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300"><Loader2 className="h-3 w-3 animate-spin" />Enviando</span>;
  if (entry.status === "sent") return <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300" title={entry.message}><CheckCircle2 className="h-3 w-3" />Enviado</span>;
  return <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-red-500/15 text-red-300" title={entry.message}><AlertCircle className="h-3 w-3" />Falhou</span>;
}

function OrdersTab({
  filtered, forwardMap, onSend, onHide,
  selected, onToggleSelect, onSelectAll,
  statusMap, onStatusChange,
}: {
  filtered: any[];
  forwardMap: Record<string, ForwardEntry>;
  onSend: (o: any) => Promise<boolean>;
  onHide: (k: string) => void;
  selected: Set<string>;
  onToggleSelect: (key: string) => void;
  onSelectAll: (rows: any[]) => void;
  statusMap: Record<string, OrderStatus>;
  onStatusChange: (key: string, status: OrderStatus) => void;
}) {
  const allChecked = filtered.length > 0 && filtered.every(o => selected.has(orderKey(o)));
  const someChecked = filtered.some(o => selected.has(orderKey(o)));
  return (
    <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-100 text-base font-semibold flex items-center justify-between">
          <span>Pedidos <span className="text-slate-500 font-normal">· {filtered.length}</span></span>
          {selected.size > 0 && (
            <span className="text-xs font-normal text-indigo-300">{selected.size} selecionado(s)</span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400 w-[40px]">
                  <Checkbox
                    checked={allChecked ? true : someChecked ? "indeterminate" : false}
                    onCheckedChange={() => onSelectAll(filtered)}
                    className="border-slate-600 data-[state=checked]:bg-indigo-500 data-[state=checked]:border-indigo-500"
                  />
                </TableHead>
                <TableHead className="text-slate-400">Identificador</TableHead>
                <TableHead className="text-slate-400">Nombres</TableHead>
                <TableHead className="text-slate-400">Apellidos</TableHead>
                <TableHead className="text-slate-400">Telefono</TableHead>
                <TableHead className="text-slate-400">Direccion</TableHead>
                <TableHead className="text-slate-400">Departamento</TableHead>
                <TableHead className="text-slate-400">Ciudad</TableHead>
                <TableHead className="text-slate-400">Product ID</TableHead>
                <TableHead className="text-slate-400">Variant ID</TableHead>
                <TableHead className="text-slate-400 text-right">Cantidad</TableHead>
                <TableHead className="text-slate-400 text-right">Precio Unit.</TableHead>
                <TableHead className="text-slate-400 text-right">Total (COP)</TableHead>
                <TableHead className="text-slate-400 text-right">Total (BRL)</TableHead>
                <TableHead className="text-slate-400">Confirmado</TableHead>
                <TableHead className="text-slate-400">Nota</TableHead>
                <TableHead className="text-slate-400">Email</TableHead>
                <TableHead className="text-slate-400">Estado</TableHead>
                <TableHead className="text-slate-400">Envio</TableHead>
                <TableHead className="text-slate-400 text-right w-[90px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow className="border-slate-800/50 hover:bg-transparent">
                  <TableCell colSpan={20} className="text-center text-slate-500 py-10">Nenhum pedido</TableCell>
                </TableRow>
              )}
              {filtered.slice().reverse().map((o) => {
                const key = orderKey(o);
                const entry = forwardMap[key];
                const sending = entry?.status === "sending";
                const isSel = selected.has(key);
                const status = statusMap[key] || "Pendiente";
                const totalCop = o.totalCop ?? o.total;
                return (
                  <TableRow key={o.idx} className={`border-slate-800/60 hover:bg-slate-800/30 ${isSel ? "bg-indigo-500/5" : ""}`}>
                    <TableCell>
                      <Checkbox
                        checked={isSel}
                        onCheckedChange={() => onToggleSelect(key)}
                        className="border-slate-600 data-[state=checked]:bg-indigo-500 data-[state=checked]:border-indigo-500"
                      />
                    </TableCell>
                    <TableCell className="text-slate-300 whitespace-nowrap text-[11px] font-mono">{o.identificador}</TableCell>
                    <TableCell className="text-slate-100 font-medium whitespace-nowrap">{o.nombres}</TableCell>
                    <TableCell className="text-slate-200 whitespace-nowrap">{o.apellidos}</TableCell>
                    <TableCell className="text-slate-300 whitespace-nowrap">{o.telefono}</TableCell>
                    <TableCell className="text-slate-300 text-xs max-w-[200px] truncate" title={o.direccion}>{o.direccion}</TableCell>
                    <TableCell className="text-slate-300 whitespace-nowrap">{o.departamento}</TableCell>
                    <TableCell className="text-slate-300 whitespace-nowrap">{o.ciudad}</TableCell>
                    <TableCell className="text-slate-400 text-xs font-mono">{o.productId || "—"}</TableCell>
                    <TableCell className="text-slate-400 text-xs font-mono">{o.variantId || "—"}</TableCell>
                    <TableCell className="text-right text-slate-200">{o.cantidad}</TableCell>
                    <TableCell className="text-right text-slate-300 text-xs whitespace-nowrap">{(o.unitPrice ?? 0).toLocaleString("es-CO")}</TableCell>
                    <TableCell className="text-right text-slate-300 text-xs whitespace-nowrap">{Number(totalCop || 0).toLocaleString("es-CO")}</TableCell>
                    <TableCell className="text-right text-emerald-300 font-semibold whitespace-nowrap">{fmtBRL(o.totalBrl)}</TableCell>
                    <TableCell className="text-slate-300 text-xs">{o.confirmado || "—"}</TableCell>
                    <TableCell className="text-slate-400 text-xs max-w-[180px] truncate" title={o.nota}>{o.nota || "—"}</TableCell>
                    <TableCell className="text-slate-300 text-xs max-w-[160px] truncate" title={o.email}>{o.email || "—"}</TableCell>
                    <TableCell>
                      <Select value={status} onValueChange={(v) => onStatusChange(key, v as OrderStatus)}>
                        <SelectTrigger className={`h-8 w-[130px] text-xs border ${STATUS_STYLES[status]}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-700 text-slate-100">
                          {ORDER_STATUSES.map(s => (
                            <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell><StatusBadge entry={entry} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onSend(o)}
                          disabled={sending}
                          className="text-slate-400 hover:text-fuchsia-300 disabled:opacity-50 p-1"
                          title={entry?.status === "sent" ? "Reenviar pedido" : "Enviar pedido"}
                        >
                          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        </button>
                        <button onClick={() => { onHide(key); toast.success("Pedido removido"); }}
                          className="text-slate-500 hover:text-red-400 p-1" title="Remover">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function AdsTab({ settings, setSettings }: { settings: Settings; setSettings: (s: Settings) => void }) {
  const [date, setDate] = useState(todayKey());
  const [amount, setAmount] = useState("");
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [note, setNote] = useState("");

  const add = () => {
    const v = parseFloat(amount.replace(",", "."));
    if (!date || isNaN(v)) return toast.error("Data e valor obrigatórios");
    setSettings({
      ...settings,
      ads: [...settings.ads, { id: `${Date.now()}-${Math.random().toString(36).slice(2,7)}`, date, amount: v, platform, note: note || undefined }],
    });
    setAmount(""); setNote("");
    toast.success("Anúncio adicionado");
  };

  const remove = (id: string) => setSettings({ ...settings, ads: settings.ads.filter(a => a.id !== id) });

  const byPlatform = useMemo(() => {
    const m = new Map<string, number>();
    settings.ads.forEach(a => m.set(a.platform, (m.get(a.platform) || 0) + a.amount));
    return [...m.entries()].map(([platform, total]) => ({ platform, total }));
  }, [settings.ads]);

  const total = settings.ads.reduce((s, a) => s + a.amount, 0);

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-3"><CardTitle className="text-slate-100 text-base">Adicionar gasto de anúncio</CardTitle></CardHeader>
        <CardContent className="grid md:grid-cols-5 gap-3">
          <div className="md:col-span-1"><Label className="text-slate-400 text-xs mb-1 block">Data</Label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} /></div>
          <div className="md:col-span-1"><Label className="text-slate-400 text-xs mb-1 block">Valor (BRL)</Label>
            <Input type="number" placeholder="0,00" value={amount} onChange={e => setAmount(e.target.value)} className={inputCls} /></div>
          <div className="md:col-span-1"><Label className="text-slate-400 text-xs mb-1 block">Plataforma</Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger className={inputCls}><SelectValue /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700 text-slate-100">
                {PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select></div>
          <div className="md:col-span-1"><Label className="text-slate-400 text-xs mb-1 block">Obs (opcional)</Label>
            <Input value={note} onChange={e => setNote(e.target.value)} placeholder="campanha..." className={inputCls} /></div>
          <div className="md:col-span-1 flex items-end">
            <Button onClick={add} className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold">Adicionar</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-3">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">Total gasto</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">{fmtBRL(total)}</p>
            <p className="text-slate-500 text-xs mt-1">{settings.ads.length} lançamento(s)</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800 md:col-span-2">
          <CardContent className="p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Por plataforma</p>
            <div className="space-y-1">
              {byPlatform.map(p => (
                <div key={p.platform} className="flex justify-between text-sm">
                  <span className="text-slate-300">{p.platform}</span>
                  <span className="text-amber-300 font-semibold">{fmtBRL(p.total)}</span>
                </div>
              ))}
              {byPlatform.length === 0 && <p className="text-slate-500 text-sm">—</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-3"><CardTitle className="text-slate-100 text-base">Histórico</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">Data</TableHead>
              <TableHead className="text-slate-400">Plataforma</TableHead>
              <TableHead className="text-slate-400">Obs</TableHead>
              <TableHead className="text-slate-400 text-right">Valor</TableHead>
              <TableHead className="text-slate-400 w-[40px]"></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {settings.ads.length === 0 && <TableRow className="border-slate-800/50"><TableCell colSpan={5} className="text-center text-slate-500 py-8">Nenhum gasto cadastrado</TableCell></TableRow>}
              {settings.ads.slice().sort((a,b) => b.date.localeCompare(a.date)).map(a => (
                <TableRow key={a.id} className="border-slate-800/60 hover:bg-slate-800/30">
                  <TableCell className="text-slate-300 text-xs">{a.date}</TableCell>
                  <TableCell className="text-slate-100">{a.platform}</TableCell>
                  <TableCell className="text-slate-400 text-xs">{a.note || "—"}</TableCell>
                  <TableCell className="text-right text-amber-300 font-semibold">{fmtBRL(a.amount)}</TableCell>
                  <TableCell><button onClick={() => remove(a.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="h-4 w-4" /></button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ProductsTab({ settings, setSettings }: { settings: Settings; setSettings: (s: Settings) => void }) {
  const [bulkCost, setBulkCost] = useState("");
  const list = Object.values(settings.products);

  const update = (id: string, patch: Partial<ProductInfo>) => {
    setSettings({ ...settings, products: { ...settings.products, [id]: { ...settings.products[id], ...patch } } });
  };

  const applyBulk = () => {
    const v = parseFloat(bulkCost.replace(",", "."));
    if (isNaN(v)) return toast.error("Informe um valor numérico");
    const next: Record<string, ProductInfo> = {};
    Object.entries(settings.products).forEach(([k, p]) => { next[k] = { ...p, cost: v }; });
    setSettings({ ...settings, products: next });
    setBulkCost("");
    toast.success(`Custo de ${Object.keys(next).length} produto(s) atualizado para ${fmtBRL2(v)}`);
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-3"><CardTitle className="text-slate-100 text-base">Atualizar custos em massa</CardTitle></CardHeader>
        <CardContent className="flex gap-3 items-end flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <Label className="text-slate-400 text-xs mb-1 block">Novo custo (BRL) para todos os produtos</Label>
            <Input type="number" placeholder="55" value={bulkCost} onChange={e => setBulkCost(e.target.value)} className={inputCls} />
          </div>
          <Button onClick={applyBulk} className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold">Aplicar a todos</Button>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-3"><CardTitle className="text-slate-100 text-base">Produtos ({list.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">Foto</TableHead>
              <TableHead className="text-slate-400">Nome</TableHead>
              <TableHead className="text-slate-400">URL da imagem</TableHead>
              <TableHead className="text-slate-400">Variant ID</TableHead>
              <TableHead className="text-slate-400 text-right">Custo (BRL)</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {list.length === 0 && <TableRow className="border-slate-800/50"><TableCell colSpan={5} className="text-center text-slate-500 py-8">Nenhum produto. Sincronize pedidos para registrar variantes automaticamente.</TableCell></TableRow>}
              {list.map(p => (
                <TableRow key={p.variantId} className="border-slate-800/60 hover:bg-slate-800/30">
                  <TableCell>{p.image ? <img src={p.image} className="w-12 h-12 rounded object-cover bg-slate-800" alt="" /> : <div className="w-12 h-12 rounded bg-slate-800 grid place-items-center text-slate-600"><Pencil className="h-4 w-4" /></div>}</TableCell>
                  <TableCell><Input value={p.name} onChange={e => update(p.variantId, { name: e.target.value })} className={`${inputCls} h-8`} /></TableCell>
                  <TableCell><Input value={p.image} onChange={e => update(p.variantId, { image: e.target.value })} placeholder="https://..." className={`${inputCls} h-8 text-xs`} /></TableCell>
                  <TableCell className="text-slate-500 text-xs font-mono">{p.variantId}</TableCell>
                  <TableCell className="text-right">
                    <Input type="number" value={p.cost} onChange={e => update(p.variantId, { cost: Number(e.target.value) || 0 })} className={`${inputCls} h-8 w-24 ml-auto text-right`} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function CalculatorTab() {
  const [commission, setCommission] = useState(340);
  const [cpa, setCpa] = useState(50);
  const [deliveryRate, setDeliveryRate] = useState(50);
  const [salesPerDay, setSalesPerDay] = useState(20);

  const lucroPedido = commission * (deliveryRate / 100) - cpa;
  const lucroDia = lucroPedido * salesPerDay;
  const lucroMes = lucroDia * 30;
  const totalAds = cpa * salesPerDay;
  const totalCom = commission * (deliveryRate / 100) * salesPerDay;
  const roas = totalAds > 0 ? totalCom / totalAds : 0;
  const margem = totalCom > 0 ? (lucroDia / totalCom) * 100 : 0;

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-3"><CardTitle className="text-slate-100 text-base flex items-center gap-2"><CalcIcon className="h-4 w-4 text-cyan-400" />Dados de entrada</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div><Label className="text-slate-400 text-xs uppercase tracking-wider">Comissão por pedido pago</Label>
            <div className="relative">
              <Input type="number" value={commission} onChange={e => setCommission(Number(e.target.value)||0)} className={`${inputCls} pr-12`} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">BRL</span>
            </div></div>
          <div><Label className="text-slate-400 text-xs uppercase tracking-wider">Custo por resultado (CPA tráfego)</Label>
            <div className="relative">
              <Input type="number" value={cpa} onChange={e => setCpa(Number(e.target.value)||0)} className={`${inputCls} pr-12`} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">BRL</span>
            </div></div>
          <div><Label className="text-slate-400 text-xs uppercase tracking-wider">Taxa de pedidos pagos</Label>
            <div className="relative">
              <Input type="number" value={deliveryRate} onChange={e => setDeliveryRate(Number(e.target.value)||0)} className={`${inputCls} pr-12`} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">%</span>
            </div></div>
          <div><Label className="text-slate-400 text-xs uppercase tracking-wider">Vendas por dia</Label>
            <div className="relative">
              <Input type="number" value={salesPerDay} onChange={e => setSalesPerDay(Number(e.target.value)||0)} className={`${inputCls} pr-16`} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">pedidos</span>
            </div></div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Card className="bg-slate-900/50 border-slate-800 ring-1 ring-emerald-500/30">
          <CardContent className="p-4">
            <p className="text-slate-400 text-xs uppercase tracking-wider">Lucro por pedido</p>
            <p className="text-3xl font-bold text-emerald-300 mt-1">{fmtBRL2(lucroPedido)}</p>
            <p className="text-slate-500 text-xs mt-1">(Comissão × Taxa entrega) − Custo resultado</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">Projeção por período</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800">
              <p className="text-slate-400 text-xs uppercase">Lucro por dia</p>
              <p className="text-xl font-bold text-emerald-300 mt-1">{fmtBRL2(lucroDia)}</p>
              <p className="text-slate-500 text-[10px] mt-1">Lucro pedido × {salesPerDay} vendas</p>
            </div>
            <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800">
              <p className="text-slate-400 text-xs uppercase">Lucro por mês</p>
              <p className="text-xl font-bold text-emerald-300 mt-1">{fmtBRL2(lucroMes)}</p>
              <p className="text-slate-500 text-[10px] mt-1">Lucro dia × 30 dias</p>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <p className="text-slate-400 text-xs uppercase">ROAS</p>
              <p className="text-2xl font-bold text-cyan-300 mt-1">{roas.toFixed(2)}x</p>
              <p className="text-slate-500 text-[10px] mt-1">Retorno sobre ads</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="p-4">
              <p className="text-slate-400 text-xs uppercase">Margem</p>
              <p className="text-2xl font-bold text-fuchsia-300 mt-1">{margem.toFixed(1)}%</p>
              <p className="text-slate-500 text-[10px] mt-1">Lucro / Comissão totais</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function DeliveryTab({ rows, settings, setSettings }: { rows: any[]; settings: Settings; setSettings: (s: Settings) => void }) {
  const update = (variantId: string, patch: Partial<DeliveryStat>) => {
    const cur = settings.delivery[variantId] || { delivered: 0, total: 0 };
    setSettings({ ...settings, delivery: { ...settings.delivery, [variantId]: { ...cur, ...patch } } });
  };

  const chart = rows.map(r => ({ name: r.name.slice(0, 14), taxa: r.total > 0 ? Math.round((r.delivered / r.total) * 100) : 0 }));

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">Taxa de entrega por produto (%)</CardTitle></CardHeader>
        <CardContent className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart} margin={{ top: 8, right: 16, bottom: 0, left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-15} textAnchor="end" height={50} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} formatter={(v: any) => `${v}%`} />
              <Bar dataKey="taxa" fill="#34d399" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-3"><CardTitle className="text-slate-100 text-base">Por variante</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow className="border-slate-800 hover:bg-transparent">
              <TableHead className="text-slate-400">Produto</TableHead>
              <TableHead className="text-slate-400 text-right">Pedidos</TableHead>
              <TableHead className="text-slate-400 text-right">Entregues</TableHead>
              <TableHead className="text-slate-400 text-right">Taxa</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {rows.length === 0 && <TableRow className="border-slate-800/50"><TableCell colSpan={4} className="text-center text-slate-500 py-8">Sem dados</TableCell></TableRow>}
              {rows.map(r => {
                const taxa = r.total > 0 ? (r.delivered / r.total) * 100 : 0;
                const color = taxa >= 50 ? "text-emerald-300" : taxa >= 35 ? "text-amber-300" : "text-red-400";
                return (
                  <TableRow key={r.variantId} className="border-slate-800/60 hover:bg-slate-800/30">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {r.image ? <img src={r.image} className="w-8 h-8 rounded object-cover bg-slate-800" alt="" /> : <div className="w-8 h-8 rounded bg-slate-800" />}
                        <span className="text-slate-100 text-sm">{r.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Input type="number" value={r.total} onChange={e => update(r.variantId, { total: Number(e.target.value) || 0 })} className={`${inputCls} h-8 w-20 ml-auto text-right`} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Input type="number" value={r.delivered} onChange={e => update(r.variantId, { delivered: Number(e.target.value) || 0 })} className={`${inputCls} h-8 w-20 ml-auto text-right`} />
                    </TableCell>
                    <TableCell className={`text-right font-bold ${color}`}>{taxa.toFixed(1)}%</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

type Accent = { ring: string; bg: string; text: string; icon: string; glow: string };
function StatCard({ icon, label, value, sub, highlight, accent }: { icon: React.ReactNode; label: string; value: string; sub?: string; highlight?: boolean; accent: Accent }) {
  return (
    <Card className={`relative overflow-hidden bg-slate-900/60 border-slate-800 backdrop-blur ring-1 ${accent.ring} ${highlight ? `shadow-xl ${accent.glow}` : ""}`}>
      <div className={`absolute inset-0 ${accent.bg} opacity-50 pointer-events-none`} />
      <CardContent className="relative p-4">
        <div className="flex items-center gap-2 text-slate-400 text-[11px] uppercase tracking-wider font-medium">
          <span className={accent.icon}>{icon}</span><span>{label}</span>
        </div>
        <div className={`mt-2 text-xl md:text-2xl font-bold ${accent.text}`}>{value}</div>
        {sub && <div className="text-[10px] text-slate-500 mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}
