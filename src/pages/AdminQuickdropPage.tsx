import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, RefreshCw, Send, Plus, Trash2, PlugZap } from "lucide-react";

const PWD_KEY = "orders-admin-pwd";

type Product = {
  plan_id: string;
  product_name: string;
  sku: string;
  supplier_product_id: string;
  supplier_variant_id: string | null;
  view_url: string;
  image_url: string;
  quoted_price: number;
};

type Order = {
  payment_id: string;
  order_number: string | null;
  plan_id: string | null;
  product_name: string | null;
  customer_name: string | null;
  email: string | null;
  quantity: number;
  amount: number;
  currency: string;
  paid_at: string | null;
  shipping_address: Record<string, string> | null;
  quickdrop_order_no: string | null;
  quickdrop_sent_at: string | null;
  quickdrop_error: string | null;
};

async function call(body: Record<string, unknown>) {
  const pwd = sessionStorage.getItem(PWD_KEY) || "";
  const { data, error } = await supabase.functions.invoke("quickdrop-admin", {
    body,
    headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

const EMPTY: Product = {
  plan_id: "",
  product_name: "",
  sku: "",
  supplier_product_id: "",
  supplier_variant_id: "",
  view_url: "",
  image_url: "",
  quoted_price: 0,
};

export default function AdminQuickdropPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [shopId, setShopId] = useState("");
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<Product>(EMPTY);
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const setAddr = (paymentId: string, key: string, value: string) =>
    setOrders((list) =>
      list.map((o) =>
        o.payment_id === paymentId
          ? { ...o, shipping_address: { ...(o.shipping_address || {}), [key]: value } }
          : o,
      ),
    );

  const addrField = (label: string, key: string, o: Order) => (
    <div className="space-y-1" key={key}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <Input
        value={String(o.shipping_address?.[key] ?? "")}
        onChange={(e) => setAddr(o.payment_id, key, e.target.value)}
      />
    </div>
  );

  const saveAddress = async (o: Order) => {
    const a = o.shipping_address || {};
    if (!a.line1?.trim() || !a.country?.trim()) return toast.error("Informe ao menos endereço e país");
    setBusy(`addr-${o.payment_id}`);
    try {
      const r = await call({ action: "save_address", payment_id: o.payment_id, address: a, send: true });
      toast[r.ok ? "success" : "error"](r.ok ? "Pedido enviado à Quickdrop" : `Não enviado: ${r.reason}`);
      setEditing(null);
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await call({ action: "list" });
      setProducts(res.products || []);
      setOrders(res.orders || []);
      setShopId(res.shopId || "");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save = async (p: Product) => {
    if (!p.plan_id.trim() || !p.sku.trim()) return toast.error("Informe o plano e o SKU do fornecedor");
    setBusy("save");
    try {
      await call({ action: "save_product", ...p });
      toast.success("Produto vinculado");
      setDraft(EMPTY);
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (planId: string) => {
    try {
      await call({ action: "delete_product", plan_id: planId });
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const sendOne = async (o: Order) => {
    setBusy(o.payment_id);
    try {
      const r = await call({ action: "send_order", payment_id: o.payment_id, force: !!o.quickdrop_error });
      toast[r.ok ? "success" : "error"](r.ok ? "Pedido enviado à Quickdrop" : `Não enviado: ${r.reason}`);
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  const sendPending = async () => {
    setBusy("pending");
    try {
      const r = await call({ action: "send_pending" });
      const ok = (r.results || []).filter((x: any) => x.ok).length;
      toast.success(`${ok} pedido(s) enviado(s)`);
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setBusy("test");
    try {
      const r = await call({ action: "test_connection" });
      toast[r.ok ? "success" : "error"](r.ok ? "Conexão com a Quickdrop OK" : r.message || "Falha");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  const field = (
    label: string,
    key: keyof Product,
    value: Product,
    onChange: (p: Product) => void,
    placeholder = "",
  ) => (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <Input
        value={String(value[key] ?? "")}
        placeholder={placeholder}
        onChange={(e) =>
          onChange({ ...value, [key]: key === "quoted_price" ? Number(e.target.value) : e.target.value })
        }
      />
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Quickdrop</h1>
          <p className="text-sm text-muted-foreground">
            Cada venda paga é enviada automaticamente ao fornecedor. Loja: {shopId || "—"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={test} disabled={busy === "test"}>
            <PlugZap className="w-4 h-4 mr-2" /> Testar conexão
          </Button>
          <Button variant="outline" onClick={refresh} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Atualizar
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Produtos vinculados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {products.map((p) => (
            <div key={p.plan_id} className="rounded-lg border p-3 space-y-3">
              <div className="grid gap-3 md:grid-cols-3">
                {field("Plano (Whop)", "plan_id", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("Nome do produto", "product_name", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("SKU no fornecedor", "sku", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("ID do produto", "supplier_product_id", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("ID da variante", "supplier_variant_id" as keyof Product, p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("Link do produto", "view_url", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("Imagem do produto", "image_url", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
                {field("Custo unitário", "quoted_price", p, (n) => setProducts((l) => l.map((x) => (x.plan_id === p.plan_id ? n : x))))}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => save(p)} disabled={busy === "save"}>
                  Salvar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(p.plan_id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          <div className="rounded-lg border border-dashed p-3 space-y-3">
            <p className="text-sm font-medium">Novo vínculo</p>
            <div className="grid gap-3 md:grid-cols-3">
              {field("Plano (Whop)", "plan_id", draft, setDraft, "plan_...")}
              {field("Nome do produto", "product_name", draft, setDraft)}
              {field("SKU no fornecedor", "sku", draft, setDraft)}
              {field("ID do produto", "supplier_product_id", draft, setDraft)}
              {field("ID da variante", "supplier_variant_id" as keyof Product, draft, setDraft)}
              {field("Link do produto", "view_url", draft, setDraft, "https://...")}
              {field("Imagem do produto", "image_url", draft, setDraft, "https://...")}
              {field("Custo unitário", "quoted_price", draft, setDraft)}
            </div>
            <Button size="sm" onClick={() => save(draft)} disabled={busy === "save"}>
              <Plus className="w-4 h-4 mr-2" /> Adicionar
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Pedidos</h2>
        <Button size="sm" variant="outline" onClick={sendPending} disabled={busy === "pending"}>
          {busy === "pending" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
          Enviar pendentes
        </Button>
      </div>

      <div className="space-y-2">
        {!orders.length && !loading && (
          <p className="text-sm text-muted-foreground py-8 text-center">Nenhum pedido ainda.</p>
        )}
        {orders.map((o) => (
          <Card key={o.payment_id}>
            <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
              <div className="md:w-40">
                <div className="font-bold">{o.order_number}</div>
                <div className="text-xs text-muted-foreground">
                  {o.paid_at ? new Date(o.paid_at).toLocaleString("pt-BR") : "—"}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{o.customer_name || "—"}</div>
                <div className="text-xs truncate">{o.product_name}</div>
                <div className="text-xs text-muted-foreground truncate">
                  {o.shipping_address
                    ? [o.shipping_address.line1, o.shipping_address.city, o.shipping_address.state, o.shipping_address.country]
                        .filter(Boolean)
                        .join(", ")
                    : "sem endereço"}
                </div>
              </div>
              <div className="md:w-24 text-sm font-semibold">
                {o.currency} {Number(o.amount).toFixed(2)}
              </div>
              <div className="flex items-center gap-2 md:w-72">
                {o.quickdrop_order_no ? (
                  <Badge className="bg-green-600 text-white">Enviado · {o.quickdrop_order_no}</Badge>
                ) : (
                  <>
                    <Badge variant="secondary">Pendente</Badge>
                    {o.quickdrop_error && (
                      <span className="text-xs text-destructive truncate">{o.quickdrop_error}</span>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setEditing(editing === o.payment_id ? null : o.payment_id)}>
                      Endereço
                    </Button>
                    <Button size="sm" onClick={() => sendOne(o)} disabled={busy === o.payment_id}>
                      {busy === o.payment_id ? <Loader2 className="w-3 h-3 animate-spin" /> : "Enviar"}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
            {editing === o.payment_id && !o.quickdrop_order_no && (
              <CardContent className="pt-0 pb-4 space-y-3">
                <div className="grid gap-3 md:grid-cols-3">
                  {addrField("Nome do destinatário", "name", o)}
                  {addrField("Endereço", "line1", o)}
                  {addrField("Complemento", "line2", o)}
                  {addrField("Cidade", "city", o)}
                  {addrField("Estado", "state", o)}
                  {addrField("CEP / ZIP", "postal_code", o)}
                  {addrField("País (ex.: US)", "country", o)}
                </div>
                <Button size="sm" onClick={() => saveAddress(o)} disabled={busy === `addr-${o.payment_id}`}>
                  {busy === `addr-${o.payment_id}` ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Salvar e enviar
                </Button>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
