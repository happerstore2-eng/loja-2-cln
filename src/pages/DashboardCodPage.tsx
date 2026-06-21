import { useEffect, useMemo, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, TrendingUp, Package, DollarSign, Target, Settings as SettingsIcon, X } from "lucide-react";
import { toast } from "sonner";

type Order = {
  idx: number;
  fecha: string;
  nombre: string;
  telefono: string;
  email: string;
  departamento: string;
  ciudad: string;
  direccion: string;
  color: string;
  talla: string;
  variantId: string;
  cantidad: number;
  total: number;
};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const ANON = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const fmtBRL = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);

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

const todayKey = () => new Date().toISOString().slice(0, 10);

type Settings = {
  productCost: number;       // custo do produto em BRL por unidade
  deliveryRate: number;      // % de entrega
  adSpendByDate: Record<string, number>; // ads em BRL
  copToBrl: number;          // taxa de conversão COP -> BRL
  unitPriceCop: number;      // preço unitário em COP (para derivar cantidad quando vier corrompida)
};

const DEFAULT_SETTINGS: Settings = {
  productCost: 55,
  deliveryRate: 40,
  adSpendByDate: {},
  copToBrl: 0.0012,
  unitPriceCop: 249000,
};

function useSettings() {
  const [s, setS] = useState<Settings>(() => {
    try {
      const raw = localStorage.getItem("cod_settings_v1");
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {}
    return DEFAULT_SETTINGS;
  });
  useEffect(() => {
    localStorage.setItem("cod_settings_v1", JSON.stringify(s));
  }, [s]);
  return [s, setS] as const;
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
    case "7d": {
      const a = new Date(now); a.setDate(now.getDate() - 6);
      return [startOfDay(a), endOfDay(now)];
    }
    case "30d": {
      const a = new Date(now); a.setDate(now.getDate() - 29);
      return [startOfDay(a), endOfDay(now)];
    }
    case "custom":
      return [from ? startOfDay(new Date(from)) : null, to ? endOfDay(new Date(to)) : null];
    case "all":
    default:
      return [null, null];
  }
}

// Tema renovado: base slate profundo, cards com acentos coloridos por métrica
const ACCENTS = {
  orders:   { ring: "ring-cyan-500/30",     bg: "bg-cyan-500/10",     text: "text-cyan-300",     icon: "text-cyan-400",     glow: "shadow-cyan-500/20" },
  revenue:  { ring: "ring-emerald-500/30",  bg: "bg-emerald-500/10",  text: "text-emerald-300",  icon: "text-emerald-400",  glow: "shadow-emerald-500/20" },
  forecast: { ring: "ring-amber-500/30",    bg: "bg-amber-500/10",    text: "text-amber-300",    icon: "text-amber-400",    glow: "shadow-amber-500/20" },
  profit:   { ring: "ring-fuchsia-500/40",  bg: "bg-fuchsia-500/10",  text: "text-fuchsia-300",  icon: "text-fuchsia-400",  glow: "shadow-fuchsia-500/30" },
};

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
  const [adInput, setAdInput] = useState("");
  const [adDate, setAdDate] = useState(todayKey());
  const [seenIds, setSeenIds] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem("cod_seen_v1") || "[]")); } catch { return new Set(); }
  });

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/cod-dashboard-orders`, {
        headers: { Authorization: `Bearer ${ANON}`, apikey: ANON },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Falha");
      const list: Order[] = data.orders || [];

      const newOnes = list.filter(o => !seenIds.has(`${o.fecha}|${o.telefono}|${o.total}`));
      if (newOnes.length && seenIds.size > 0) {
        newOnes.forEach(o => {
          toast.success(`Nova venda — ${fmtBRL(o.total * settings.copToBrl)}`, {
            description: `${o.nombre} · ${o.ciudad}`,
          });
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification("Nova venda COD", {
                body: `${fmtBRL(o.total * settings.copToBrl)} — ${o.nombre} (${o.ciudad})`,
                icon: "/cod-icon.svg",
              });
            } catch {}
          }
        });
      }
      const next = new Set(seenIds);
      list.forEach(o => next.add(`${o.fecha}|${o.telefono}|${o.total}`));
      setSeenIds(next);
      localStorage.setItem("cod_seen_v1", JSON.stringify([...next]));

      setOrders(list);
      setLastSync(new Date());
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
      m.content = content;
      document.head.appendChild(m); metas.push(m);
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

  // Normaliza linhas: se cantidad parecer corrompida (>20 ou 0), deriva do total / preço unitário.
  // Converte total de COP -> BRL.
  const normalized = useMemo(() => {
    const unit = Math.max(1, settings.unitPriceCop);
    return orders.map((o) => {
      let qtd = Number(o.cantidad) || 0;
      const totalCop = Number(o.total) || 0;
      if (qtd <= 0 || qtd > 20) {
        const derived = Math.round(totalCop / unit);
        qtd = Math.max(1, Math.min(10, derived || 1));
      }
      const totalBrl = totalCop * settings.copToBrl;
      return { ...o, cantidad: qtd, totalBrl, totalCop };
    });
  }, [orders, settings.copToBrl, settings.unitPriceCop]);

  const filtered = useMemo(() => {
    const [a, b] = rangeBounds(range, from, to);
    const ql = q.trim().toLowerCase();
    return normalized.filter(o => {
      const d = parseFecha(o.fecha);
      if (a && (!d || d < a)) return false;
      if (b && (!d || d > b)) return false;
      if (ql) {
        const hay = `${o.nombre} ${o.telefono} ${o.ciudad} ${o.departamento} ${o.color} ${o.talla}`.toLowerCase();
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
    const custoProduto = unidades * settings.productCost * taxa;

    const [a, b] = rangeBounds(range, from, to);
    const adSpend = Object.entries(settings.adSpendByDate).reduce((s, [k, v]) => {
      const d = new Date(k + "T12:00:00");
      if (a && d < a) return s;
      if (b && d > b) return s;
      return s + (Number(v) || 0);
    }, 0);

    const lucro = faturamentoPrevisto - custoProduto - adSpend;
    const roas = adSpend > 0 ? faturamentoPrevisto / adSpend : 0;
    const ticket = pedidos > 0 ? faturamentoBruto / pedidos : 0;
    return { pedidos, unidades, faturamentoBruto, faturamentoPrevisto, custoProduto, adSpend, lucro, roas, ticket };
  }, [filtered, settings, range, from, to]);

  const setAd = () => {
    const v = parseFloat(adInput.replace(",", "."));
    if (!adDate || isNaN(v)) return toast.error("Data e valor obrigatórios");
    setSettings({ ...settings, adSpendByDate: { ...settings.adSpendByDate, [adDate]: v } });
    setAdInput("");
    toast.success("Custo de anúncio salvo");
  };

  const inputCls = "bg-slate-900/60 border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:ring-cyan-500/40";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 relative overflow-x-hidden">
      {/* glow orbs */}
      <div aria-hidden className="pointer-events-none fixed -top-40 -left-40 w-[480px] h-[480px] rounded-full bg-cyan-500/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none fixed -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-fuchsia-500/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none fixed top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-emerald-500/5 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-cyan-300 via-emerald-300 to-fuchsia-300 bg-clip-text text-transparent">
                COD Dashboard
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {lastSync ? `Última sincronização: ${lastSync.toLocaleTimeString("pt-BR")}` : "Aguardando sincronização..."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => load()}
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-emerald-500 hover:opacity-90 text-slate-950 font-semibold shadow-lg shadow-cyan-500/20 border-0"
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} /> Sincronizar
            </Button>
            <Button
              onClick={() => setShowSettings(true)}
              variant="outline"
              className="bg-slate-900/60 border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
            >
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
                  <SelectTrigger className={`w-[140px] ${inputCls}`}>
                    <SelectValue />
                  </SelectTrigger>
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
                  <div>
                    <Label className="text-slate-400 text-xs mb-1 block">De</Label>
                    <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <Label className="text-slate-400 text-xs mb-1 block">Até</Label>
                    <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
                  </div>
                </>
              )}
              <div className="flex-1 min-w-[200px]">
                <Label className="text-slate-400 text-xs mb-1 block">Buscar</Label>
                <Input placeholder="nome, telefone, cidade..." value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard accent={ACCENTS.orders} icon={<Package className="h-4 w-4" />} label="Pedidos" value={String(stats.pedidos)} sub={`${stats.unidades} unidades`} />
          <StatCard accent={ACCENTS.revenue} icon={<DollarSign className="h-4 w-4" />} label="Faturamento Bruto" value={fmtBRL(stats.faturamentoBruto)} sub={`ticket ${fmtBRL(stats.ticket)}`} />
          <StatCard accent={ACCENTS.forecast} icon={<Target className="h-4 w-4" />} label={`Previsto (${settings.deliveryRate}%)`} value={fmtBRL(stats.faturamentoPrevisto)} sub={`custo prod ${fmtBRL(stats.custoProduto)}`} />
          <StatCard accent={ACCENTS.profit} icon={<TrendingUp className="h-4 w-4" />} label="Lucro Previsto" value={fmtBRL(stats.lucro)} sub={`ads ${fmtBRL(stats.adSpend)} · ROAS ${stats.roas.toFixed(2)}`} highlight />
        </div>

        {/* Orders */}
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-slate-100 text-base font-semibold">
              Pedidos <span className="text-slate-500 font-normal">· {filtered.length}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-800 hover:bg-transparent">
                    <TableHead className="text-slate-400 font-medium">Data</TableHead>
                    <TableHead className="text-slate-400 font-medium">Cliente</TableHead>
                    <TableHead className="text-slate-400 font-medium">Telefone</TableHead>
                    <TableHead className="text-slate-400 font-medium">Cidade</TableHead>
                    <TableHead className="text-slate-400 font-medium">Variante</TableHead>
                    <TableHead className="text-slate-400 font-medium text-right">Qtd</TableHead>
                    <TableHead className="text-slate-400 font-medium text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow className="border-slate-800/50 hover:bg-transparent">
                      <TableCell colSpan={7} className="text-center text-slate-500 py-10">
                        Nenhum pedido no período
                      </TableCell>
                    </TableRow>
                  )}
                  {filtered.slice().reverse().map((o) => (
                    <TableRow key={o.idx} className="border-slate-800/60 hover:bg-slate-800/30">
                      <TableCell className="text-slate-300 whitespace-nowrap text-xs">{o.fecha}</TableCell>
                      <TableCell className="text-slate-100 font-medium">{o.nombre}</TableCell>
                      <TableCell className="text-slate-300">{o.telefono}</TableCell>
                      <TableCell className="text-slate-300">{o.ciudad}</TableCell>
                      <TableCell className="text-slate-400 text-xs">{o.color} / {o.talla}</TableCell>
                      <TableCell className="text-right text-slate-200">{o.cantidad}</TableCell>
                      <TableCell className="text-right text-emerald-300 font-semibold">{fmtBRL(o.totalBrl)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-slate-500 text-xs pt-2">
          Adicione à tela inicial do iPhone: compartilhar → "Adicionar à Tela de Início"
        </p>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-end md:items-center justify-center p-4" onClick={() => setShowSettings(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-2xl shadow-cyan-500/10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-slate-100 font-bold text-lg">Configurações</h2>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-slate-400 text-xs mb-1 block">Câmbio COP → BRL</Label>
                <Input
                  type="number" step="0.0001"
                  value={settings.copToBrl}
                  onChange={(e) => setSettings({ ...settings, copToBrl: Number(e.target.value) || 0 })}
                  className={inputCls}
                />
              </div>
              <div>
                <Label className="text-slate-400 text-xs mb-1 block">Preço unitário (COP)</Label>
                <Input
                  type="number"
                  value={settings.unitPriceCop}
                  onChange={(e) => setSettings({ ...settings, unitPriceCop: Number(e.target.value) || 1 })}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <Label className="text-slate-400 text-xs mb-1 block">Custo do produto (BRL) — por unidade</Label>
              <Input
                type="number"
                value={settings.productCost}
                onChange={(e) => setSettings({ ...settings, productCost: Number(e.target.value) || 0 })}
                className={inputCls}
              />
            </div>

            <div>
              <Label className="text-slate-400 text-xs mb-1 block">Taxa de efetividade de entrega (%)</Label>
              <Input
                type="number" min={0} max={100}
                value={settings.deliveryRate}
                onChange={(e) => setSettings({ ...settings, deliveryRate: Number(e.target.value) || 0 })}
                className={inputCls}
              />
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2">
              <Label className="text-slate-400 text-xs">Adicionar custo de anúncio</Label>
              <div className="flex gap-2">
                <Input type="date" value={adDate} onChange={(e) => setAdDate(e.target.value)} className={inputCls} />
                <Input type="number" placeholder="R$" value={adInput} onChange={(e) => setAdInput(e.target.value)} className={inputCls} />
                <Button onClick={setAd} className="bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold hover:opacity-90">+</Button>
              </div>
              <div className="max-h-40 overflow-auto text-xs space-y-1 mt-2">
                {Object.entries(settings.adSpendByDate).sort(([a],[b]) => b.localeCompare(a)).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between border border-slate-800 bg-slate-950/50 rounded-lg px-3 py-2">
                    <span className="text-slate-300">{k}</span>
                    <span className="text-amber-300 font-semibold">{fmtBRL(Number(v))}</span>
                    <button
                      onClick={() => {
                        const next = { ...settings.adSpendByDate }; delete next[k];
                        setSettings({ ...settings, adSpendByDate: next });
                      }}
                      className="text-slate-500 hover:text-red-400"><X className="h-3 w-3" /></button>
                  </div>
                ))}
                {Object.keys(settings.adSpendByDate).length === 0 && (
                  <p className="text-slate-500 text-center py-2">nenhum custo cadastrado</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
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
        <div className={`mt-2 text-xl md:text-2xl font-bold ${accent.text}`}>
          {value}
        </div>
        {sub && <div className="text-[10px] text-slate-500 mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}
