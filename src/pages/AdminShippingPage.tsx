import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, RefreshCw, Mail, Truck, Upload } from "lucide-react";

const PWD_KEY = "orders-admin-pwd";

type WhopOrder = {
  payment_id: string;
  order_number: string | null;
  email: string | null;
  customer_name: string | null;
  product_name: string | null;
  amount: number;
  currency: string;
  quantity: number;
  paid_at: string | null;
  confirmation_sent_at: string | null;
  tracking_code: string | null;
  tracking_url: string | null;
  shipped_email_sent_at: string | null;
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

export default function AdminShippingPage() {
  const [orders, setOrders] = useState<WhopOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [bulk, setBulk] = useState("");
  const [uploading, setUploading] = useState(false);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [sendingId, setSendingId] = useState<string | null>(null);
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

  const submit = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      setUploading(true);
      try {
        const res = await call({ action: "upload_tracking", text });
        const results: any[] = res.results || [];
        const sent = results.filter((r) => r.ok && r.emailed).length;
        const skipped = results.filter((r) => r.ok && r.skipped).length;
        const failed = results.filter((r) => !r.ok);
        toast.success(`${sent} e-mail(s) enviado(s)${skipped ? ` · ${skipped} já tinham rastreio` : ""}`);
        if (failed.length) toast.error(`${failed.length} linha(s) ignorada(s): ${failed[0].reason}`);
        setBulk("");
        await refresh();
      } catch (e: any) {
        toast.error(e.message);
      } finally {
        setUploading(false);
      }
    },
    [refresh],
  );

  const upload = useCallback(() => submit(bulk), [submit, bulk]);

  // Lê CSV/TXT e detecta sozinho a coluna do pedido e a do rastreio.
  const onFile = useCallback(
    async (file: File) => {
      const raw = await file.text();
      const lines: string[] = [];
      for (const rowRaw of raw.split(/\r?\n/)) {
        const row = rowRaw.trim();
        if (!row) continue;
        const cells = row
          .split(/[,;\t]/)
          .map((c) => c.trim().replace(/^"|"$/g, ""))
          .filter(Boolean);
        if (cells.length < 2) continue;
        const key = cells.find(
          (c) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c) || /^pth-[a-z0-9]+$/i.test(c) || /^pay_/i.test(c),
        );
        if (!key) continue; // cabeçalho ou linha sem identificação
        const code = cells.find((c) => c !== key && /^[a-z0-9-]{8,}$/i.test(c) && !c.includes("@"));
        if (!code) continue;
        lines.push(`${key},${code}`);
      }
      if (!lines.length) {
        toast.error("Não encontrei pedidos e códigos nesse arquivo.");
        return;
      }
      await submit(lines.join("\n"));
    },
    [submit],
  );

  const sendOne = useCallback(
    async (o: WhopOrder) => {
      const code = (codes[o.payment_id] || o.tracking_code || "").trim();
      if (!code) return toast.error("Informe o código de rastreio");
      setSendingId(o.payment_id);
      try {
        const res = await call({ action: "send_tracking", payment_id: o.payment_id, tracking_code: code });
        toast[res.emailed ? "success" : "info"](
          res.emailed ? "E-mail de envio disparado" : `Não enviado: ${res.reason || "—"}`,
        );
        await refresh();
      } catch (e: any) {
        toast.error(e.message);
      } finally {
        setSendingId(null);
      }
    },
    [codes, refresh],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      [o.order_number, o.email, o.customer_name, o.product_name, o.tracking_code]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [orders, query]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">E-mails & Rastreio</h1>
          <p className="text-sm text-muted-foreground">
            A confirmação de compra sai automaticamente. Ao subir os códigos de rastreio, o e-mail de envio é
            disparado na hora.
          </p>
        </div>
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Atualizar
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Upload className="w-4 h-4" /> Subir códigos de rastreio
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-lg border border-dashed p-4 space-y-2">
            <p className="text-sm font-medium">Enviar arquivo (CSV / TXT)</p>
            <p className="text-xs text-muted-foreground">
              Cada linha precisa ter o e-mail do cliente ou o nº do pedido e o código de rastreio — a ordem das
              colunas não importa. Pedidos que já têm rastreio são ignorados automaticamente.
            </p>
            <input
              type="file"
              accept=".csv,.txt,.tsv,text/csv,text/plain"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) onFile(f);
              }}
              className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-foreground file:px-3 file:py-2 file:text-background file:text-sm"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Ou cole manualmente — uma linha por pedido: <code>email ou nº do pedido, código de rastreio</code>
          </p>
          <Textarea
            rows={6}
            placeholder={"cliente@email.com, LP123456789CN\nPTH-A1B2C3, LP987654321CN"}
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            className="font-mono text-sm"
          />
          <Button onClick={upload} disabled={uploading || !bulk.trim()}>
            {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Truck className="w-4 h-4 mr-2" />}
            Subir e enviar e-mails
          </Button>
        </CardContent>
      </Card>

      <Input
        placeholder="Buscar por pedido, e-mail, cliente ou rastreio…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="space-y-2">
        {!filtered.length && !loading && (
          <p className="text-sm text-muted-foreground py-8 text-center">Nenhum pedido ainda.</p>
        )}
        {filtered.map((o) => (
          <Card key={o.payment_id}>
            <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
              <div className="md:w-44">
                <div className="font-bold">{o.order_number}</div>
                <div className="text-xs text-muted-foreground">
                  {o.paid_at ? new Date(o.paid_at).toLocaleString("pt-BR") : "—"}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{o.customer_name || "—"}</div>
                <div className="text-xs text-muted-foreground truncate">{o.email || "sem e-mail"}</div>
                <div className="text-xs truncate">{o.product_name}</div>
              </div>
              <div className="md:w-28 text-sm font-semibold">
                {o.currency} {Number(o.amount).toFixed(2)}
              </div>
              <div className="flex flex-wrap items-center gap-2 md:w-[420px]">
                <Badge variant={o.confirmation_sent_at ? "default" : "secondary"} className="gap-1">
                  <Mail className="w-3 h-3" /> {o.confirmation_sent_at ? "Confirmação enviada" : "Sem confirmação"}
                </Badge>
                {o.shipped_email_sent_at ? (
                  <Badge className="gap-1 bg-green-600 text-white">
                    <Truck className="w-3 h-3" /> Rastreio enviado
                  </Badge>
                ) : (
                  <>
                    <Input
                      className="h-9 w-44"
                      placeholder="Código de rastreio"
                      value={codes[o.payment_id] ?? o.tracking_code ?? ""}
                      onChange={(e) => setCodes((c) => ({ ...c, [o.payment_id]: e.target.value }))}
                    />
                    <Button size="sm" onClick={() => sendOne(o)} disabled={sendingId === o.payment_id}>
                      {sendingId === o.payment_id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        "Enviar"
                      )}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
