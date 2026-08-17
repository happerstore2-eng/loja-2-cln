import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { clearCache } from "@/lib/pixelRegistry";
import { getAdminPwd } from "@/lib/adminAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, Pencil, Plus, KeyRound, Zap } from "lucide-react";

type Pixel = {
  id: string;
  platform: "facebook" | "tiktok";
  pixel_id: string;
  label: string;
  pages: string[];
  enabled: boolean;
  has_token: boolean;
  created_at: string;
  updated_at: string;
};

const emptyForm = {
  id: null as string | null,
  platform: "facebook" as "facebook" | "tiktok",
  pixel_id: "",
  label: "",
  pages: ["*"] as string[],
  enabled: true,
};


async function adminRpc<T = any>(body: Record<string, unknown>): Promise<{ data: T | null; error: { message: string } | null }> {
  const pwd = getAdminPwd();
  if (!pwd) return { data: null, error: { message: "Sessão admin expirada" } };
  const { data, error } = await supabase.functions.invoke("site-admin", {
    body,
    headers: { "x-admin-password": pwd },
  });
  if (error) return { data: null, error: { message: error.message } };
  if ((data as any)?.error) return { data: null, error: { message: (data as any).error } };
  return { data: ((data as any)?.data ?? null) as T, error: null };
}

export default function AdminPixelsPage() {
  const [pixels, setPixels] = useState<Pixel[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [token, setToken] = useState("");
  const [tokenDialog, setTokenDialog] = useState<{ open: boolean; id: string | null; pixelLabel: string }>({
    open: false,
    id: null,
    pixelLabel: "",
  });
  const [tokenValue, setTokenValue] = useState("");

  const load = async () => {
    setLoading(true);
    const { data, error } = await adminRpc<Pixel[]>({ action: "list_pixels" });
    if (error) {
      toast.error("Erro ao carregar pixels: " + error.message);
    } else {
      setPixels((data || []) as Pixel[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    document.title = "Admin Pixels";
    load();
  }, []);

  const openNew = () => {
    setForm(emptyForm);
    setToken("");
    setDialogOpen(true);
  };

  const openEdit = (p: Pixel) => {
    setForm({
      id: p.id,
      platform: p.platform,
      pixel_id: p.pixel_id,
      label: p.label,
      pages: ["*"],
      enabled: p.enabled,
    });
    setToken("");
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.pixel_id.trim()) {
      toast.error("Pixel ID é obrigatório");
      return;
    }
    const { data: id, error } = await adminRpc<string>({
      action: "upsert_pixel",
      id: form.id,
      platform: form.platform,
      pixel_id: form.pixel_id.trim(),
      label: form.label.trim(),
      enabled: form.enabled,
    });

    if (error) {
      toast.error("Erro ao salvar: " + error.message);
      return;
    }
    if (token.trim()) {
      const { error: tErr } = await adminRpc({ action: "set_pixel_token", id, token: token.trim() });
      if (tErr) {
        toast.error("Pixel salvo, mas o token falhou: " + tErr.message);
      }
    }
    toast.success(form.id ? "Pixel atualizado" : "Pixel criado");
    setDialogOpen(false);
    clearCache();
    void load();
  };

  const del = async (p: Pixel) => {
    if (!confirm(`Remover ${p.label || p.pixel_id}?`)) return;
    const { error } = await adminRpc({ action: "delete_pixel", id: p.id });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Removido");
    clearCache();
    void load();
  };

  const toggleEnabled = async (p: Pixel) => {
    const { error } = await adminRpc({
      action: "upsert_pixel",
      id: p.id,
      platform: p.platform,
      pixel_id: p.pixel_id,
      label: p.label,
      enabled: !p.enabled,
    });
    if (error) toast.error(error.message);
    else {
      clearCache();
      void load();
    }
  };

  const saveTokenOnly = async () => {
    if (!tokenDialog.id) return;
    const { error } = await adminRpc({
      action: "set_pixel_token",
      id: tokenDialog.id,
      token: tokenValue.trim(),
    });
    if (error) toast.error(error.message);
    else {
      toast.success("Token atualizado");
      setTokenDialog({ open: false, id: null, pixelLabel: "" });
      setTokenValue("");
      void load();
    }
  };

  const [testingId, setTestingId] = useState<string | null>(null);
  const sendTestEvents = async (p: Pixel) => {
    if (!p.has_token) {
      toast.error("Configure o API token do pixel antes de enviar eventos de teste");
      return;
    }
    setTestingId(p.id);
    const fbEvents = ["PageView", "ViewContent", "InitiateCheckout", "Purchase"];
    const ttEvents = ["Pageview", "ViewContent", "InitiateCheckout", "Purchase"];
    const events = p.platform === "facebook" ? fbEvents : ttEvents;
    const sourceUrl = window.location.origin + "/admin-pixels";
    let ok = 0;
    let fail = 0;
    const results: unknown[] = [];
    for (const eventName of events) {
      for (let i = 0; i < 10; i++) {
        const event_id = `test_${p.id}_${eventName}_${Date.now()}_${i}`;
        const custom_data =
          eventName === "Purchase"
            ? { currency: "USD", value: 49.9, content_ids: ["TEST_SKU"], content_name: "Test Product" }
            : eventName === "ViewContent" || eventName === "InitiateCheckout"
            ? { currency: "USD", value: 49.9, content_ids: ["TEST_SKU"], content_name: "Test Product" }
            : {};
        try {
          const { data, error } = await supabase.functions.invoke("pixel-events", {
            body: {
              pixel_id: p.pixel_id,
              platform: p.platform,
              event_name: eventName,
              event_id,
              event_source_url: sourceUrl,
              user_data: {},
              custom_data,
              test_event_code: "TEST12345",
            },
          });
          if (error) {
            fail++;
            results.push({ eventName, i, error: error.message });
          } else {
            ok++;
            results.push({ eventName, i, data });
          }
        } catch (e: any) {
          fail++;
          results.push({ eventName, i, error: e?.message });
        }
      }
    }
    console.log("[pixel test events]", { pixel: p.pixel_id, ok, fail, results });
    setTestingId(null);
    if (fail === 0) toast.success(`40 eventos de teste enviados (${ok} OK)`);
    else toast.warning(`${ok} OK, ${fail} falharam. Veja o console.`);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Pixels Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Cadastre pixels Facebook e TikTok. Eles disparam automaticamente nas páginas selecionadas após
              publicar.
            </p>
          </div>
          <Button onClick={openNew}>
            <Plus className="h-4 w-4 mr-2" />
            Novo pixel
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Pixels cadastrados ({pixels.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Carregando…</p>
            ) : pixels.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum pixel ainda. Crie o primeiro.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plataforma</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Pixel ID</TableHead>
                    <TableHead>Páginas</TableHead>
                    <TableHead>Token</TableHead>
                    <TableHead>Ativo</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pixels.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <Badge variant={p.platform === "facebook" ? "default" : "secondary"}>
                          {p.platform === "facebook" ? "Facebook" : "TikTok"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{p.label || "—"}</TableCell>
                      <TableCell className="font-mono text-xs">{p.pixel_id}</TableCell>
                      <TableCell className="text-xs">
                        <Badge variant="outline">Todas</Badge>
                      </TableCell>

                      <TableCell>
                        {p.has_token ? (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            Configurado
                          </Badge>
                        ) : (
                          <Badge variant="destructive">Faltando</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch checked={p.enabled} onCheckedChange={() => toggleEnabled(p)} />
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => sendTestEvents(p)}
                          disabled={testingId === p.id}
                          title="Enviar 40 eventos de teste (10 PageView, 10 ViewContent, 10 InitiateCheckout, 10 Purchase)"
                        >
                          <Zap className="h-4 w-4 mr-1" />
                          {testingId === p.id ? "Enviando…" : "Testar"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setTokenDialog({ open: true, id: p.id, pixelLabel: p.label || p.pixel_id });
                            setTokenValue("");
                          }}
                          title="Atualizar token"
                        >
                          <KeyRound className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => openEdit(p)} title="Editar">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => del(p)} title="Remover">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Add/edit dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{form.id ? "Editar pixel" : "Novo pixel"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Plataforma</Label>
                  <Select
                    value={form.platform}
                    onValueChange={(v) => setForm((f) => ({ ...f, platform: v as any }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="facebook">Facebook / Meta</SelectItem>
                      <SelectItem value="tiktok">TikTok</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Nome / Label</Label>
                  <Input
                    className="mt-1"
                    value={form.label}
                    onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                    placeholder="Ex: FB Principal BR"
                  />
                </div>
              </div>

              <div>
                <Label>Pixel ID</Label>
                <Input
                  className="mt-1 font-mono"
                  value={form.pixel_id}
                  onChange={(e) => setForm((f) => ({ ...f, pixel_id: e.target.value }))}
                  placeholder={form.platform === "facebook" ? "Ex: 1234567890123456" : "Ex: CXXXXXXXXXXXXXX"}
                />
              </div>

              <div>
                <Label>API Access Token {form.id && <span className="text-xs text-muted-foreground">(deixe vazio para manter o atual)</span>}</Label>
                <Input
                  className="mt-1 font-mono"
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Cole o token aqui"
                />
              </div>

              <div className="rounded-md border p-3 text-sm text-muted-foreground">
                Este pixel dispara em <span className="font-medium text-foreground">todas as páginas</span> do site.
              </div>


              <div className="flex items-center gap-2">
                <Switch
                  id="enabled"
                  checked={form.enabled}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, enabled: v }))}
                />
                <Label htmlFor="enabled">Ativo</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Token-only dialog */}
        <Dialog open={tokenDialog.open} onOpenChange={(open) => setTokenDialog((s) => ({ ...s, open }))}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Atualizar API Token</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Pixel: <span className="font-medium">{tokenDialog.pixelLabel}</span>
              </p>
              <Input
                type="password"
                placeholder="Cole o novo token"
                value={tokenValue}
                onChange={(e) => setTokenValue(e.target.value)}
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Deixar vazio e salvar remove o token (server-side tracking pausa).
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setTokenDialog({ open: false, id: null, pixelLabel: "" })}>
                Cancelar
              </Button>
              <Button onClick={saveTokenOnly}>Salvar token</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
