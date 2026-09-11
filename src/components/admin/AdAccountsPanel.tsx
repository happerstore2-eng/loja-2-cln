import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, RefreshCw, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";

type AdAccount = {
  id: string;
  platform: "facebook" | "tiktok";
  label: string;
  account_id: string;
  currency: string;
  store_id: string;
  enabled: boolean;
  last_sync_at: string | null;
  last_error: string | null;
};

async function call(pwd: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke("accounting-admin", {
    body, headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

export default function AdAccountsPanel({ pwd, onSynced }: { pwd: string; onSynced?: () => void }) {
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [form, setForm] = useState({ platform: "facebook", label: "", account_id: "", access_token: "" });

  const load = useCallback(async () => {
    if (!pwd) return;
    setLoading(true);
    try {
      const r = await call(pwd, { action: "list_ad_accounts" });
      setAccounts(r.accounts || []);
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }, [pwd]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!form.account_id.trim() || !form.access_token.trim()) return toast.error("Informe o ID da conta e o token");
    try {
      setLoading(true);
      await call(pwd, { action: "upsert_ad_account", ...form });
      toast.success("Conta conectada");
      setForm({ platform: form.platform, label: "", account_id: "", access_token: "" });
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const remove = async (a: AdAccount) => {
    if (!confirm(`Remover a conexão ${a.label || a.account_id}?`)) return;
    try { await call(pwd, { action: "delete_ad_account", id: a.id }); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  const syncNow = async () => {
    try {
      setSyncing(true);
      const r = await call(pwd, { action: "sync_ad_spend", days: 7 });
      const errs = (r.results || []).filter((x: any) => x.error);
      if (errs.length) toast.error(errs.map((x: any) => `${x.account}: ${x.error}`).join(" · "));
      else toast.success("Gasto atualizado a partir das plataformas");
      load(); onSynced?.();
    } catch (e: any) { toast.error(e.message); }
    finally { setSyncing(false); }
  };

  return (
    <div className="space-y-3">
      <Card className="bg-card border-border">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <p className="text-[11px] text-muted-foreground max-w-xl">
              Conecte suas contas de anúncio para o gasto entrar sozinho na contabilidade (atualiza a cada 15 minutos).
              <br />• <b>Meta/Facebook</b>: pegue o ID da conta (act_xxxxxxxx) e um token de acesso com permissão de leitura de anúncios em{" "}
              <a className="text-emerald-400 underline" href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noreferrer">developers.facebook.com</a>.
              <br />• <b>TikTok Ads</b>: pegue o ID do anunciante e o token de acesso em{" "}
              <a className="text-emerald-400 underline" href="https://business-api.tiktok.com/portal" target="_blank" rel="noreferrer">business-api.tiktok.com/portal</a>.
            </p>
            <Button size="sm" onClick={syncNow} disabled={syncing || accounts.length === 0}
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold h-8 text-xs">
              {syncing ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
              Atualizar agora
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 items-end">
            <div>
              <Label className="text-[10px] uppercase text-muted-foreground tracking-wider">Plataforma</Label>
              <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="facebook">Facebook / Meta Ads</SelectItem>
                  <SelectItem value="tiktok">TikTok Ads</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-[10px] uppercase text-muted-foreground tracking-wider">Apelido</Label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Conta principal" className="h-9 text-xs" />
            </div>
            <div>
              <Label className="text-[10px] uppercase text-muted-foreground tracking-wider">ID da conta</Label>
              <Input value={form.account_id} onChange={(e) => setForm({ ...form, account_id: e.target.value })}
                placeholder={form.platform === "facebook" ? "act_1234567890" : "7123456789012345678"}
                className="h-9 text-xs font-mono" />
            </div>
            <div>
              <Label className="text-[10px] uppercase text-muted-foreground tracking-wider">Token de acesso</Label>
              <Input type="password" value={form.access_token} onChange={(e) => setForm({ ...form, access_token: e.target.value })}
                placeholder="••••••••" className="h-9 text-xs font-mono" />
            </div>
            <Button onClick={save} disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 text-black font-semibold h-9">
              <Plus className="w-4 h-4 mr-1" /> Conectar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="text-muted-foreground text-[10px] uppercase tracking-wider border-b border-border">
              <tr>
                <th className="p-3 text-left">Plataforma</th>
                <th className="p-3 text-left">Conta</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Última atualização</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id} className="border-b border-border/60">
                  <td className="p-3 capitalize">{a.platform === "facebook" ? "Meta Ads" : "TikTok Ads"}</td>
                  <td className="p-3">
                    <div>{a.label || "—"}</div>
                    <div className="text-[11px] text-muted-foreground font-mono">{a.account_id}</div>
                  </td>
                  <td className="p-3">
                    {a.last_error ? (
                      <span className="inline-flex items-center gap-1 text-amber-400 text-xs">
                        <AlertTriangle className="w-3.5 h-3.5" /> {a.last_error.slice(0, 60)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-400 text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Conectada
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {a.last_sync_at ? new Date(a.last_sync_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—"}
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => remove(a)} className="text-muted-foreground hover:text-rose-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-sm">Nenhuma conta conectada ainda</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
