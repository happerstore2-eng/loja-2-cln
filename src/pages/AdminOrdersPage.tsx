import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { RefreshCw, Truck, Clock, ExternalLink, Mail, PackageCheck } from "lucide-react";

const PWD_KEY = "orders-admin-pwd";

type WhopOrder = {
  payment_id: string;
  order_number: string | null;
  email: string | null;
  customer_name: string | null;
  product_name: string | null;
  plan_id: string | null;
  amount: number;
  currency: string;
  quantity: number;
  paid_at: string | null;
  confirmation_sent_at: string | null;
  tracking_code: string | null;
  tracking_url: string | null;
  shipped_email_sent_at: string | null;
  shipping_address: Record<string, unknown> | null;
};

async function call(body: Record<string, unknown>) {
  const pwd = sessionStorage.getItem(PWD_KEY) || "";
  const { data, error } = await supabase.functions.invoke("whop-orders-admin", {
    body,
    headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

const FILTERS = [
  { key: "all", label: "Todos" },
  { key: "paid", label: "Pago (não enviado)" },
  { key: "shipped", label: "Enviado" },
] as const;
type Filter = (typeof FILTERS)[number]["key"];

const money = (n: number, cur: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: cur || "USD" }).format(Number(n || 0));

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<WhopOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await call({ action: "list" });
      setOrders(res.orders || []);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const statusOf = (o: WhopOrder) => (o.tracking_code ? "shipped" : "paid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "all" && statusOf(o) !== filter) return false;
      if (!q) return true;
      return [o.order_number, o.email, o.customer_name, o.product_name, o.tracking_code, o.payment_id]
        .some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [orders, filter, query]);

  const totals = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + Number(o.amount || 0), 0);
    const shipped = orders.filter((o) => o.tracking_code).length;
    return { revenue, shipped, count: orders.length };
  }, [orders]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-[11px] text-muted-foreground">
          Pedidos do checkout Whop. Rastreio é enviado em E-mails &amp; Rastreio.
        </p>
        <Button size="sm" variant="outline" className="h-8" onClick={refresh} disabled={loading}>
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} /> Atualizar
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Pedidos", value: String(totals.count) },
          { label: "Enviados", value: String(totals.shipped) },
          { label: "Receita", value: money(totals.revenue, "USD") },
        ].map((k) => (
          <Card key={k.label}>
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k.label}</p>
              <p className="text-base font-semibold mt-0.5">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const n = f.key === "all" ? orders.length : orders.filter((o) => statusOf(o) === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:bg-accent"
              }`}
            >
              {f.label} <span className="opacity-60">({n})</span>
            </button>
          );
        })}
      </div>

      <Input
        placeholder="Buscar por pedido, cliente, e-mail, produto ou rastreio…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="h-8"
      />

      <div className="space-y-1.5">
        {!loading && filtered.length === 0 && (
          <p className="text-xs text-muted-foreground py-8 text-center">Nenhum pedido.</p>
        )}
        {filtered.map((o) => {
          const shipped = !!o.tracking_code;
          return (
            <Card key={o.payment_id}>
              <CardContent className="p-3 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                <div className="md:w-40 min-w-0">
                  <div className="font-semibold text-[13px] truncate">{o.order_number || o.payment_id}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {o.paid_at ? new Date(o.paid_at).toLocaleString("pt-BR") : "—"}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[12px] truncate">{o.customer_name || "—"}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{o.email || "—"}</div>
                  <div className="text-[11px] truncate">
                    {o.quantity || 1}× {o.product_name || o.plan_id || "—"}
                  </div>
                </div>

                <div className="md:w-48 text-[11px]">
                  <div className="font-semibold text-[13px]">{money(o.amount, o.currency)}</div>
                  {shipped && (
                    <div className="truncate">
                      <span className="text-muted-foreground">Rastreio: </span>
                      {o.tracking_url ? (
                        <a
                          href={o.tracking_url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline inline-flex items-center gap-1"
                        >
                          {o.tracking_code} <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="font-mono">{o.tracking_code}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap md:justify-end">
                  <Badge className={shipped ? "bg-primary text-primary-foreground gap-1" : "bg-amber-500 text-black gap-1"}>
                    {shipped ? <Truck className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {shipped ? "Enviado" : "Pago"}
                  </Badge>
                  {o.confirmation_sent_at && (
                    <Badge variant="outline" className="gap-1 text-[10px]">
                      <Mail className="w-3 h-3" /> Confirmação
                    </Badge>
                  )}
                  {o.shipped_email_sent_at && (
                    <Badge variant="outline" className="gap-1 text-[10px]">
                      <PackageCheck className="w-3 h-3" /> Aviso de envio
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
