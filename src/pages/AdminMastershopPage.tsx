import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminPwd } from "@/lib/adminAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Send, Zap } from "lucide-react";

type ProxyResponse = {
  status?: number;
  ok?: boolean;
  response?: unknown;
  error?: string;
};

const PRESETS: Array<{ label: string; method: string; path: string; body?: string }> = [
  { label: "GET /orders (listar pedidos)", method: "GET", path: "/orders" },
  { label: "GET /orders/{id}", method: "GET", path: "/orders/REPLACE_ID" },
  { label: "POST /orders (criar pedido)", method: "POST", path: "/orders", body: JSON.stringify({
    external_id: "TEST_001",
    payment_method: "cash_on_delivery",
    currency: "COP",
    total: 179000,
    customer: { name: "Juan Test", phone: "3001234567", email: "test@example.com" },
    shipping_address: { address: "Calle 1 #2-3", city: "Bogotá", state: "Cundinamarca", country: "CO" },
    items: [{ product_id: "181340", name: "Cloud 6", quantity: 1, unit_price: 179000, total: 179000 }],
  }, null, 2) },
  { label: "GET /products", method: "GET", path: "/products" },
  { label: "GET /wallet", method: "GET", path: "/wallet" },
  { label: "GET /customers", method: "GET", path: "/customers" },
  { label: "GET /webhooks", method: "GET", path: "/webhooks" },
];

export default function AdminMastershopPage() {
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/orders");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ProxyResponse | null>(null);

  useEffect(() => {
    document.title = "Mastershop API Tester";
  }, []);

  const send = async () => {
    if (!path.startsWith("/")) {
      toast.error("Path deve começar com /");
      return;
    }
    let parsedBody: unknown = undefined;
    if (body.trim() && method !== "GET" && method !== "DELETE") {
      try { parsedBody = JSON.parse(body); }
      catch { toast.error("Body não é JSON válido"); return; }
    }
    setLoading(true);
    setResponse(null);
    try {
      const { data, error } = await supabase.functions.invoke("mastershop-proxy", {
        body: { path, method, body: parsedBody },
        headers: { "x-admin-password": getAdminPwd() },
      });
      if (error) {
        setResponse({ error: error.message });
        toast.error("Erro: " + error.message);
      } else {
        const res = data as ProxyResponse;
        setResponse(res);
        if (res.ok) toast.success(`${res.status} OK`);
        else toast.warning(`${res.status} — veja o response abaixo`);
      }
    } catch (e: any) {
      setResponse({ error: e?.message });
      toast.error(e?.message || "Falhou");
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (i: number) => {
    const p = PRESETS[i];
    setMethod(p.method);
    setPath(p.path);
    setBody(p.body || "");
  };

  const webhookUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mastershop-webhook`;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Mastershop API Tester</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Chame qualquer endpoint da API Mastershop através do proxy server-side (com sua <code>ms-api-key</code>).
            Use pra descobrir os schemas exatos e ajustar o forwarder de pedidos.
          </p>
        </header>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Endpoints comuns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p, i) => (
                <Button key={i} size="sm" variant="outline" onClick={() => loadPreset(i)}>
                  {p.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Requisição</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-[120px_1fr] gap-2">
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="/orders"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                className="font-mono"
              />
            </div>

            <div>
              <Label>Body (JSON) — só usado em POST/PUT/PATCH</Label>
              <Textarea
                className="font-mono text-xs mt-1"
                rows={10}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='{ "external_id": "TEST_001", ... }'
              />
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={send} disabled={loading}>
                <Send className="h-4 w-4 mr-2" />
                {loading ? "Enviando…" : `Enviar ${method} https://prod.api.mastershop.com${path}`}
              </Button>
            </div>
          </CardContent>
        </Card>

        {response && (
          <Card>
            <CardHeader className="pb-3 flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                Resposta
                {response.status !== undefined && (
                  <Badge variant={response.ok ? "outline" : "destructive"} className={response.ok ? "text-green-600 border-green-600" : ""}>
                    {response.status}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-[500px]">
                {JSON.stringify(response.error ?? response.response, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4" /> Webhook URL
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Configure esta URL no painel Mastershop pra receber updates de status:
            </p>
            <div className="flex gap-2">
              <Input readOnly value={webhookUrl} className="font-mono text-xs" />
              <Button
                variant="outline"
                onClick={() => { navigator.clipboard.writeText(webhookUrl); toast.success("Copiado"); }}
              >
                Copiar
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Os eventos recebidos ficam nos logs da edge function <code>mastershop-webhook</code>.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Encaminhamento automático de pedidos</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>
              Todo pedido COD criado (Cloud 6, Vomero, Proyector) é enviado automaticamente pra Mastershop
              via edge function <code>mastershop-forward-order</code>. Se algum campo do payload não bater
              com a documentação Mastershop, olhe os logs da função, ajuste o mapeamento e reenvie.
            </p>
            <p>
              Payload atual (best-guess): <code>external_id</code>, <code>payment_method: "cash_on_delivery"</code>,{" "}
              <code>customer{`{name,phone,email}`}</code>, <code>shipping_address{`{address,city,state,country}`}</code>,{" "}
              <code>items[]</code>, <code>total</code>, <code>currency: "COP"</code>.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
