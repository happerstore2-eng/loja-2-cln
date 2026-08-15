import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { EyeOff, Plus, RefreshCw, Save, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APP_ROUTE_META } from "@/lib/routeMeta";
import { usePageCloakStore, type PageCloak } from "@/stores/pageCloakStore";

const isSelectable = (path: string) =>
  !path.startsWith("/admin") && !path.includes(":") && !path.includes("*");

const AdminPageCloakPage = () => {
  const cloaks = usePageCloakStore((s) => s.cloaks);
  const loaded = usePageCloakStore((s) => s.loaded);
  const refresh = usePageCloakStore((s) => s.refresh);
  const save = usePageCloakStore((s) => s.save);

  const [draft, setDraft] = useState<PageCloak[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);
  useEffect(() => {
    if (loaded) setDraft(cloaks);
  }, [loaded, cloaks]);

  const options = useMemo(
    () => APP_ROUTE_META.filter((r) => isSelectable(r.path)).sort((a, b) => a.label.localeCompare(b.label)),
    []
  );

  const update = (i: number, patch: Partial<PageCloak>) =>
    setDraft((d) => d.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));

  const handleSave = async (next?: PageCloak[]) => {
    const payload = (next ?? draft).filter((c) => c.source && c.target);
    setSaving(true);
    await save(payload);
    setSaving(false);
    toast.success("Cloaker de páginas salvo");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <EyeOff className="h-5 w-5" /> Cloaker de Páginas
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Quando ativado, a URL de origem continua a mesma, mas a página exibida passa a ser
            integralmente a da página de destino (todos os elementos, preços e conteúdo).
            Ao desativar, a página original volta.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refresh()}>
            <RefreshCw className="h-4 w-4 mr-1.5" /> Atualizar
          </Button>
          <Button size="sm" disabled={saving} onClick={() => handleSave()}>
            <Save className="h-4 w-4 mr-1.5" /> Salvar
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Regras</CardTitle>
            <CardDescription>Uma regra por página de origem.</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setDraft((d) => [...d, { source: "/panthari-bag", target: "/chanel-25-mini", enabled: false }])
            }
          >
            <Plus className="h-4 w-4 mr-1.5" /> Nova regra
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {draft.length === 0 && (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Nenhuma regra criada. Clique em "Nova regra" para começar.
            </p>
          )}

          {draft.map((c, i) => (
            <div
              key={i}
              className="rounded-lg border p-4 grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end"
            >
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wide text-muted-foreground">
                  Página de origem
                </label>
                <Select value={c.source} onValueChange={(v) => update(i, { source: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {options.map((o) => (
                      <SelectItem key={o.path} value={o.path}>
                        {o.label} — {o.path}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wide text-muted-foreground">
                  Mostrar esta página quando ativo
                </label>
                <Select value={c.target} onValueChange={(v) => update(i, { target: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {options.map((o) => (
                      <SelectItem key={o.path} value={o.path}>
                        {o.label} — {o.path}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 pb-1">
                <Switch
                  checked={c.enabled}
                  onCheckedChange={(v) => {
                    const next = draft.map((x, idx) => (idx === i ? { ...x, enabled: v } : x));
                    setDraft(next);
                    handleSave(next);
                  }}
                />
                <Badge variant={c.enabled ? "default" : "secondary"}>
                  {c.enabled ? "Ativo" : "Inativo"}
                </Badge>
              </div>

              <div className="flex items-center gap-1 pb-1">
                <Button variant="ghost" size="icon" asChild title="Abrir página">
                  <a href={c.source} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const next = draft.filter((_, idx) => idx !== i);
                    setDraft(next);
                    handleSave(next);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPageCloakPage;
