import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAdminPwd } from "@/lib/adminAuth";
import type { AdminProduct } from "@/lib/adminProducts";
import { REVIEW_PRODUCTS } from "@/lib/reviewProducts";
import { Loader2, Plus, Trash2, Pencil, ExternalLink, X, ImagePlus } from "lucide-react";

type Draft = Partial<AdminProduct> & { images: string[] };

const emptyDraft = (): Draft => ({
  title: "",
  handle: "",
  vendor: "",
  description: "",
  price: 0,
  compare_at: null,
  cost: null,
  images: [],
  review_slot_key: null,
  show_on_home: true,
  sort_order: 0,
});

function slugifyProductHandle(value: string) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

function getDraftReviewKey(draft: Draft) {
  return draft.review_slot_key || draft.handle || slugifyProductHandle(draft.title || "") || "handle-do-produto";
}

async function call(action: string, extra: Record<string, unknown> = {}) {
  const pwd = getAdminPwd();
  const { data, error } = await supabase.functions.invoke("admin-products", {
    body: { action, ...extra },
    headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

export default function AdminProductsPage() {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [newImage, setNewImage] = useState("");

  async function refresh() {
    try {
      setLoading(true);
      const res = await call("list");
      setProducts(res.products || []);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function save() {
    if (!draft) return;
    if (!draft.title?.trim()) return toast.error("Título obrigatório");
    try {
      setLoading(true);
      await call("upsert", { product: draft });
      toast.success(draft.id ? "Atualizado" : "Criado");
      setDraft(null);
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Excluir este produto?")) return;
    try {
      setLoading(true);
      await call("delete", { id });
      toast.success("Excluído");
      await refresh();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Produtos</h2>
          <p className="text-xs text-muted-foreground">
            Criados aqui aparecem na home e viram uma página <code>/shop/[handle]</code>.
          </p>
        </div>
        <Button size="sm" onClick={() => setDraft(emptyDraft())}>
          <Plus className="w-4 h-4 mr-1.5" /> Novo produto
        </Button>
      </div>

      {loading && !draft ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : products.length === 0 && !draft ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          Nenhum produto criado ainda.
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <Card key={p.id} className="p-3 flex gap-3">
              <div className="w-20 h-20 bg-muted rounded overflow-hidden shrink-0">
                {p.images[0] ? (
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="w-full h-full object-cover"
                  />
                ) : null}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{p.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      /shop/{p.handle}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <a
                      href={`/shop/${p.handle}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded hover:bg-muted"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => setDraft({ ...p, images: p.images || [] })}
                      className="p-1.5 rounded hover:bg-muted"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => remove(p.id)}
                      className="p-1.5 rounded hover:bg-muted text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-xs mt-1">
                  <span className="font-semibold">${p.price.toFixed(2)}</span>
                  {p.compare_at ? (
                    <span className="text-muted-foreground line-through ml-1.5">
                      ${p.compare_at.toFixed(2)}
                    </span>
                  ) : null}
                  {p.cost != null && (
                    <span className="text-muted-foreground ml-2">
                      cost ${p.cost.toFixed(2)}
                    </span>
                  )}
                </div>
                <div className="flex gap-1 mt-1">
                  {!p.show_on_home && (
                    <span className="text-[9px] px-1 rounded bg-muted uppercase">
                      hidden
                    </span>
                  )}
                  {p.review_slot_key && (
                    <span className="text-[9px] px-1 rounded bg-muted uppercase">
                      reviews: {p.review_slot_key}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {draft && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">
              {draft.id ? "Editar produto" : "Novo produto"}
            </h3>
            <button
              onClick={() => setDraft(null)}
              className="p-1 rounded hover:bg-muted"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Título *</Label>
              <Input
                value={draft.title || ""}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">Handle (URL /shop/xxx)</Label>
              <Input
                value={draft.handle || ""}
                placeholder="auto do título"
                onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">Marca</Label>
              <Input
                value={draft.vendor || ""}
                onChange={(e) => setDraft({ ...draft, vendor: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">Ordem (menor = primeiro)</Label>
              <Input
                type="number"
                value={draft.sort_order ?? 0}
                onChange={(e) =>
                  setDraft({ ...draft, sort_order: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Preço (USD) *</Label>
              <Input
                type="number"
                step="0.01"
                value={draft.price ?? 0}
                onChange={(e) =>
                  setDraft({ ...draft, price: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Preço "de" / compare-at</Label>
              <Input
                type="number"
                step="0.01"
                value={draft.compare_at ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    compare_at: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Custo (COGS) — informativo</Label>
              <Input
                type="number"
                step="0.01"
                value={draft.cost ?? ""}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    cost: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Slot de reviews</Label>
              <Select
                value={draft.review_slot_key || "__own"}
                onValueChange={(v) =>
                  setDraft({ ...draft, review_slot_key: v === "__own" ? null : v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Próprio do produto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__own">Próprio do produto</SelectItem>
                  {REVIEW_PRODUCTS.map((r) => (
                    <SelectItem key={r.key} value={r.key}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs">Descrição</Label>
            <Textarea
              rows={4}
              value={draft.description || ""}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </div>

          <div>
            <Label className="text-xs">Imagens (URLs)</Label>
            <div className="grid grid-cols-4 gap-2 mt-1">
              {draft.images.map((url, i) => (
                <div key={i} className="relative aspect-square bg-muted rounded overflow-hidden">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    className="absolute top-1 right-1 bg-black/70 text-white rounded p-0.5"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        images: draft.images.filter((_, j) => j !== i),
                      })
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="https://…/image.jpg"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!newImage.trim()) return;
                  setDraft({ ...draft, images: [...draft.images, newImage.trim()] });
                  setNewImage("");
                }}
              >
                <ImagePlus className="w-4 h-4 mr-1" /> Adicionar
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              checked={draft.show_on_home !== false}
              onCheckedChange={(v) => setDraft({ ...draft, show_on_home: v })}
            />
            <span className="text-xs">Exibir na home</span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDraft(null)}>
              Cancelar
            </Button>
            <Button onClick={save} disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              Salvar
            </Button>
          </div>

          <p className="text-[11px] text-muted-foreground pt-2 border-t">
            💡 O checkout do produto usa a <strong>rotação global</strong>{" "}
            configurada em <code>/admin/checkouts</code>. Para que este produto
            tenha um variant_id próprio, adicione a chave{" "}
            <code>{draft.handle || "handle-do-produto"}</code> no JSON de variants
            do checkout ativo. As reviews aparecem em <code>/admin/reviews</code>{" "}
            com a chave <code>{getDraftReviewKey(draft)}</code>.
          </p>
        </Card>
      )}
    </div>
  );
}
