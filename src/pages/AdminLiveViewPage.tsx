import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LiveGlobe, { type GlobeMarker } from "@/components/admin/LiveGlobe";
import {
  Activity, Users, Eye, ShoppingCart, CreditCard, DollarSign,
  RefreshCw, MapPin, TrendingUp, Wallet, BarChart3,
} from "lucide-react";

const PWD_KEY = "orders-admin-pwd";

async function call(pwd: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("accounting-admin", {
    body, headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n || 0);

type LiveData = {
  visitors_now: number;
  last_10min: {
    page_views: number; product_views: number; add_to_cart: number;
    checkouts: number; purchases: number; revenue: number;
  };
  locations: { city: string; country: string; lat: number; lng: number; visitors: number }[];
  feed: {
    event: string; path: string | null; product: string | null; value: number;
    currency: string; city: string | null; country: string | null; created_at: string;
  }[];
};

type Period = {
  key: string; revenue: number; orders: number; cogs: number;
  ads: number; profit: number; margin: number; roas: number | null;
};

type ProductStat = {
  product: string;
  path: string | null;
  views: number;
  visitors: number;
};

type ProductStatsPeriod = {
  key: "today" | "3d" | "7d" | "30d";
  products: ProductStat[];
};

const PRODUCT_PERIOD_LABEL: Record<ProductStatsPeriod["key"], string> = {
  today: "Hoje",
  "3d": "3 dias",
  "7d": "7 dias",
  "30d": "30 dias",
};

const PERIOD_LABEL: Record<string, string> = {
  today: "Hoje", yesterday: "Ontem", "3d": "Últimos 3 dias",
  "7d": "Últimos 7 dias", "15d": "Últimos 15 dias", "30d": "Últimos 30 dias",
};

const EVENT_LABEL: Record<string, { label: string; color: string }> = {
  page_view: { label: "Visita", color: "text-sky-400" },
  view_content: { label: "Viu produto", color: "text-indigo-400" },
  add_to_cart: { label: "Adicionou ao carrinho", color: "text-amber-400" },
  initiate_checkout: { label: "Iniciou checkout", color: "text-fuchsia-400" },
  purchase: { label: "Compra", color: "text-emerald-400" },
};

/** Counter that animates when the value changes. */
function AnimatedNumber({ value, money = false }: { value: number; money?: boolean }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current;
    const to = value;
    prev.current = value;
    if (from === to) return;
    const start = performance.now();
    const dur = 600;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(from + (to - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{money ? fmt(shown) : Math.round(shown).toLocaleString("pt-BR")}</>;
}

function Stat({
  icon: Icon, label, value, money, accent,
}: { icon: any; label: string; value: number; money?: boolean; accent?: string }) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide">
          <Icon className={`w-3.5 h-3.5 ${accent || ""}`} /> {label}
        </div>
        <p className="mt-2 text-2xl font-semibold tabular-nums">
          <AnimatedNumber value={value} money={money} />
        </p>
      </CardContent>
    </Card>
  );
}

export default function AdminLiveViewPage() {
  const [pwd] = useState<string>(() => sessionStorage.getItem(PWD_KEY) || "");
  const [live, setLive] = useState<LiveData | null>(null);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [productPeriods, setProductPeriods] = useState<ProductStatsPeriod[]>([]);
  const [productPeriod, setProductPeriod] = useState<ProductStatsPeriod["key"]>("today");
  const [loadingPeriods, setLoadingPeriods] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const loadLive = useCallback(async () => {
    try {
      const d = await call(pwd, { action: "live" });
      setLive(d);
      setErr(null);
    } catch (e) {
      setErr(String((e as Error).message));
    }
  }, [pwd]);

  const loadPeriods = useCallback(async () => {
    setLoadingPeriods(true);
    try {
      const d = await call(pwd, { action: "periods" });
      setPeriods(d.periods || []);
    } catch (e) {
      setErr(String((e as Error).message));
    } finally {
      setLoadingPeriods(false);
    }
  }, [pwd]);

  const loadProductStats = useCallback(async () => {
    try {
      const d = await call(pwd, { action: "product_stats" });
      setProductPeriods(d.periods || []);
    } catch (e) {
      setErr(String((e as Error).message));
    }
  }, [pwd]);

  useEffect(() => {
    void loadLive();
    void loadPeriods();
    void loadProductStats();
    const t = setInterval(() => void loadLive(), 8000);
    return () => clearInterval(t);
  }, [loadLive, loadPeriods, loadProductStats]);

  const markers = useMemo<GlobeMarker[]>(() => {
    const locs = live?.locations || [];
    const max = Math.max(1, ...locs.map((l) => l.visitors));
    return locs.slice(0, 60).map((l) => ({
      lat: l.lat, lng: l.lng, size: 0.03 + (l.visitors / max) * 0.07,
    }));
  }, [live]);

  const l10 = live?.last_10min;
  const rankedProducts = productPeriods.find((period) => period.key === productPeriod)?.products || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <h2 className="text-lg font-semibold">Live View</h2>
          <span className="text-xs text-muted-foreground">atualiza a cada 8s</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => { void loadLive(); void loadPeriods(); void loadProductStats(); }}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loadingPeriods ? "animate-spin" : ""}`} /> Atualizar
        </Button>
      </div>

      {err && <p className="text-sm text-destructive">{err}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <Stat icon={Users} label="Visitantes agora" value={live?.visitors_now || 0} accent="text-emerald-400" />
        <Stat icon={Eye} label="Visitas 10 min" value={l10?.page_views || 0} accent="text-sky-400" />
        <Stat icon={Activity} label="Viram produto" value={l10?.product_views || 0} accent="text-indigo-400" />
        <Stat icon={ShoppingCart} label="No carrinho" value={l10?.add_to_cart || 0} accent="text-amber-400" />
        <Stat icon={CreditCard} label="Checkouts" value={l10?.checkouts || 0} accent="text-fuchsia-400" />
        <Stat icon={DollarSign} label="Compras 10 min" value={l10?.purchases || 0} accent="text-emerald-400" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-0">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Quem está acessando agora
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <LiveGlobe markers={markers} />
            {markers.length === 0 && (
              <p className="text-center text-xs text-muted-foreground -mt-6">
                Nenhum visitante nos últimos 5 minutos.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Principais localizações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {(live?.locations || []).slice(0, 6).map((l) => {
                const max = Math.max(1, ...(live?.locations || []).map((x) => x.visitors));
                return (
                  <div key={`${l.city}-${l.country}`}>
                    <div className="flex justify-between text-xs">
                      <span>{l.city} · {l.country}</span>
                      <span className="tabular-nums text-muted-foreground">{l.visitors}</span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-700"
                        style={{ width: `${(l.visitors / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {(live?.locations || []).length === 0 && (
                <p className="text-xs text-muted-foreground">Sem dados ainda.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Vendas nos últimos 10 min
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tabular-nums">
                <AnimatedNumber value={l10?.revenue || 0} money />
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {l10?.purchases || 0} compra(s) registradas no site
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="w-4 h-4" /> Atividade em tempo real
          </CardTitle>
        </CardHeader>
        <CardContent className="max-h-72 overflow-y-auto divide-y divide-border">
          {(live?.feed || []).map((f, i) => {
            const meta = EVENT_LABEL[f.event] || { label: f.event, color: "text-muted-foreground" };
            return (
              <div key={`${f.created_at}-${i}`} className="py-2 flex items-center justify-between gap-3 text-sm animate-fade-in">
                <div className="min-w-0">
                  <span className={`font-medium ${meta.color}`}>{meta.label}</span>
                  <span className="text-muted-foreground"> · {f.product || f.path || "/"}</span>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">{f.city} · {f.country}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(f.created_at).toLocaleTimeString("pt-BR")}
                    {f.value > 0 ? ` · ${fmt(f.value)}` : ""}
                  </p>
                </div>
              </div>
            );
          })}
          {(live?.feed || []).length === 0 && (
            <p className="text-xs text-muted-foreground py-3">Nenhuma atividade nos últimos 30 minutos.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Produtos mais acessados
            </CardTitle>
            <div className="grid grid-cols-4 gap-1 rounded-md bg-muted p-1">
              {(Object.keys(PRODUCT_PERIOD_LABEL) as ProductStatsPeriod["key"][]).map((key) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={productPeriod === key ? "secondary" : "ghost"}
                  className="h-7 px-2 text-xs"
                  onClick={() => setProductPeriod(key)}
                >
                  {PRODUCT_PERIOD_LABEL[key]}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {rankedProducts.length > 0 ? (
            <div className="divide-y divide-border">
              {rankedProducts.map((item, index) => {
                const maxViews = Math.max(1, rankedProducts[0]?.views || 1);
                return (
                  <div key={`${item.product}-${item.path || index}`} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 py-3">
                    <span className="text-sm font-semibold tabular-nums text-muted-foreground">{index + 1}</span>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-medium">{item.product}</p>
                        <p className="shrink-0 text-sm font-semibold tabular-nums">{item.views.toLocaleString("pt-BR")}</p>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${Math.max(3, (item.views / maxViews) * 100)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {item.visitors.toLocaleString("pt-BR")} visitante(s) único(s){item.path ? ` · ${item.path}` : ""}
                      </p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">acessos</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-5 text-center text-sm text-muted-foreground">Nenhum acesso de produto neste período.</p>
          )}
        </CardContent>
      </Card>

      <div>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Wallet className="w-4 h-4" /> Faturamento e lucro por período
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {periods.map((p) => (
            <Card key={p.key}>
              <CardContent className="p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{PERIOD_LABEL[p.key] || p.key}</p>
                <p className="mt-2 text-xl font-semibold tabular-nums">
                  <AnimatedNumber value={p.revenue} money />
                </p>
                <p className={`text-sm font-medium tabular-nums ${p.profit >= 0 ? "text-emerald-500" : "text-destructive"}`}>
                  Lucro {fmt(p.profit)}
                </p>
                <div className="mt-2 space-y-0.5 text-[11px] text-muted-foreground">
                  <p>{p.orders} pedidos · margem {p.margin}%</p>
                  <p>Custo {fmt(p.cogs)} · Ads {fmt(p.ads)}</p>
                  <p>ROAS {p.roas ?? "—"}</p>
                </div>
              </CardContent>
            </Card>
          ))}
          {periods.length === 0 && (
            <p className="text-xs text-muted-foreground">Carregando períodos…</p>
          )}
        </div>
      </div>
    </div>
  );
}
