import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, Legend,
} from "recharts";
import {
  Loader2, RefreshCw, TrendingUp, TrendingDown, DollarSign, ShoppingBag, Target,
  Percent, Trash2, Plus, Store as StoreIcon, ArrowUpRight, ArrowDownRight,
  Receipt, Megaphone, Activity, Calendar, ListOrdered, Save,
} from "lucide-react";
import AdAccountsPanel from "@/components/admin/AdAccountsPanel";

const PWD_KEY = "orders-admin-pwd";
type Granularity = "day" | "week" | "month";

async function call(pwd: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("accounting-admin", {
    body, headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

// Display currency state (module-level, synced by component each render)
const FX_KEY = "acc-fx-brl-per-usd";
const CUR_KEY = "acc-display-currency";
let __displayCurrency: "USD" | "BRL" = (typeof window !== "undefined" && (localStorage.getItem(CUR_KEY) as any)) || "USD";
let __fxRate: number = (typeof window !== "undefined" && Number(localStorage.getItem(FX_KEY))) || 5.4;

function fmtBRL(n: number) {
  const val = __displayCurrency === "BRL" ? (n || 0) * __fxRate : (n || 0);
  const locale = __displayCurrency === "BRL" ? "pt-BR" : "en-US";
  return new Intl.NumberFormat(locale, { style: "currency", currency: __displayCurrency, maximumFractionDigits: 2 }).format(val);
}
function ymd(d: Date) {
  // Format as YYYY-MM-DD in São Paulo timezone (avoids UTC rollover bug)
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${day}`;
}
function pctDelta(cur: number, prev: number): number | null {
  if (!prev) return cur > 0 ? 100 : null;
  return +(((cur - prev) / Math.abs(prev)) * 100).toFixed(1);
}

const PRESETS = [
  { key: "today", label: "Hoje", days: 0 },
  { key: "yesterday", label: "Ontem", days: 1, yesterday: true },
  { key: "7d", label: "7 dias", days: 6 },
  { key: "30d", label: "30 dias", days: 29 },
  { key: "90d", label: "90 dias", days: 89 },
  { key: "all", label: "Todo o histórico", days: 0 },
];

export default function AdminAccountingPage() {
  const [pwd] = useState<string>(() => sessionStorage.getItem(PWD_KEY) || "");
  const [authed] = useState(true);
  const [loading, setLoading] = useState(false);


  const [preset, setPreset] = useState("30d");
  const [granularity, setGranularity] = useState<Granularity>("day");
  const today = useMemo(() => ymd(new Date()), []);
  const [from, setFrom] = useState<string>(() => {
    const d = new Date(); d.setDate(d.getDate() - 29); return ymd(d);
  });
  const [to, setTo] = useState<string>(today);

  const [summary, setSummary] = useState<any>(null);
  const [stores, setStores] = useState<{ id: string; label: string; domain?: string }[]>([]);
  const [costs, setCosts] = useState<any[]>([]);
  const [adSpend, setAdSpend] = useState<any[]>([]);
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [ordersStats, setOrdersStats] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("ads");
  const [ordersStoreFilter, setOrdersStoreFilter] = useState<string>("all");

  const [costForm, setCostForm] = useState({ product_id: "", product_title: "", cost: "" });
  const [adForm, setAdForm] = useState({ start_date: today, end_date: today, store_id: "", platform: "facebook", amount: "" });
  const [inlineCostEdits, setInlineCostEdits] = useState<Record<string, string>>({});
  const [savingCosts, setSavingCosts] = useState<Record<string, boolean>>({});

  // Currency display toggle (USD source → optional BRL conversion)
  const [displayCurrency, setDisplayCurrency] = useState<"USD" | "BRL">(__displayCurrency);
  const [fxRate, setFxRate] = useState<number>(__fxRate);
  // Sync module-level so fmtBRL() reflects current UI
  __displayCurrency = displayCurrency;
  __fxRate = fxRate;
  useEffect(() => { localStorage.setItem(CUR_KEY, displayCurrency); }, [displayCurrency]);
  useEffect(() => { if (fxRate > 0) localStorage.setItem(FX_KEY, String(fxRate)); }, [fxRate]);




  const applyPreset = useCallback((k: string) => {
    setPreset(k);
    const p = PRESETS.find((x) => x.key === k);
    if (!p) return;
    const base = new Date();
    if (k === "all") {
      setFrom("2000-01-01"); setTo(ymd(base)); setGranularity("month");
      return;
    }
    if ((p as any).yesterday) {
      const y = new Date(base); y.setDate(base.getDate() - 1);
      setFrom(ymd(y)); setTo(ymd(y)); setGranularity("day");
    } else {
      const f = new Date(); f.setDate(base.getDate() - p.days);
      setFrom(ymd(f)); setTo(ymd(base));
      setGranularity(p.days <= 6 ? "day" : p.days <= 60 ? "day" : "week");
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!pwd) return;
    setLoading(true);
    try {
      const [s, st, c, a] = await Promise.all([
        call(pwd, { action: "summary", from, to, granularity }),
        call(pwd, { action: "list_stores" }),
        call(pwd, { action: "list_costs" }),
        call(pwd, { action: "list_ad_spend", from, to }),
      ]);
      setSummary(s); setStores(st.stores || []); setCosts(c.costs || []); setAdSpend(a.ad_spend || []);
      if (!adForm.store_id && st.stores?.[0]) setAdForm((f) => ({ ...f, store_id: st.stores[0].id }));
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [pwd, from, to, granularity, adForm.store_id]);

  useEffect(() => { if (authed) refresh(); }, [authed, from, to, granularity, refresh]);

  const saveCost = async () => {
    if (!costForm.product_id && !costForm.product_title) return toast.error("Informe o produto");
    try {
      await call(pwd, {
        action: "upsert_cost",
        product_id: costForm.product_id || undefined,
        product_title: costForm.product_title,
        cost: Number(costForm.cost),
      });
      toast.success("Custo salvo"); setCostForm({ product_id: "", product_title: "", cost: "" }); refresh();
    } catch (e: any) { toast.error(e.message); }
  };
  const delCost = async (row: any) => {
    if (!confirm(`Remover custo de ${row.product_title || row.name || row.sku}?`)) return;
    try {
      await call(pwd, { action: "delete_cost", product_id: row.product_id || undefined, sku: row.product_id ? undefined : row.sku });
      refresh();
    } catch (e: any) { toast.error(e.message); }
  };
  const saveInlineCost = async (product_id: string, product_title: string) => {
    const val = inlineCostEdits[product_id];
    if (val == null || val === "") return;
    if (!Number.isFinite(Number(val)) || Number(val) < 0) return toast.error("Informe um custo válido");
    setSavingCosts((s) => ({ ...s, [product_id]: true }));
    try {
      await call(pwd, { action: "upsert_cost", product_id, product_title, cost: Number(val) });
      toast.success("Custo salvo");
      setInlineCostEdits((s) => { const n = { ...s }; delete n[product_id]; return n; });
      await refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setSavingCosts((s) => ({ ...s, [product_id]: false })); }
  };
  const syncCostsFromOrders = async () => {
    if (!confirm("Buscar todos os produtos dos pedidos (últimos 90 dias) e adicionar à tabela de custos?")) return;
    try {
      setLoading(true);
      const r = await call(pwd, { action: "sync_costs_from_orders", days: 90 });
      toast.success(`Sincronizado: ${r.created} novos, ${r.updated} atualizados (${r.scanned_products} produtos)`);
      refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };
  const syncCostsFromWhop = async () => {
    try {
      setLoading(true);
      const r = await call(pwd, { action: "sync_costs_from_whop" });
      toast.success(`Whop: ${r.created} novos, ${r.updated} atualizados (${r.scanned_products} produtos)`);
      refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };
  const saveAd = async () => {
    if (!adForm.start_date || !adForm.end_date || !adForm.store_id || !adForm.platform) return toast.error("Preencha todos os campos");
    if (adForm.end_date < adForm.start_date) return toast.error("Data final deve ser >= inicial");
    try {
      await call(pwd, {
        action: "upsert_ad_spend",
        start_date: adForm.start_date,
        end_date: adForm.end_date,
        store_id: adForm.store_id,
        platform: adForm.platform,
        amount: Number(adForm.amount),
      });
      toast.success("Gasto salvo"); setAdForm({ ...adForm, amount: "" }); refresh();
    } catch (e: any) { toast.error(e.message); }
  };
  const delAd = async (id: string) => {
    try { await call(pwd, { action: "delete_ad_spend", id }); refresh(); } catch (e: any) { toast.error(e.message); }
  };

  const loadOrders = useCallback(async () => {
    if (!pwd) return;
    setOrdersLoading(true);
    try {
      const r = await call(pwd, { action: "list_orders", from, to });
      setOrdersList(r.orders || []);
      setOrdersStats(r.stats || []);
      if (r.errors?.length) toast.warning("Algumas lojas não responderam; os pedidos disponíveis foram carregados.");
    } catch (e: any) { toast.error(e.message); }
    finally { setOrdersLoading(false); }
  }, [pwd, from, to]);

  useEffect(() => {
    if (activeTab === "orders") loadOrders();
  }, [activeTab, loadOrders, summary]);




  const totals = summary?.totals || { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null, cpa: null, aov: 0 };
  const dayToday = summary?.today || { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null };
  const dayYest = summary?.yesterday || { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null };
  const series = summary?.series || [];
  const storesSum = summary?.stores || [];
  const topProducts = summary?.top_products || [];

  const costEditor = (p: any) => {
    if (!p.product_id) return <span className="text-xs text-muted-foreground">Sem ID de produto</span>;
    const current = inlineCostEdits[p.product_id];
    const stored = costs.find((c: any) => c.product_id === p.product_id);
    const value = current ?? (stored ? Number(stored.cost).toFixed(2) : p.qty > 0 ? (p.cost / p.qty).toFixed(2) : "");
    const saving = savingCosts[p.product_id] === true;
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="space-y-1">
          <Label htmlFor={`rank-cost-${p.product_id}`} className="block text-[10px] text-muted-foreground">Custo unit. (USD)</Label>
          <Input id={`rank-cost-${p.product_id}`} aria-label={`Custo unitário de ${p.title}`} type="number" min="0" step="0.01" inputMode="decimal"
            value={value} disabled={saving} onChange={(e) => setInlineCostEdits((s) => ({ ...s, [p.product_id]: e.target.value }))}
            onKeyDown={(e) => { if (e.key === "Enter") saveInlineCost(p.product_id, p.title); }}
            placeholder="0.00" className="h-8 w-24 bg-background text-right text-xs font-mono" />
        </div>
        <Button variant="outline" size="icon" aria-label={`Salvar custo de ${p.title}`} title="Salvar custo" className="mt-4 h-8 w-8 text-primary"
          disabled={saving || current == null || current === ""} onClick={() => saveInlineCost(p.product_id, p.title)}>
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-foreground">
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-5">
        {/* Compact toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center rounded-lg border border-zinc-800 bg-black overflow-hidden">
            <button
              onClick={() => setDisplayCurrency("USD")}
              className={`px-3 h-9 text-xs font-semibold transition ${displayCurrency === "USD" ? "bg-emerald-500 text-black" : "text-zinc-400 hover:text-white"}`}
            >USD</button>
            <button
              onClick={() => setDisplayCurrency("BRL")}
              className={`px-3 h-9 text-xs font-semibold transition ${displayCurrency === "BRL" ? "bg-emerald-500 text-black" : "text-zinc-400 hover:text-white"}`}
            >BRL</button>
          </div>
          {displayCurrency === "BRL" && (
            <div className="flex items-center gap-1 bg-black border border-zinc-800 rounded-lg px-2 h-9">
              <span className="text-[10px] text-zinc-500 uppercase">1 USD =</span>
              <Input
                type="number" step="0.01" value={fxRate}
                onChange={(e) => setFxRate(Number(e.target.value) || 0)}
                className="bg-transparent border-0 text-white h-7 w-16 text-xs p-0 focus-visible:ring-0"
              />
              <span className="text-[10px] text-zinc-500">BRL</span>
            </div>
          )}
          <Button onClick={refresh} disabled={loading} size="sm" className="h-9 ml-auto bg-emerald-500 hover:bg-emerald-400 text-black font-semibold">
            <RefreshCw className={`w-4 h-4 sm:mr-2 ${loading ? "animate-spin" : ""}`} /> <span className="hidden sm:inline">Atualizar</span>
          </Button>
        </div>


        {/* HOJE vs ONTEM — Hero */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <DayHero title="Hoje" data={dayToday} compareTo={dayYest} highlight />
          <DayHero title="Ontem" data={dayYest} muted />
        </div>

        {/* Period selector */}
        <Card className="bg-[#0d0d0d] border-zinc-800/60">
          <CardContent className="p-3 sm:p-4 flex flex-wrap gap-3 items-end justify-between">
            <div className="flex gap-1.5 sm:gap-2 flex-wrap items-center">
              <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
              {PRESETS.map((p) => (
                <button key={p.key} onClick={() => applyPreset(p.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    preset === p.key
                      ? "bg-emerald-500 text-black"
                      : "bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800"
                  }`}>{p.label}</button>
              ))}
            </div>
            <div className="flex gap-2 items-end w-full sm:w-auto">
              <div className="flex-1 sm:flex-none">
                <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">De</Label>
                <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPreset("custom"); }}
                  className="bg-black border-zinc-800 text-white h-9 w-full sm:w-36 text-xs" />
              </div>
              <div className="flex-1 sm:flex-none">
                <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Até</Label>
                <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPreset("custom"); }}
                  className="bg-black border-zinc-800 text-white h-9 w-full sm:w-36 text-xs" />
              </div>
              <div className="flex-1 sm:flex-none">
                <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Agrupar</Label>
                <Select value={granularity} onValueChange={(v) => setGranularity(v as Granularity)}>
                  <SelectTrigger className="bg-black border-zinc-800 text-white h-9 w-full sm:w-28 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    <SelectItem value="day">Dia</SelectItem>
                    <SelectItem value="week">Semana</SelectItem>
                    <SelectItem value="month">Mês</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lucro líquido — hero */}
        <div className="rounded-2xl p-5 bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-300 text-black">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">Lucro Líquido</h3>
              <div className="text-3xl md:text-4xl font-bold font-mono mt-1">{fmtBRL(totals.profit)}</div>
              <div className="mt-1 flex items-center gap-3 text-xs font-semibold">
                {pctDelta(dayToday.profit || 0, dayYest.profit || 0) != null && (
                  <span>▲ {pctDelta(dayToday.profit || 0, dayYest.profit || 0)}% vs ontem</span>
                )}
                <span>Margem {totals.margin}%</span>
                <span>ROAS {totals.roas != null ? `${totals.roas}x` : "—"}</span>
              </div>
            </div>
            <div className="hidden sm:flex items-end gap-1.5 h-20">
              {series.slice(-8).map((s: any, i: number) => {
                const max = Math.max(...series.slice(-8).map((x: any) => Math.abs(x.profit || 0)), 1);
                const h = Math.max(8, (Math.abs(s.profit || 0) / max) * 80);
                return <div key={i} style={{ height: `${h}px` }} className="w-5 rounded-md bg-emerald-900/70" />;
              })}
            </div>
          </div>
        </div>

        {/* Big KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <BigStat
            label="Receita líquida" value={fmtBRL(totals.revenue)} icon={DollarSign} highlight
            delta={pctDelta(dayToday.revenue || 0, dayYest.revenue || 0)}
          />
          <BigStat label="Custo dos produtos" value={fmtBRL(totals.cogs)} icon={Receipt} tone="amber" />
          <BigStat
            label="Marketing" value={fmtBRL(totals.ads)} icon={Megaphone} tone="rose"
            sub={totals.roas != null ? `ROAS ${totals.roas}x · CPA ${totals.cpa != null ? fmtBRL(totals.cpa) : "—"}` : undefined}
          />
          <BigStat label="Pedidos & Ticket médio" value={`${totals.orders}`} icon={ShoppingBag}
            sub={`Ticket médio ${fmtBRL(totals.aov)}`} />
        </div>

        {/* Resumo financeiro */}
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Resumo financeiro</h3>
              <span className="text-[11px] text-muted-foreground">{from} → {to}</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_180px] gap-4 items-center">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="bucket" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
                    contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12, color: "hsl(var(--popover-foreground))" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar stackId="fin" name="Lucro" dataKey="profit" fill="#22c55e" radius={[6, 6, 0, 0]} />
                  <Bar stackId="fin" name="Custo produtos" dataKey="cogs" fill="#f59e0b" />
                  <Bar stackId="fin" name="Ads" dataKey="ads" fill="#f43f5e" />
                </BarChart>
              </ResponsiveContainer>
              <div className="space-y-4 lg:border-l lg:border-border lg:pl-4">
                <div>
                  <div className="text-xl font-bold font-mono text-emerald-400">{fmtBRL(totals.revenue)}</div>
                  <div className="text-[11px] text-muted-foreground">Receita bruta do período</div>
                </div>
                <div>
                  <div className="text-xl font-bold font-mono">{fmtBRL(totals.cogs + totals.ads)}</div>
                  <div className="text-[11px] text-muted-foreground">Custos totais (produtos + ads)</div>
                </div>
                <div>
                  <div className="text-xl font-bold font-mono">{totals.margin}%</div>
                  <div className="text-[11px] text-muted-foreground">Margem líquida</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ranking */}
        <div className="grid grid-cols-1 gap-3">


          <Card className="bg-card border-border">
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold mb-3">Ranking de produtos</h3>
              <div className="space-y-2.5">
                {topProducts.slice(0, 5).map((p: any, i: number) => (
                  <div key={p.product_id || p.title || i} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-primary w-7 shrink-0">#{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs truncate">{p.title || p.product_title || p.name}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">
                        {fmtBRL(p.revenue || 0)} ({p.qty || p.units || p.quantity || 0})
                      </div>
                    </div>
                    {costEditor(p)}
                  </div>
                ))}
                {topProducts.length === 0 && (
                  <div className="text-xs text-muted-foreground">Nenhuma venda no período</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs: costs / ads / top products / orders */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-[#0d0d0d] border border-zinc-800/60">
            <TabsTrigger value="ads" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Gasto em Ads</TabsTrigger>
            <TabsTrigger value="costs" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Custos de Produtos</TabsTrigger>
            <TabsTrigger value="top" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Top produtos</TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Pedidos por loja</TabsTrigger>
            <TabsTrigger value="connections" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Conexões de Ads</TabsTrigger>
          </TabsList>

          <TabsContent value="connections">
            <AdAccountsPanel pwd={pwd} onSynced={refresh} />
          </TabsContent>

          <TabsContent value="ads" className="space-y-3">
            <Card className="bg-[#0d0d0d] border-zinc-800/60">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-7 gap-2 items-end">
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Data inicial</Label>
                    <Input type="date" value={adForm.start_date}
                      onChange={(e) => setAdForm({ ...adForm, start_date: e.target.value, end_date: adForm.end_date < e.target.value ? e.target.value : adForm.end_date })}
                      className="bg-black border-zinc-800 text-white h-9 text-xs" />
                  </div>
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Data final</Label>
                    <Input type="date" value={adForm.end_date}
                      onChange={(e) => setAdForm({ ...adForm, end_date: e.target.value })}
                      className="bg-black border-zinc-800 text-white h-9 text-xs" />
                  </div>
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Loja</Label>
                    <Select value={adForm.store_id} onValueChange={(v) => setAdForm({ ...adForm, store_id: v })}>
                      <SelectTrigger className="bg-black border-zinc-800 text-white h-9 text-xs"><SelectValue placeholder="Loja" /></SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                        <SelectItem value="all">🌐 Geral (todas as lojas)</SelectItem>
                        {stores.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Plataforma</Label>
                    <Select value={adForm.platform} onValueChange={(v) => setAdForm({ ...adForm, platform: v })}>
                      <SelectTrigger className="bg-black border-zinc-800 text-white h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                        <SelectItem value="facebook">Facebook</SelectItem>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                        <SelectItem value="google">Google</SelectItem>
                        <SelectItem value="pinterest">Pinterest</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Valor total</Label>
                    <Input type="number" step="0.01" value={adForm.amount}
                      onChange={(e) => setAdForm({ ...adForm, amount: e.target.value })}
                      placeholder="0.00" className="bg-black border-zinc-800 text-white h-9 text-xs" />
                  </div>
                  <Button onClick={saveAd} className="bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-semibold h-9 md:col-span-2 shadow-lg shadow-emerald-500/20">
                    <Plus className="w-4 h-4 mr-1" /> Salvar gasto
                  </Button>
                </div>
                <p className="text-[11px] text-zinc-500 mt-3">
                  💡 O valor é distribuído igualmente entre os dias do período. Ex: R$700 de 01/01 a 07/01 = R$100/dia.
                </p>
              </CardContent>
            </Card>
            <DataTable rows={adSpend} empty="Nenhum gasto registrado no período"
              cols={[
                { h: "Período", cell: (a) => {
                  const start = a.date, end = a.end_date || a.date;
                  if (start === end) return <span className="font-mono text-xs">{start}</span>;
                  const days = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86_400_000) + 1;
                  return <span className="font-mono text-xs">{start} → {end} <span className="text-zinc-500">({days}d)</span></span>;
                } },
                { h: "Loja", cell: (a) => a.store_id === "all" ? <span className="text-emerald-400">🌐 Geral</span> : (stores.find((s) => s.id === a.store_id)?.label || a.store_id) },
                { h: "Plataforma", cell: (a) => <span className="capitalize">{a.platform}</span> },
                { h: "Total", align: "right", cell: (a) => <span className="text-rose-300 font-mono">{fmtBRL(Number(a.amount))}</span> },
                { h: "Por dia", align: "right", cell: (a) => {
                  const days = Math.round((new Date(a.end_date || a.date).getTime() - new Date(a.date).getTime()) / 86_400_000) + 1;
                  return <span className="text-zinc-400 font-mono text-xs">{fmtBRL(Number(a.amount) / Math.max(1, days))}</span>;
                } },
                { h: "", align: "right", cell: (a) => <button onClick={() => delAd(a.id)} className="text-zinc-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button> },
              ]} />
          </TabsContent>

          <TabsContent value="costs" className="space-y-3">
            <Card className="bg-[#0d0d0d] border-zinc-800/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                  <p className="text-[11px] text-zinc-500">Cadastro manual ou sincronize automaticamente todos os produtos que já tiveram pedidos.</p>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" onClick={syncCostsFromWhop} disabled={loading}
                      className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 h-8 text-xs">
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Puxar produtos da Whop
                    </Button>
                    <Button size="sm" variant="outline" onClick={syncCostsFromOrders} disabled={loading}
                      className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 h-8 text-xs">
                      <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Produtos dos pedidos Shopify
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 items-end">
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Product ID Shopify</Label>
                    <Input value={costForm.product_id} onChange={(e) => setCostForm({ ...costForm, product_id: e.target.value })}
                      placeholder="7891234567890" className="bg-black border-zinc-800 text-white h-9 text-xs font-mono" />
                  </div>
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Nome do produto</Label>
                    <Input value={costForm.product_title} onChange={(e) => setCostForm({ ...costForm, product_title: e.target.value })}
                      className="bg-black border-zinc-800 text-white h-9 text-xs" />
                  </div>
                  <div>
                    <Label className="text-[10px] uppercase text-zinc-500 tracking-wider">Custo unitário</Label>
                    <Input type="number" step="0.01" value={costForm.cost}
                      onChange={(e) => setCostForm({ ...costForm, cost: e.target.value })}
                      placeholder="0.00" className="bg-black border-zinc-800 text-white h-9 text-xs" />
                  </div>
                  <Button onClick={saveCost} className="bg-gradient-to-br from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-semibold h-9 shadow-lg shadow-emerald-500/20">
                    <Plus className="w-4 h-4 mr-1" /> Salvar
                  </Button>
                </div>
                <p className="text-[11px] text-zinc-500 mt-3">
                  💡 Cadastre por <b>produto</b> (não por variação). O custo se aplica a todas as SKUs desse produto, todos os dias. Use também a aba <b>Top produtos</b> pra editar direto na tabela.
                </p>
              </CardContent>
            </Card>
            <DataTable rows={costs} empty="Nenhum custo cadastrado"
              cols={[
                { h: "Produto", cell: (c) => <span className="text-white">{c.product_title || c.name || "—"}</span> },
                { h: "Product ID / SKU", cell: (c) => <span className="font-mono text-xs text-zinc-500">{c.product_id || c.sku}</span> },
                { h: "Custo", align: "right", cell: (c) => <span className="font-mono text-amber-300">{fmtBRL(Number(c.cost))}</span> },
                { h: "", align: "right", cell: (c) => <button onClick={() => delCost(c)} className="text-zinc-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button> },
              ]} />
          </TabsContent>

          <TabsContent value="top">
            <DataTable<any> rows={topProducts} empty="Sem dados no período"
              cols={[
                { h: "Produto", cell: (p) => (
                  <div className="flex flex-col">
                    <span className="text-white">{p.title}</span>
                    <span className="font-mono text-[10px] text-zinc-600">{p.product_id ? `pid ${p.product_id}` : `sku ${p.sku || "—"}`}</span>
                  </div>
                ) },
                { h: "Qtd", align: "right", cell: (p) => <span className="font-mono">{p.qty}</span> },
                { h: "Faturamento", align: "right", cell: (p) => <span className="text-emerald-400 font-mono">{fmtBRL(p.revenue)}</span> },
                { h: "Custo unit.", align: "right", cell: costEditor },
                { h: "Custo total", align: "right", cell: (p) => <span className="text-amber-400 font-mono">{fmtBRL(p.cost)}</span> },
                { h: "Lucro", align: "right", cell: (p) => <span className={`font-mono ${p.profit >= 0 ? "text-emerald-400" : "text-rose-500"}`}>{fmtBRL(p.profit)}</span> },
              ]} />
          </TabsContent>

          <TabsContent value="orders" className="space-y-3">
            <Card className="bg-[#0d0d0d] border-zinc-800/60">
              <CardContent className="p-4 flex flex-wrap items-center gap-3">
                <ListOrdered className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-zinc-300">
                  Pedidos entre <b className="text-white font-mono">{from}</b> e <b className="text-white font-mono">{to}</b>
                </span>
                <span className="text-[11px] text-zinc-500">Cancelados excluídos · Fuso de cada loja Shopify</span>
                <div className="ml-auto flex items-center gap-2">
                  <Select value={ordersStoreFilter} onValueChange={setOrdersStoreFilter}>
                    <SelectTrigger className="bg-black border-zinc-800 text-white h-9 w-44 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                      <SelectItem value="all">Todas as lojas</SelectItem>
                      {stores.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button onClick={loadOrders} disabled={ordersLoading} className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold h-9">
                    <RefreshCw className={`w-4 h-4 mr-1 ${ordersLoading ? "animate-spin" : ""}`} /> Recarregar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Contagem por loja — auditoria de atribuição */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {ordersStats.map((s: any) => (
                <div key={s.store_id} className="rounded-xl border border-zinc-800/70 bg-black/40 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{s.label}</div>
                      <div className="text-[10px] text-zinc-600 uppercase tracking-wider font-mono">{s.store_id}</div>
                      <div className="text-[10px] text-emerald-500/70 font-mono truncate max-w-[220px]" title={s.domain}>{s.domain}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Pedidos</div>
                      <div className="text-3xl font-bold text-emerald-400 font-mono">{s.orders}</div>
                      <div className="text-[10px] text-zinc-400 font-mono">{fmtBRL(s.revenue)}</div>
                    </div>
                  </div>
                </div>
              ))}
              {ordersStats.length === 0 && !ordersLoading && (
                <div className="text-sm text-zinc-500 col-span-full">Clique em "Recarregar" para carregar os pedidos.</div>
              )}
            </div>

            <DataTable<any>
              rows={ordersList.filter((o) => ordersStoreFilter === "all" || o.store_id === ordersStoreFilter)}
              empty={ordersLoading ? "Carregando…" : "Nenhum pedido no período"}
              cols={[
                { h: "Loja", cell: (o) => (
                  <div className="flex flex-col">
                    <span className="text-emerald-300 font-semibold">{o.store_label}</span>
                    <span className="text-[10px] text-zinc-600 font-mono">{o.store_domain}</span>
                  </div>
                ) },
                { h: "#Pedido", cell: (o) => <span className="font-mono text-white">{o.name}</span> },
                { h: "Data BR", cell: (o) => (
                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-white">{o.br_date}</span>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {new Date(o.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
                    </span>
                  </div>
                ) },
                { h: "Itens", cell: (o) => (
                  <span className="text-xs text-zinc-300 line-clamp-1">
                    {(o.items || []).map((i: any) => `${i.qty}× ${i.title}`).join(" · ")}
                  </span>
                ) },
                { h: "Status", cell: (o) => <span className="text-xs capitalize text-zinc-400">{o.financial_status || "—"}</span> },
                { h: "Total", align: "right", cell: (o) => (
                  <span className="font-mono text-emerald-400">
                    {o.currency} {Number(o.total_price).toFixed(2)}
                  </span>
                ) },
              ]}
            />
          </TabsContent>
        </Tabs>


        {/* POR LOJA — moved to bottom */}
        <Card className="bg-[#0d0d0d] border-zinc-800/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-emerald-400 text-base flex items-center gap-2">
              <StoreIcon className="w-4 h-4" /> Por loja
              <span className="text-xs text-zinc-500 font-normal ml-2">
                (dados do período selecionado)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {storesSum.map((s: any) => (
                <div key={s.store_id} className="rounded-xl border border-zinc-800/70 bg-black/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{s.label}</div>
                      <div className="text-[10px] text-zinc-600 uppercase tracking-wider">{s.store_id}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Faturamento período</div>
                      <div className="text-lg font-bold text-emerald-400 font-mono">{fmtBRL(s.revenue)}</div>
                    </div>
                  </div>


                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-zinc-800/60 text-xs">
                    <Metric label="Pedidos" value={String(s.orders)} color="text-white" />
                    <Metric label="COGS" value={fmtBRL(s.cogs)} color="text-amber-400" />
                    <Metric label="Ads" value={fmtBRL(s.ads || 0)} color="text-rose-400" />
                    <Metric label="Lucro" value={fmtBRL(s.profit || 0)}
                      color={(s.profit || 0) >= 0 ? "text-emerald-400" : "text-rose-500"} />
                    <Metric label="ROAS" value={s.roas != null ? `${s.roas}x` : "—"} color="text-emerald-300" />
                    <Metric label="CPA" value={s.cpa != null ? fmtBRL(s.cpa) : "—"} color="text-emerald-300" />
                  </div>
                </div>
              ))}
              {storesSum.length === 0 && <div className="text-sm text-zinc-500">Nenhuma loja configurada</div>}
            </div>
          </CardContent>
        </Card>

        {summary?.errors?.length > 0 && (
          <Card className="bg-rose-950/40 border-rose-800/50">
            <CardContent className="p-4 text-sm text-rose-300">
              {summary.errors.map((e: any, i: number) => <div key={i}><b>{e.store}:</b> {e.error}</div>)}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// ============ Sub-components ============

function DayHero({ title, data, compareTo, highlight, muted }: {
  title: string; data: any; compareTo?: any; highlight?: boolean; muted?: boolean;
}) {
  const delta = compareTo ? pctDelta(data?.revenue || 0, compareTo?.revenue || 0) : null;
  const deltaOrders = compareTo ? pctDelta(data?.orders || 0, compareTo?.orders || 0) : null;
  return (
    <div className={`rounded-2xl p-4 sm:p-5 border ${
      highlight
        ? "bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/40"
        : "bg-[#0d0d0d] border-zinc-800/60"
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${highlight ? "bg-emerald-400 animate-pulse" : "bg-zinc-600"}`} />
          <span className={`text-xs font-semibold uppercase tracking-wider ${muted ? "text-zinc-500" : "text-emerald-300"}`}>{title}</span>
        </div>
        {delta != null && <DeltaPill value={delta} />}
      </div>
      <div className={`font-bold font-mono break-all ${highlight ? "text-3xl sm:text-4xl text-emerald-300" : "text-2xl sm:text-3xl text-zinc-300"}`}>
        {fmtBRL(data?.revenue || 0)}
      </div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-xs">
        <Stat label="Pedidos" value={String(data?.orders || 0)} sub={deltaOrders != null ? <DeltaTiny v={deltaOrders} /> : null} />
        <Stat label="Custo" value={fmtBRL(data?.cogs || 0)} tone="amber" />
        <Stat label="Ads" value={fmtBRL(data?.ads || 0)} tone="rose" />
        <Stat label="Lucro" value={fmtBRL(data?.profit || 0)} tone={(data?.profit || 0) >= 0 ? "emerald" : "rose"} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500">
        <span>Margem: <b className={(data?.margin || 0) >= 0 ? "text-emerald-400" : "text-rose-400"}>{data?.margin || 0}%</b></span>
        <span>ROAS: <b className="text-emerald-400">{data?.roas != null ? `${data.roas}x` : "—"}</b></span>
      </div>
    </div>
  );
}

function DeltaPill({ value }: { value: number }) {
  const positive = value >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${
      positive ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
    }`}>
      <Icon className="w-3 h-3" /> {positive ? "+" : ""}{value}% vs ontem
    </div>
  );
}
function DeltaTiny({ v }: { v: number }) {
  const positive = v >= 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] ${positive ? "text-emerald-400" : "text-rose-400"}`}>
      <Icon className="w-3 h-3" /> {positive ? "+" : ""}{v}%
    </span>
  );
}
function Stat({ label, value, sub, tone = "emerald" }: { label: string; value: string; sub?: React.ReactNode; tone?: string }) {
  const map: Record<string, string> = { emerald: "text-emerald-300", amber: "text-amber-300", rose: "text-rose-300" };
  return (
    <div>
      <div className="text-[10px] uppercase text-zinc-500 tracking-wider">{label}</div>
      <div className={`font-mono text-sm ${map[tone] || "text-white"}`}>{value}</div>
      {sub && <div>{sub}</div>}
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, accent }: { label: string; value: string; icon: any; accent: "emerald" | "amber" | "rose" }) {
  const tones: Record<string, { text: string; bg: string; border: string }> = {
    emerald: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-zinc-800/60" },
    amber: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-zinc-800/60" },
    rose: { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-zinc-800/60" },
  };
  const t = tones[accent];
  return (
    <div className={`rounded-xl p-4 bg-[#0d0d0d] border ${t.border} hover:border-emerald-500/40 transition`}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-[10px] uppercase text-zinc-500 tracking-wider">{label}</span>
        <div className={`w-7 h-7 rounded-lg ${t.bg} flex items-center justify-center`}>
          <Icon className={`w-3.5 h-3.5 ${t.text}`} />
        </div>
      </div>
      <div className={`text-lg md:text-xl font-bold font-mono ${t.text}`}>{value}</div>
    </div>
  );
}

function MiniDay({ label, d, orders, muted }: { label: string; d: any; orders: number; muted?: boolean }) {
  return (
    <div className={`rounded-lg p-2 ${muted ? "bg-zinc-900/40" : "bg-emerald-500/5 border border-emerald-500/20"}`}>
      <div className="text-[10px] uppercase text-zinc-500 tracking-wider">{label}</div>
      <div className={`font-mono text-sm ${muted ? "text-zinc-300" : "text-emerald-300"}`}>{fmtBRL(d?.revenue || 0)}</div>
      <div className="text-[10px] text-zinc-500">{orders} pedidos · lucro {fmtBRL(d?.profit || 0)}</div>
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase text-zinc-500 tracking-wider">{label}</div>
      <div className={`font-mono text-sm ${color}`}>{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="bg-[#0d0d0d] border-zinc-800/60">
      <CardHeader className="pb-2"><CardTitle className="text-emerald-400 text-sm font-semibold uppercase tracking-wider">{title}</CardTitle></CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  );
}

function DataTable<T>({ rows, cols, empty }: {
  rows: T[]; empty: string;
  cols: { h: string; align?: "left" | "right"; cell: (r: T) => React.ReactNode }[];
}) {
  return (
    <Card className="bg-[#0d0d0d] border-zinc-800/60">
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead className="text-zinc-500 text-[10px] uppercase tracking-wider border-b border-zinc-800/60">
            <tr>{cols.map((c, i) => <th key={i} className={`p-3 ${c.align === "right" ? "text-right" : "text-left"}`}>{c.h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-zinc-900/60 hover:bg-black/40">
                {cols.map((c, j) => <td key={j} className={`p-3 ${c.align === "right" ? "text-right" : ""}`}>{c.cell(r)}</td>)}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={cols.length} className="p-8 text-center text-zinc-600">{empty}</td></tr>
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

function BigStat({ label, value, icon: Icon, tone = "emerald", highlight, delta, sub }: {
  label: string; value: string; icon: any; tone?: "emerald" | "amber" | "rose";
  highlight?: boolean; delta?: number | null; sub?: string;
}) {
  const ring: Record<string, string> = {
    emerald: "text-emerald-400 border-emerald-500/40",
    amber: "text-amber-400 border-amber-500/40",
    rose: "text-rose-400 border-rose-500/40",
  };
  return (
    <div className={`rounded-2xl p-5 border ${highlight ? "border-emerald-500/50 bg-emerald-500/5" : "border-border bg-card"}`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 shrink-0 rounded-full border-2 flex items-center justify-center ${ring[tone]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-sm text-muted-foreground truncate">{label}</div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl md:text-3xl font-bold font-mono">{value}</span>
            {delta != null && <DeltaTiny v={delta} />}
          </div>
          {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
        </div>
      </div>
    </div>
  );
}
