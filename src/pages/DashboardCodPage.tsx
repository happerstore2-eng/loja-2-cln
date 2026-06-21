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

const fmtCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

// es-CO date parser: "20/06/2026, 14:35:22" or similar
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
  productCost: number;
  deliveryRate: number; // 0-100
  adSpendByDate: Record<string, number>;
};

const DEFAULT_SETTINGS: Settings = {
  productCost: 45000,
  deliveryRate: 40,
  adSpendByDate: {},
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

      // Detect new orders
      const newOnes = list.filter(o => !seenIds.has(`${o.fecha}|${o.telefono}|${o.total}`));
      if (newOnes.length && seenIds.size > 0) {
        newOnes.forEach(o => {
          toast.success(`🟢 Nova venda — ${fmtCOP(o.total)}`, {
            description: `${o.nombre} · ${o.ciudad}`,
          });
          if ("Notification" in window && Notification.permission === "granted") {
            try {
              new Notification("🟢 Nova venda COD", {
                body: `${fmtCOP(o.total)} — ${o.nombre} (${o.ciudad})`,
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
    // Manifest + apple meta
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
    add("theme-color", "#00ff66");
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

  const filtered = useMemo(() => {
    const [a, b] = rangeBounds(range, from, to);
    const ql = q.trim().toLowerCase();
    return orders.filter(o => {
      const d = parseFecha(o.fecha);
      if (a && (!d || d < a)) return false;
      if (b && (!d || d > b)) return false;
      if (ql) {
        const hay = `${o.nombre} ${o.telefono} ${o.ciudad} ${o.departamento} ${o.color} ${o.talla}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });
  }, [orders, range, from, to, q]);

  const stats = useMemo(() => {
    const pedidos = filtered.length;
    const unidades = filtered.reduce((s, o) => s + o.cantidad, 0);
    const faturamentoBruto = filtered.reduce((s, o) => s + o.total, 0);
    const taxa = Math.max(0, Math.min(100, settings.deliveryRate)) / 100;
    const faturamentoPrevisto = faturamentoBruto * taxa;
    const custoProduto = unidades * settings.productCost * taxa;

    // Ad spend: sum entries that fall in selected range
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

  return (
    <div className="min-h-screen bg-black text-[#00ff66] font-mono relative overflow-x-hidden">
      {/* matrix grid bg */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(#00ff66 1px, transparent 1px), linear-gradient(90deg, #00ff66 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-[#00ff66] drop-shadow-[0_0_8px_#00ff66]">
              &gt; COD_DASHBOARD
            </h1>
            <p className="text-xs text-[#00ff66]/60">
              {lastSync ? `sync: ${lastSync.toLocaleTimeString("pt-BR")}` : "aguardando sync..."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => load()}
              disabled={loading}
              className="bg-[#00ff66]/10 hover:bg-[#00ff66]/20 border border-[#00ff66] text-[#00ff66] shadow-[0_0_12px_#00ff6644]"
            >
              <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} /> Sync
            </Button>
            <Button
              onClick={() => setShowSettings(true)}
              className="bg-transparent hover:bg-[#00ff66]/10 border border-[#00ff66] text-[#00ff66]"
            >
              <SettingsIcon className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-end">
          <div>
            <Label className="text-[#00ff66]/70 text-xs">Período</Label>
            <Select value={range} onValueChange={(v) => setRange(v as Range)}>
              <SelectTrigger className="w-[140px] bg-black border-[#00ff66]/40 text-[#00ff66]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-black border-[#00ff66]/40 text-[#00ff66]">
                <SelectItem value="today">Hoje</SelectItem>
                <SelectItem value="yesterday">Ontem</SelectItem>
                <SelectItem value="7d">7 dias</SelectItem>
                <SelectItem value="30d">30 dias</SelectItem>
                <SelectItem value="all">Tudo</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {range === "custom" && (
            <>
              <div>
                <Label className="text-[#00ff66]/70 text-xs">De</Label>
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
                  className="bg-black border-[#00ff66]/40 text-[#00ff66]" />
              </div>
              <div>
                <Label className="text-[#00ff66]/70 text-xs">Até</Label>
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)}
                  className="bg-black border-[#00ff66]/40 text-[#00ff66]" />
              </div>
            </>
          )}
          <div className="flex-1 min-w-[200px]">
            <Label className="text-[#00ff66]/70 text-xs">Buscar</Label>
            <Input placeholder="nome, telefone, cidade..." value={q} onChange={(e) => setQ(e.target.value)}
              className="bg-black border-[#00ff66]/40 text-[#00ff66] placeholder:text-[#00ff66]/30" />
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Package className="h-4 w-4" />} label="Pedidos" value={String(stats.pedidos)} sub={`${stats.unidades} un.`} />
          <StatCard icon={<DollarSign className="h-4 w-4" />} label="Faturam. Bruto" value={fmtCOP(stats.faturamentoBruto)} sub={`ticket ${fmtCOP(stats.ticket)}`} />
          <StatCard icon={<Target className="h-4 w-4" />} label={`Previsto (${settings.deliveryRate}%)`} value={fmtCOP(stats.faturamentoPrevisto)} sub={`custo prod ${fmtCOP(stats.custoProduto)}`} />
          <StatCard icon={<TrendingUp className="h-4 w-4" />} label="Lucro Previsto" value={fmtCOP(stats.lucro)} sub={`ads ${fmtCOP(stats.adSpend)} · ROAS ${stats.roas.toFixed(2)}`} highlight />
        </div>

        {/* Orders */}
        <Card className="bg-black/60 border-[#00ff66]/30 backdrop-blur">
          <CardHeader className="pb-2">
            <CardTitle className="text-[#00ff66] text-base tracking-wider">PEDIDOS [{filtered.length}]</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-[#00ff66]/20 hover:bg-transparent">
                    <TableHead className="text-[#00ff66]/70">Data</TableHead>
                    <TableHead className="text-[#00ff66]/70">Cliente</TableHead>
                    <TableHead className="text-[#00ff66]/70">Telefone</TableHead>
                    <TableHead className="text-[#00ff66]/70">Cidade</TableHead>
                    <TableHead className="text-[#00ff66]/70">Variante</TableHead>
                    <TableHead className="text-[#00ff66]/70 text-right">Qtd</TableHead>
                    <TableHead className="text-[#00ff66]/70 text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow className="border-[#00ff66]/10">
                      <TableCell colSpan={7} className="text-center text-[#00ff66]/40 py-8">
                        nenhum pedido no período
                      </TableCell>
                    </TableRow>
                  )}
                  {filtered.slice().reverse().map((o) => (
                    <TableRow key={o.idx} className="border-[#00ff66]/10 hover:bg-[#00ff66]/5">
                      <TableCell className="text-[#00ff66]/90 whitespace-nowrap">{o.fecha}</TableCell>
                      <TableCell className="text-[#00ff66]">{o.nombre}</TableCell>
                      <TableCell className="text-[#00ff66]/80">{o.telefono}</TableCell>
                      <TableCell className="text-[#00ff66]/80">{o.ciudad}</TableCell>
                      <TableCell className="text-[#00ff66]/70 text-xs">{o.color} / {o.talla}</TableCell>
                      <TableCell className="text-right text-[#00ff66]">{o.cantidad}</TableCell>
                      <TableCell className="text-right text-[#00ff66] font-bold">{fmtCOP(o.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-[#00ff66]/30 text-xs pt-2">
          [ adicione à tela inicial do iPhone: compartilhar → "Adicionar à Tela de Início" ]
        </p>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center p-4" onClick={() => setShowSettings(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-black border border-[#00ff66] rounded-xl p-5 shadow-[0_0_30px_#00ff6633] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[#00ff66] font-bold tracking-wider">&gt; CONFIG</h2>
              <button onClick={() => setShowSettings(false)} className="text-[#00ff66]/60 hover:text-[#00ff66]"><X className="h-5 w-5" /></button>
            </div>

            <div>
              <Label className="text-[#00ff66]/70 text-xs">Custo do produto (Vomero CO) — por unidade</Label>
              <Input
                type="number"
                value={settings.productCost}
                onChange={(e) => setSettings({ ...settings, productCost: Number(e.target.value) || 0 })}
                className="bg-black border-[#00ff66]/40 text-[#00ff66]"
              />
            </div>

            <div>
              <Label className="text-[#00ff66]/70 text-xs">Taxa de efetividade de entrega (%)</Label>
              <Input
                type="number" min={0} max={100}
                value={settings.deliveryRate}
                onChange={(e) => setSettings({ ...settings, deliveryRate: Number(e.target.value) || 0 })}
                className="bg-black border-[#00ff66]/40 text-[#00ff66]"
              />
            </div>

            <div className="border-t border-[#00ff66]/20 pt-3 space-y-2">
              <Label className="text-[#00ff66]/70 text-xs">Adicionar custo de anúncio</Label>
              <div className="flex gap-2">
                <Input type="date" value={adDate} onChange={(e) => setAdDate(e.target.value)} className="bg-black border-[#00ff66]/40 text-[#00ff66]" />
                <Input type="number" placeholder="COP" value={adInput} onChange={(e) => setAdInput(e.target.value)} className="bg-black border-[#00ff66]/40 text-[#00ff66]" />
                <Button onClick={setAd} className="bg-[#00ff66] text-black hover:bg-[#00ff66]/80">+</Button>
              </div>
              <div className="max-h-40 overflow-auto text-xs space-y-1">
                {Object.entries(settings.adSpendByDate).sort(([a],[b]) => b.localeCompare(a)).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between border border-[#00ff66]/15 rounded px-2 py-1">
                    <span className="text-[#00ff66]/80">{k}</span>
                    <span className="text-[#00ff66]">{fmtCOP(Number(v))}</span>
                    <button
                      onClick={() => {
                        const next = { ...settings.adSpendByDate }; delete next[k];
                        setSettings({ ...settings, adSpendByDate: next });
                      }}
                      className="text-[#00ff66]/50 hover:text-red-400"><X className="h-3 w-3" /></button>
                  </div>
                ))}
                {Object.keys(settings.adSpendByDate).length === 0 && (
                  <p className="text-[#00ff66]/40 text-center py-2">nenhum custo cadastrado</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, highlight }: { icon: React.ReactNode; label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <Card className={`bg-black/60 border ${highlight ? "border-[#00ff66] shadow-[0_0_20px_#00ff6633]" : "border-[#00ff66]/30"} backdrop-blur`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-[#00ff66]/70 text-xs uppercase tracking-wider">
          {icon}<span>{label}</span>
        </div>
        <div className={`mt-1 text-xl md:text-2xl font-bold ${highlight ? "text-[#00ff66] drop-shadow-[0_0_8px_#00ff66]" : "text-[#00ff66]"}`}>
          {value}
        </div>
        {sub && <div className="text-[10px] text-[#00ff66]/50 mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}
