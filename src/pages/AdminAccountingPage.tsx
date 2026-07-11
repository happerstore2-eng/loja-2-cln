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
  Loader2, RefreshCw, TrendingUp, DollarSign, ShoppingBag, Target,
  Percent, Trash2, Plus, Store as StoreIcon,
} from "lucide-react";

const PWD_KEY = "orders-admin-pwd"; // reuses same session pwd as /admin-orders

type Granularity = "day" | "week" | "month";

async function call(pwd: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("accounting-admin", {
    body,
    headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

function fmtBRL(n: number, currency = "USD") {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency, maximumFractionDigits: 2 }).format(n || 0);
}

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

const PRESETS = [
  { key: "today", label: "Hoje", days: 0 },
  { key: "7d", label: "7 dias", days: 6 },
  { key: "30d", label: "30 dias", days: 29 },
  { key: "90d", label: "90 dias", days: 89 },
];

export default function AdminAccountingPage() {
  const [pwd, setPwd] = useState<string>(() => sessionStorage.getItem(PWD_KEY) || "");
  const [pwdInput, setPwdInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(false);

  const [preset, setPreset] = useState("30d");
  const [granularity, setGranularity] = useState<Granularity>("day");
  const today = useMemo(() => ymd(new Date()), []);
  const [from, setFrom] = useState<string>(() => {
    const d = new Date(); d.setDate(d.getDate() - 29); return ymd(d);
  });
  const [to, setTo] = useState<string>(today);

  const [summary, setSummary] = useState<any>(null);
  const [stores, setStores] = useState<{ id: string; label: string }[]>([]);
  const [costs, setCosts] = useState<any[]>([]);
  const [adSpend, setAdSpend] = useState<any[]>([]);

  // form states
  const [costForm, setCostForm] = useState({ sku: "", name: "", cost: "" });
  const [adForm, setAdForm] = useState({ date: today, store_id: "", platform: "facebook", amount: "" });

  const login = useCallback(async (p: string) => {
    setLoading(true);
    try {
      await call(p, { action: "verify" });
      sessionStorage.setItem(PWD_KEY, p);
      setPwd(p); setAuthed(true);
    } catch {
      toast.error("Senha incorreta"); sessionStorage.removeItem(PWD_KEY);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (pwd) login(pwd); }, [pwd, login]);

  const applyPreset = useCallback((k: string) => {
    setPreset(k);
    const p = PRESETS.find((x) => x.key === k);
    if (!p) return;
    const t = new Date();
    const f = new Date(); f.setDate(t.getDate() - p.days);
    setFrom(ymd(f)); setTo(ymd(t));
    setGranularity(p.days <= 6 ? "day" : p.days <= 60 ? "day" : "week");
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
      setSummary(s);
      setStores(st.stores || []);
      setCosts(c.costs || []);
      setAdSpend(a.ad_spend || []);
      if (!adForm.store_id && st.stores?.[0]) {
        setAdForm((f) => ({ ...f, store_id: st.stores[0].id }));
      }
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [pwd, from, to, granularity, adForm.store_id]);

  useEffect(() => { if (authed) refresh(); }, [authed, from, to, granularity, refresh]);

  const saveCost = async () => {
    if (!costForm.sku) return toast.error("SKU obrigatório");
    try {
      await call(pwd, { action: "upsert_cost", sku: costForm.sku, name: costForm.name, cost: Number(costForm.cost) });
      toast.success("Custo salvo"); setCostForm({ sku: "", name: "", cost: "" }); refresh();
    } catch (e: any) { toast.error(e.message); }
  };
  const delCost = async (sku: string) => {
    if (!confirm(`Remover custo do SKU ${sku}?`)) return;
    try { await call(pwd, { action: "delete_cost", sku }); refresh(); }
    catch (e: any) { toast.error(e.message); }
  };
  const saveAd = async () => {
    if (!adForm.date || !adForm.store_id || !adForm.platform) return toast.error("Preencha todos os campos");
    try {
      await call(pwd, {
        action: "upsert_ad_spend",
        date: adForm.date, store_id: adForm.store_id,
        platform: adForm.platform, amount: Number(adForm.amount),
      });
      toast.success("Gasto salvo"); setAdForm({ ...adForm, amount: "" }); refresh();
    } catch (e: any) { toast.error(e.message); }
  };
  const delAd = async (id: string) => {
    try { await call(pwd, { action: "delete_ad_spend", id }); refresh(); }
    catch (e: any) { toast.error(e.message); }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-6">
        <Card className="w-full max-w-sm bg-zinc-900 border-emerald-900/40">
          <CardHeader><CardTitle className="text-emerald-400">Contabilidade</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-zinc-300">Senha</Label>
              <Input type="password" value={pwdInput}
                className="bg-zinc-950 border-zinc-800 text-white"
                onChange={(e) => setPwdInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login(pwdInput)} autoFocus />
            </div>
            <Button className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-semibold"
              onClick={() => login(pwdInput)} disabled={loading || !pwdInput}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totals = summary?.totals || { revenue: 0, orders: 0, cogs: 0, ads: 0, profit: 0, margin: 0, roas: null, cpa: null, aov: 0 };
  const series = summary?.series || [];
  const storesSum = summary?.stores || [];
  const topProducts = summary?.top_products || [];

  const kpis = [
    { label: "Faturamento", value: fmtBRL(totals.revenue), icon: DollarSign, color: "text-emerald-400" },
    { label: "Pedidos", value: totals.orders.toString(), icon: ShoppingBag, color: "text-emerald-300" },
    { label: "Custo produtos", value: fmtBRL(totals.cogs), icon: TrendingUp, color: "text-amber-400" },
    { label: "Gasto ads", value: fmtBRL(totals.ads), icon: Target, color: "text-rose-400" },
    { label: "Lucro", value: fmtBRL(totals.profit), icon: DollarSign, color: totals.profit >= 0 ? "text-emerald-400" : "text-rose-500", big: true },
    { label: "Margem", value: `${totals.margin}%`, icon: Percent, color: "text-emerald-300" },
    { label: "ROAS", value: totals.roas != null ? `${totals.roas}x` : "—", icon: Target, color: "text-emerald-400" },
    { label: "CPA", value: totals.cpa != null ? fmtBRL(totals.cpa) : "—", icon: Target, color: "text-emerald-300" },
    { label: "Ticket médio", value: fmtBRL(totals.aov), icon: DollarSign, color: "text-emerald-300" },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">
              Contabilidade
            </h1>
            <p className="text-sm text-zinc-400">Faturamento, custos e lucro em tempo real</p>
          </div>
          <Button onClick={refresh} disabled={loading}
            className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold">
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Atualizar
          </Button>
        </div>

        {/* Period selector */}
        <Card className="bg-zinc-900 border-emerald-900/30">
          <CardContent className="p-4 flex flex-wrap gap-3 items-end">
            <div className="flex gap-2 flex-wrap">
              {PRESETS.map((p) => (
                <button key={p.key} onClick={() => applyPreset(p.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    preset === p.key
                      ? "bg-emerald-500 text-black border-emerald-500"
                      : "bg-transparent text-zinc-300 border-zinc-700 hover:border-emerald-500"
                  }`}>{p.label}</button>
              ))}
            </div>
            <div className="flex gap-2 items-end">
              <div>
                <Label className="text-xs text-zinc-400">De</Label>
                <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPreset("custom"); }}
                  className="bg-zinc-950 border-zinc-800 text-white h-9 w-40" />
              </div>
              <div>
                <Label className="text-xs text-zinc-400">Até</Label>
                <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPreset("custom"); }}
                  className="bg-zinc-950 border-zinc-800 text-white h-9 w-40" />
              </div>
              <div>
                <Label className="text-xs text-zinc-400">Agrupar</Label>
                <Select value={granularity} onValueChange={(v) => setGranularity(v as Granularity)}>
                  <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white h-9 w-32"><SelectValue /></SelectTrigger>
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

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <Card key={k.label} className={`bg-zinc-900 border-emerald-900/30 ${k.big ? "col-span-2 md:col-span-2" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                    <Icon className={`w-3.5 h-3.5 ${k.color}`} /> {k.label}
                  </div>
                  <div className={`font-bold ${k.big ? "text-3xl" : "text-xl"} ${k.color}`}>{k.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Store breakdown */}
        <Card className="bg-zinc-900 border-emerald-900/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-emerald-400 text-lg flex items-center gap-2">
              <StoreIcon className="w-4 h-4" /> Por loja
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {storesSum.map((s: any) => (
                <div key={s.store_id} className="rounded-xl border border-emerald-900/30 bg-black/40 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-semibold text-emerald-300">{s.label}</div>
                    <div className="text-xs text-zinc-500">{s.store_id}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <Metric label="Faturamento" value={fmtBRL(s.revenue)} color="text-emerald-400" />
                    <Metric label="Pedidos" value={String(s.orders)} color="text-emerald-300" />
                    <Metric label="Hoje" value={`${s.today_orders} · ${fmtBRL(s.today_revenue)}`} color="text-emerald-400" small />
                    <Metric label="COGS" value={fmtBRL(s.cogs)} color="text-amber-400" small />
                    <Metric label="Ads" value={fmtBRL(s.ads || 0)} color="text-rose-400" small />
                    <Metric label="Lucro" value={fmtBRL(s.profit || 0)}
                      color={(s.profit || 0) >= 0 ? "text-emerald-400" : "text-rose-500"} small />
                    <Metric label="ROAS" value={s.roas != null ? `${s.roas}x` : "—"} color="text-emerald-300" small />
                    <Metric label="CPA" value={s.cpa != null ? fmtBRL(s.cpa) : "—"} color="text-emerald-300" small />
                  </div>
                </div>
              ))}
              {storesSum.length === 0 && <div className="text-sm text-zinc-500">Nenhuma loja configurada</div>}
            </div>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartCard title="Faturamento vs Custos">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gAds" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="bucket" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ background: "#09090b", border: "1px solid #065f46", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area name="Faturamento" type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#gRev)" />
                <Area name="Custo produtos" type="monotone" dataKey="cogs" stroke="#f59e0b" strokeWidth={2} fill="url(#gCost)" />
                <Area name="Ads" type="monotone" dataKey="ads" stroke="#f43f5e" strokeWidth={2} fill="url(#gAds)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Lucro & Pedidos">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="bucket" stroke="#71717a" fontSize={11} />
                <YAxis yAxisId="left" stroke="#10b981" fontSize={11} />
                <YAxis yAxisId="right" orientation="right" stroke="#6ee7b7" fontSize={11} />
                <Tooltip contentStyle={{ background: "#09090b", border: "1px solid #065f46", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar yAxisId="left" name="Lucro" dataKey="profit" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar yAxisId="right" name="Pedidos" dataKey="orders" fill="#6ee7b7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Tabs: costs & ads & products */}
        <Tabs defaultValue="ads">
          <TabsList className="bg-zinc-900 border border-emerald-900/30">
            <TabsTrigger value="ads" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Gasto em Ads</TabsTrigger>
            <TabsTrigger value="costs" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Custos de Produtos</TabsTrigger>
            <TabsTrigger value="top" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black">Top produtos</TabsTrigger>
          </TabsList>

          {/* Ads */}
          <TabsContent value="ads" className="space-y-3">
            <Card className="bg-zinc-900 border-emerald-900/30">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2 items-end">
                  <div>
                    <Label className="text-xs text-zinc-400">Data</Label>
                    <Input type="date" value={adForm.date}
                      onChange={(e) => setAdForm({ ...adForm, date: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 text-white h-9" />
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Loja</Label>
                    <Select value={adForm.store_id} onValueChange={(v) => setAdForm({ ...adForm, store_id: v })}>
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white h-9"><SelectValue placeholder="Loja" /></SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                        {stores.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Plataforma</Label>
                    <Select value={adForm.platform} onValueChange={(v) => setAdForm({ ...adForm, platform: v })}>
                      <SelectTrigger className="bg-zinc-950 border-zinc-800 text-white h-9"><SelectValue /></SelectTrigger>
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
                    <Label className="text-xs text-zinc-400">Valor</Label>
                    <Input type="number" step="0.01" value={adForm.amount}
                      onChange={(e) => setAdForm({ ...adForm, amount: e.target.value })}
                      placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white h-9" />
                  </div>
                  <Button onClick={saveAd} className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold h-9 md:col-span-2">
                    <Plus className="w-4 h-4 mr-1" /> Salvar
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-emerald-900/30">
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead className="text-zinc-400 text-xs uppercase border-b border-zinc-800">
                    <tr><th className="p-3 text-left">Data</th><th className="p-3 text-left">Loja</th><th className="p-3 text-left">Plataforma</th><th className="p-3 text-right">Valor</th><th className="p-3"></th></tr>
                  </thead>
                  <tbody>
                    {adSpend.map((a) => (
                      <tr key={a.id} className="border-b border-zinc-800/50 hover:bg-black/30">
                        <td className="p-3">{a.date}</td>
                        <td className="p-3">{stores.find((s) => s.id === a.store_id)?.label || a.store_id}</td>
                        <td className="p-3 capitalize">{a.platform}</td>
                        <td className="p-3 text-right text-rose-300 font-mono">{fmtBRL(Number(a.amount))}</td>
                        <td className="p-3 text-right">
                          <button onClick={() => delAd(a.id)} className="text-zinc-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                    {adSpend.length === 0 && (
                      <tr><td colSpan={5} className="p-6 text-center text-zinc-500">Nenhum gasto registrado no período</td></tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Costs */}
          <TabsContent value="costs" className="space-y-3">
            <Card className="bg-zinc-900 border-emerald-900/30">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 items-end">
                  <div>
                    <Label className="text-xs text-zinc-400">SKU</Label>
                    <Input value={costForm.sku} onChange={(e) => setCostForm({ ...costForm, sku: e.target.value })}
                      placeholder="ex: NIKE-MIND-001-42" className="bg-zinc-950 border-zinc-800 text-white h-9" />
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Nome (opcional)</Label>
                    <Input value={costForm.name} onChange={(e) => setCostForm({ ...costForm, name: e.target.value })}
                      className="bg-zinc-950 border-zinc-800 text-white h-9" />
                  </div>
                  <div>
                    <Label className="text-xs text-zinc-400">Custo unitário</Label>
                    <Input type="number" step="0.01" value={costForm.cost}
                      onChange={(e) => setCostForm({ ...costForm, cost: e.target.value })}
                      placeholder="0.00" className="bg-zinc-950 border-zinc-800 text-white h-9" />
                  </div>
                  <Button onClick={saveCost} className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold h-9">
                    <Plus className="w-4 h-4 mr-1" /> Salvar
                  </Button>
                </div>
                <p className="text-xs text-zinc-500 mt-3">
                  O custo é aplicado pelo SKU de cada line item do pedido na Shopify. Pedidos sem SKU cadastrado entram como custo 0.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-emerald-900/30">
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead className="text-zinc-400 text-xs uppercase border-b border-zinc-800">
                    <tr><th className="p-3 text-left">SKU</th><th className="p-3 text-left">Nome</th><th className="p-3 text-right">Custo</th><th className="p-3"></th></tr>
                  </thead>
                  <tbody>
                    {costs.map((c) => (
                      <tr key={c.sku} className="border-b border-zinc-800/50 hover:bg-black/30">
                        <td className="p-3 font-mono text-emerald-300">{c.sku}</td>
                        <td className="p-3">{c.name || "—"}</td>
                        <td className="p-3 text-right font-mono text-amber-300">{fmtBRL(Number(c.cost))}</td>
                        <td className="p-3 text-right">
                          <button onClick={() => delCost(c.sku)} className="text-zinc-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                    {costs.length === 0 && (
                      <tr><td colSpan={4} className="p-6 text-center text-zinc-500">Nenhum custo cadastrado</td></tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Top products */}
          <TabsContent value="top">
            <Card className="bg-zinc-900 border-emerald-900/30">
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead className="text-zinc-400 text-xs uppercase border-b border-zinc-800">
                    <tr>
                      <th className="p-3 text-left">Produto</th>
                      <th className="p-3 text-left">SKU</th>
                      <th className="p-3 text-right">Qtd</th>
                      <th className="p-3 text-right">Faturamento</th>
                      <th className="p-3 text-right">Custo</th>
                      <th className="p-3 text-right">Lucro</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((p: any) => (
                      <tr key={p.sku} className="border-b border-zinc-800/50 hover:bg-black/30">
                        <td className="p-3">{p.title}</td>
                        <td className="p-3 font-mono text-xs text-zinc-500">{p.sku}</td>
                        <td className="p-3 text-right">{p.qty}</td>
                        <td className="p-3 text-right text-emerald-400 font-mono">{fmtBRL(p.revenue)}</td>
                        <td className="p-3 text-right text-amber-400 font-mono">{fmtBRL(p.cost)}</td>
                        <td className={`p-3 text-right font-mono ${p.profit >= 0 ? "text-emerald-400" : "text-rose-500"}`}>{fmtBRL(p.profit)}</td>
                      </tr>
                    ))}
                    {topProducts.length === 0 && (
                      <tr><td colSpan={6} className="p-6 text-center text-zinc-500">Sem dados no período</td></tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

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

function Metric({ label, value, color, small }: { label: string; value: string; color: string; small?: boolean }) {
  return (
    <div>
      <div className="text-[10px] uppercase text-zinc-500 tracking-wide">{label}</div>
      <div className={`font-mono ${small ? "text-sm" : "text-base"} ${color}`}>{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="bg-zinc-900 border-emerald-900/30">
      <CardHeader className="pb-2"><CardTitle className="text-emerald-400 text-base">{title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
