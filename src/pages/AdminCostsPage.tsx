import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Image as ImageIcon, Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { fetchAdminProductsAll } from "@/lib/adminProducts";

/** Produtos de calçado esportivo não fazem mais parte do catálogo — ocultos da lista. */
const SNEAKER_RX = /(sneaker|t[êe]nis|zapatilla|shoe|chonta|vomero|cloud\s*6|cloudrunner|cloudsurfer|air\s*force|dunk|samba|gazelle|pegasus|v2k|shox)/i;

const isSneaker = (row: any) =>
  SNEAKER_RX.test(String(row?.product_title || row?.name || ""));

const PWD_KEY = "orders-admin-pwd";

async function call(pwd: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("accounting-admin", {
    body, headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);

export default function AdminCostsPage() {
  const pwd = typeof window !== "undefined" ? sessionStorage.getItem(PWD_KEY) || "" : "";
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ product_id: "", product_title: "", cost: "" });
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [images, setImages] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!pwd) return;
    setLoading(true);
    try {
      const r = await call(pwd, { action: "list_costs" });
      setRows((r.costs || []).filter((c: any) => !isSneaker(c)));
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [pwd]);

  useEffect(() => { load(); }, [load]);

  // Foto de cada produto: casa pelo handle (admin:<handle>) ou pelo título.
  useEffect(() => {
    fetchAdminProductsAll().then((list) => {
      const map: Record<string, string> = {};
      for (const p of list) {
        const img = p.images?.[0];
        if (!img) continue;
        map[`admin:${p.handle}`] = img;
        map[p.title.trim().toLowerCase()] = img;
      }
      setImages(map);
    });
  }, []);

  const imageFor = (row: any) =>
    String(row.image_url || "") ||
    images[String(row.product_id || "")] ||
    images[String(row.product_title || row.name || "").trim().toLowerCase()] ||
    "";

  const save = async () => {
    if (!form.product_id && !form.product_title) return toast.error("Informe o produto");
    try {
      await call(pwd, {
        action: "upsert_cost",
        product_id: form.product_id || undefined,
        product_title: form.product_title,
        cost: Number(form.cost),
      });
      toast.success("Custo salvo");
      setForm({ product_id: "", product_title: "", cost: "" });
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const saveInline = async (row: any) => {
    const val = edits[row.product_id || row.sku];
    if (val == null || val === "") return;
    try {
      await call(pwd, {
        action: "upsert_cost",
        product_id: row.product_id || undefined,
        sku: row.product_id ? undefined : row.sku,
        product_title: row.product_title || row.name,
        cost: Number(val),
      });
      toast.success("Custo atualizado");
      setEdits((s) => { const n = { ...s }; delete n[row.product_id || row.sku]; return n; });
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const remove = async (row: any) => {
    if (!confirm(`Remover custo de ${row.product_title || row.name || row.sku}?`)) return;
    try {
      await call(pwd, {
        action: "delete_cost",
        product_id: row.product_id || undefined,
        sku: row.product_id ? undefined : row.sku,
      });
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const syncImages = async () => {
    try {
      setLoading(true);
      const r = await call(pwd, { action: "sync_cost_images" });
      toast.success(`Fotos: ${r.filled} de ${r.scanned} produtos atualizados`);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const syncWhop = async () => {
    try {
      setLoading(true);
      const r = await call(pwd, { action: "sync_costs_from_whop" });
      toast.success(`Whop: ${r.created} novos, ${r.updated} atualizados`);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-2 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold">Custo dos Produtos</h1>
          <p className="text-xs text-muted-foreground">
            Custo unitário por produto — usado no cálculo de lucro da contabilidade.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={syncImages} disabled={loading} className="h-8 text-xs">
            {loading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5 mr-1.5" />}
            Puxar fotos
          </Button>
          <Button size="sm" variant="outline" onClick={syncWhop} disabled={loading} className="h-8 text-xs">
            {loading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
            Puxar produtos da Whop
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Product ID</Label>
              <Input value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                placeholder="whop:prod_xxx" className="h-9 text-xs font-mono" />
            </div>
            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Nome do produto</Label>
              <Input value={form.product_title} onChange={(e) => setForm({ ...form, product_title: e.target.value })}
                className="h-9 text-xs" />
            </div>
            <div>
              <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Custo unitário (USD)</Label>
              <Input type="number" step="0.01" value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                placeholder="0.00" className="h-9 text-xs" />
            </div>
            <Button onClick={save} className="h-9 text-xs font-semibold">
              <Plus className="w-4 h-4 mr-1" /> Salvar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left px-3 py-2">Produto</th>
                <th className="text-left px-3 py-2">Product ID / SKU</th>
                <th className="text-right px-3 py-2">Custo</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">Nenhum custo cadastrado</td></tr>
              )}
              {rows.map((c) => {
                const key = c.product_id || c.sku;
                const val = edits[key] != null ? edits[key] : String(c.cost ?? "");
                return (
                  <tr key={key} className="border-b border-border/50">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 rounded bg-muted overflow-hidden shrink-0">
                          {imageFor(c) ? (
                            <img src={imageFor(c)} alt={c.product_title || c.name || ""} loading="lazy"
                              className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <span className="truncate">{c.product_title || c.name || "—"}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 font-mono text-[10px] text-muted-foreground">{key}</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1 justify-end">
                        <Input type="number" step="0.01" value={val}
                          onChange={(e) => setEdits((s) => ({ ...s, [key]: e.target.value }))}
                          className="h-7 w-24 text-xs text-right font-mono" />
                        {edits[key] != null && edits[key] !== "" && (
                          <button onClick={() => saveInline(c)} className="text-emerald-500 font-semibold px-1.5">✓</button>
                        )}
                        {edits[key] == null && (
                          <span className="text-muted-foreground w-16 text-right">{money(Number(c.cost))}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={() => remove(c)} className="text-muted-foreground hover:text-rose-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
