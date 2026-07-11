import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, RefreshCw, CheckCircle2, PackageCheck, Truck, Clock, XCircle, ExternalLink } from "lucide-react";

const PWD_KEY = "orders-admin-pwd";

type OrderRow = {
  store_id: string;
  store_label: string;
  id: number;
  name: string;
  created_at: string;
  financial_status: string | null;
  fulfillment_status: string | null;
  cancelled_at: string | null;
  total_price: string;
  currency: string;
  customer_name: string;
  customer_email: string;
  shipping_city: string;
  shipping_country: string;
  items: { title: string; qty: number }[];
  fulfillments: {
    id: number;
    status: string;
    shipment_status: string | null;
    tracking_number: string | null;
    tracking_url: string | null;
    tracking_company: string | null;
  }[];
  status: string;
  delivered: boolean;
};

async function call(pwd: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("orders-admin", {
    body,
    headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

const STATUS_UI: Record<string, { label: string; className: string; icon: any }> = {
  delivered: { label: "Entregue", className: "bg-green-600 text-white", icon: PackageCheck },
  out_for_delivery: { label: "Saiu para entrega", className: "bg-blue-600 text-white", icon: Truck },
  in_transit: { label: "Em trânsito", className: "bg-sky-500 text-white", icon: Truck },
  attempted_delivery: { label: "Tentativa de entrega", className: "bg-amber-500 text-white", icon: Truck },
  ready_for_pickup: { label: "Pronto p/ retirada", className: "bg-indigo-500 text-white", icon: Truck },
  shipped: { label: "Enviado", className: "bg-cyan-600 text-white", icon: Truck },
  failure: { label: "Falha na entrega", className: "bg-red-600 text-white", icon: XCircle },
  paid: { label: "Pago (não enviado)", className: "bg-emerald-500 text-white", icon: Clock },
  pending: { label: "Pendente", className: "bg-yellow-500 text-white", icon: Clock },
  cancelled: { label: "Cancelado", className: "bg-neutral-500 text-white", icon: XCircle },
};

const FILTERS = ["all", "delivered", "in_transit", "out_for_delivery", "shipped", "paid", "pending", "cancelled"] as const;
type Filter = (typeof FILTERS)[number];

export default function AdminOrdersPage() {
  const [pwd, setPwd] = useState<string>(() => sessionStorage.getItem(PWD_KEY) || "");
  const [pwdInput, setPwdInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [errors, setErrors] = useState<any[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [markingId, setMarkingId] = useState<number | null>(null);

  const login = useCallback(async (p: string) => {
    setLoading(true);
    try {
      await call(p, { action: "verify" });
      sessionStorage.setItem(PWD_KEY, p);
      setPwd(p);
      setAuthed(true);
    } catch {
      toast.error("Senha incorreta");
      sessionStorage.removeItem(PWD_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async (p = pwd) => {
    setLoading(true);
    try {
      const res = await call(p, { action: "list", limit: 100 });
      setOrders(res.orders || []);
      setErrors(res.errors || []);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [pwd]);

  const autoSync = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await call(pwd, { action: "auto_sync" });
      const total = (res.summary || []).reduce((n: number, s: any) => n + (s.updated || 0), 0);
      if (total > 0) toast.success(`${total} pedido(s) marcado(s) como entregue automaticamente`);
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSyncing(false);
    }
  }, [pwd, refresh]);

  const markDelivered = useCallback(
    async (o: OrderRow) => {
      if (!confirm(`Marcar pedido ${o.name} como ENTREGUE na Shopify?`)) return;
      setMarkingId(o.id);
      try {
        await call(pwd, { action: "mark_delivered", store_id: o.store_id, order_id: o.id });
        toast.success(`${o.name} marcado como entregue`);
        await refresh();
      } catch (e: any) {
        toast.error(e.message);
      } finally {
        setMarkingId(null);
      }
    },
    [pwd, refresh],
  );

  useEffect(() => {
    if (pwd) login(pwd);
  }, [pwd, login]);

  // Auto refresh + auto sync a cada 5 min quando autenticado
  useEffect(() => {
    if (!authed) return;
    refresh();
    autoSync();
    const iv = setInterval(() => {
      autoSync();
    }, 5 * 60 * 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authed]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        (o.fulfillments[0]?.tracking_number || "").toLowerCase().includes(q)
      );
    });
  }, [orders, filter, query]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const o of orders) c[o.status] = (c[o.status] || 0) + 1;
    return c;
  }, [orders]);

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Dashboard de Pedidos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Senha</Label>
              <Input
                type="password"
                value={pwdInput}
                onChange={(e) => setPwdInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login(pwdInput)}
                autoFocus
              />
            </div>
            <Button className="w-full" onClick={() => login(pwdInput)} disabled={loading || !pwdInput}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Pedidos</h1>
            <p className="text-sm text-muted-foreground">
              Ordenados por horário. Auto-sync verifica entrega e atualiza status na Shopify a cada 5 min. Pedidos enviados há 20+ dias são considerados entregues.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refresh()} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Atualizar
            </Button>
            <Button onClick={autoSync} disabled={syncing}>
              <CheckCircle2 className={`w-4 h-4 mr-2 ${syncing ? "animate-spin" : ""}`} />
              Sincronizar entregas
            </Button>
          </div>
        </div>

        {errors.length > 0 && (
          <Card className="border-destructive">
            <CardContent className="pt-4 text-sm text-destructive">
              {errors.map((e, i) => (
                <div key={i}>
                  <b>{e.store}:</b> {e.error}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f;
            const label = f === "all" ? "Todos" : STATUS_UI[f]?.label || f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-foreground border-border hover:bg-accent"
                }`}
              >
                {label} <span className="opacity-60">({counts[f] || 0})</span>
              </button>
            );
          })}
        </div>

        <Input
          placeholder="Buscar por #pedido, cliente, e-mail ou rastreio…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="space-y-2">
          {filtered.length === 0 && !loading && (
            <p className="text-sm text-muted-foreground py-8 text-center">Nenhum pedido.</p>
          )}
          {filtered.map((o) => {
            const ui = STATUS_UI[o.status] || { label: o.status, className: "bg-muted", icon: Clock };
            const Icon = ui.icon;
            const f = o.fulfillments[0];
            return (
              <Card key={`${o.store_id}-${o.id}`} className="overflow-hidden">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-shrink-0 md:w-40">
                    <div className="text-xs text-muted-foreground">{o.store_label}</div>
                    <div className="font-bold text-lg">{o.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(o.created_at).toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{o.customer_name || "—"}</div>
                    <div className="text-xs text-muted-foreground truncate">{o.customer_email}</div>
                    <div className="text-xs text-muted-foreground">
                      {[o.shipping_city, o.shipping_country].filter(Boolean).join(" · ")}
                    </div>
                    <div className="text-xs mt-1 line-clamp-1">
                      {o.items.map((i) => `${i.qty}× ${i.title}`).join(" · ")}
                    </div>
                  </div>

                  <div className="md:w-56 text-sm">
                    <div className="font-semibold">
                      {o.currency} {Number(o.total_price).toFixed(2)}
                    </div>
                    {f?.tracking_number && (
                      <div className="text-xs">
                        <span className="text-muted-foreground">{f.tracking_company || "Rastreio"}: </span>
                        {f.tracking_url ? (
                          <a
                            href={f.tracking_url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline inline-flex items-center gap-1"
                          >
                            {f.tracking_number} <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="font-mono">{f.tracking_number}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-start md:items-end gap-2">
                    <Badge className={`${ui.className} flex items-center gap-1`}>
                      <Icon className="w-3 h-3" /> {ui.label}
                    </Badge>
                    {!o.delivered && o.fulfillments.length > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={markingId === o.id}
                        onClick={() => markDelivered(o)}
                      >
                        {markingId === o.id ? (
                          <Loader2 className="w-3 h-3 animate-spin mr-1" />
                        ) : (
                          <PackageCheck className="w-3 h-3 mr-1" />
                        )}
                        Marcar entregue
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
