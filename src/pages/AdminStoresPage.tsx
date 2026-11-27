import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Plus, RefreshCw, CheckCircle2, XCircle, Loader2, Pencil, Bell, Send, Copy } from "lucide-react";
import { getAdminPwd } from "@/lib/adminAuth";

const FN_URL = `https://qxbdvukdezmcsonsstre.supabase.co/functions/v1/stores-admin`;

type DbStore = {
  id: string;
  label: string;
  domain: string;
  enabled: boolean;
  source: "db";
  created_at?: string;
  pushcut_url?: string | null;
  pushcut_name?: string | null;
};
type EnvStore = { id: string; label: string; domain: string; enabled: true; source: "env" };

async function callApi(body: unknown): Promise<any> {
  const pwd = getAdminPwd();
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-admin-password": pwd },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  return data;
}

export default function AdminStoresPage() {
  const [dbStores, setDbStores] = useState<DbStore[]>([]);
  const [envStores, setEnvStores] = useState<EnvStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<DbStore | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: "", domain: "", access_token: "", enabled: true });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await callApi({ action: "list" });
      setDbStores(data.stores || []);
      setEnvStores(data.env_stores || []);
    } catch (e) {
      toast.error("Falha ao carregar", { description: (e as Error).message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setEditing(null);
    setForm({ label: "", domain: "", access_token: "", enabled: true });
    setShowForm(false);
  };

  const openNew = () => {
    resetForm();
    const nextIdx = dbStores.length + envStores.length + 1;
    setForm({ label: `Loja ${nextIdx}`, domain: "", access_token: "", enabled: true });
    setShowForm(true);
  };

  const openEdit = (s: DbStore) => {
    setEditing(s);
    setForm({ label: s.label, domain: s.domain, access_token: "", enabled: s.enabled });
    setShowForm(true);
  };

  const submit = async () => {
    setSaving(true);
    try {
      await callApi({
        action: "upsert",
        id: editing?.id,
        label: form.label,
        domain: form.domain,
        access_token: form.access_token,
        enabled: form.enabled,
      });
      toast.success(editing ? "Loja atualizada" : "Loja adicionada");
      resetForm();
      load();
    } catch (e) {
      toast.error("Erro ao salvar", { description: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const testConn = async () => {
    setTesting(true);
    try {
      const r = await callApi({
        action: "test",
        domain: form.domain,
        access_token: form.access_token || undefined,
        id: !form.access_token && editing ? editing.id : undefined,
      });
      if (r.ok) toast.success("Conexão OK", { description: r.shop_name ? `Loja: ${r.shop_name}` : undefined });
      else toast.error("Falhou", { description: r.error });
    } catch (e) {
      toast.error("Erro no teste", { description: (e as Error).message });
    } finally {
      setTesting(false);
    }
  };

  const testSaved = async (id: string) => {
    try {
      const r = await callApi({ action: "test", id });
      if (r.ok) toast.success("Conexão OK", { description: r.shop_name });
      else toast.error("Falhou", { description: r.error });
    } catch (e) {
      toast.error("Erro", { description: (e as Error).message });
    }
  };

  const remove = async (s: DbStore) => {
    if (!confirm(`Remover "${s.label}"? Pedidos dessa loja param de aparecer na contabilidade.`)) return;
    try {
      await callApi({ action: "delete", id: s.id });
      toast.success("Removida");
      load();
    } catch (e) {
      toast.error("Erro", { description: (e as Error).message });
    }
  };

  const toggle = async (s: DbStore, enabled: boolean) => {
    try {
      await callApi({ action: "toggle", id: s.id, enabled });
      setDbStores((prev) => prev.map((p) => (p.id === s.id ? { ...p, enabled } : p)));
    } catch (e) {
      toast.error("Erro", { description: (e as Error).message });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">
            Lojas Shopify vinculadas — pedidos, contabilidade e tracking usam essas credenciais.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
          <Button size="sm" onClick={openNew}>
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Nova loja
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="p-4 space-y-3 border-primary/30">
          <h3 className="font-semibold text-sm">{editing ? "Editar loja" : "Adicionar loja"}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Nome</Label>
              <Input
                placeholder="Ex.: Loja BR"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">Domínio myshopify</Label>
              <Input
                placeholder="xxx.myshopify.com"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">
                Admin API access token {editing && <span className="text-muted-foreground">(deixe vazio pra manter o atual)</span>}
              </Label>
              <Input
                type="password"
                placeholder="shpat_..."
                value={form.access_token}
                onChange={(e) => setForm({ ...form, access_token: e.target.value })}
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                Gere em: Shopify Admin → Settings → Apps and sales channels → Develop apps → API credentials. Scopes mínimos: read_orders, write_orders, read_fulfillments, write_fulfillments.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.enabled} onCheckedChange={(v) => setForm({ ...form, enabled: v })} />
              <span className="text-xs">Ativa</span>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={resetForm}>Cancelar</Button>
            <Button
              variant="outline"
              size="sm"
              onClick={testConn}
              disabled={testing || !form.domain || (!form.access_token && !editing)}
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />}
              Testar conexão
            </Button>
            <Button size="sm" onClick={submit} disabled={saving || !form.label || !form.domain}>
              {saving && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              Salvar
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-0 overflow-hidden">
        <div className="border-b px-4 py-2 text-xs font-semibold text-muted-foreground">
          Lojas salvas ({dbStores.length})
        </div>
        {loading ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Carregando...</div>
        ) : dbStores.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Nenhuma loja adicionada. Clique em "Nova loja".</div>
        ) : (
          <div className="divide-y">
            {dbStores.map((s) => (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">{s.label}</span>
                    {!s.enabled && <Badge variant="secondary" className="text-[10px]">Desativada</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{s.domain}</div>
                </div>
                <Switch checked={s.enabled} onCheckedChange={(v) => toggle(s, v)} />
                <Button size="sm" variant="ghost" onClick={() => testSaved(s.id)}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  title="Copiar Admin API access token"
                  onClick={async () => {
                    try {
                      const data = await callApi({ action: "reveal", id: s.id });
                      await navigator.clipboard.writeText(data.access_token || "");
                      toast.success("Token copiado", { description: s.label });
                    } catch (e) {
                      toast.error("Falha ao copiar", { description: (e as Error).message });
                    }
                  }}
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(s)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(s)}>
                  <Trash2 className="w-3.5 h-3.5 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {dbStores.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <div className="border-b px-4 py-2 text-xs font-semibold text-muted-foreground flex items-center gap-2">
            <Bell className="w-3 h-3" /> Notificações Pushcut (vendas em dólar)
          </div>
          <div className="divide-y">
            {dbStores.map((s) => <PushcutRow key={s.id} store={s} onSaved={load} />)}
          </div>
          <p className="px-4 py-2 text-[10px] text-muted-foreground border-t">
            Cole o link do webhook da notificação no app Pushcut. Cada notificação usa a quantidade real de itens, o total do pedido convertido para dólar e o nome da loja. O teste usa o último pedido dessa loja. Só pedidos feitos depois de salvar o link são notificados automaticamente.
          </p>
        </Card>
      )}

      {envStores.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <div className="border-b px-4 py-2 text-xs font-semibold text-muted-foreground flex items-center gap-2">
            <XCircle className="w-3 h-3" /> Lojas vindas de variáveis de ambiente (somente leitura)
          </div>
          <div className="divide-y">
            {envStores.map((s) => (
              <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{s.label}</div>
                  <div className="text-xs text-muted-foreground truncate">{s.domain}</div>
                </div>
                <Badge variant="outline" className="text-[10px]">env</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function PushcutRow({ store, onSaved }: { store: DbStore; onSaved: () => void }) {
  const [url, setUrl] = useState(store.pushcut_url || "");
  const [name, setName] = useState(store.pushcut_name || store.label);
  const [busy, setBusy] = useState(false);
  const save = async (test: boolean) => {
    setBusy(true);
    try {
      await callApi({ action: "pushcut", id: store.id, pushcut_url: url, pushcut_name: name, test });
      toast.success(test ? "Notificação de teste enviada" : "Salvo");
      onSaved();
    } catch (e) {
      toast.error("Erro", { description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="px-4 py-3 space-y-2">
      <div className="text-xs text-muted-foreground">{store.label} · {store.domain}</div>
      <div className="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
        <Input placeholder="https://api.pushcut.io/.../notifications/..." value={url} onChange={(e) => setUrl(e.target.value)} />
        <Input placeholder="Nome (ex.: Loja 1)" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={busy || !url} onClick={() => save(true)}>
            <Send className="w-3.5 h-3.5 mr-1.5" /> Testar
          </Button>
          <Button size="sm" disabled={busy} onClick={() => save(false)}>Salvar</Button>
        </div>
      </div>
    </div>
  );
}
