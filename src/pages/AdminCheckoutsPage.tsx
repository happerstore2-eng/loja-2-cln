import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { LUXURY_PRODUCT_KEYS, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { useCheckoutRotation } from '@/stores/checkoutRotationStore';
import { Loader2, Trash2, Check, Pencil, Plus, Clock, GripVertical } from 'lucide-react';


type Config = {
  id: string;
  name: string;
  domain: string;
  variants: Record<string, string>;
  is_active: boolean;
  created_at: string;
};

const PASSWORD_KEY = 'checkout-admin-pwd';

async function callAdmin(password: string, body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('checkout-admin', {
    body,
    headers: { 'x-admin-password': password },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return data as any;
}

export default function AdminCheckoutsPage() {
  const [password, setPassword] = useState<string>(() => sessionStorage.getItem(PASSWORD_KEY) || '');
  const [authed, setAuthed] = useState(false);
  const [pwdInput, setPwdInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [configs, setConfigs] = useState<Config[]>([]);
  const [editing, setEditing] = useState<Partial<Config> | null>(null);
  const rotation = useCheckoutRotation();

  // Expose the currently active config id so the header ticker can pick the next one.
  useEffect(() => {
    const active = configs.find((c) => c.is_active);
    (window as any).__panthariActiveCheckoutId = active?.id ?? null;
  }, [configs]);


  useEffect(() => {
    if (password) verifyAndLoad(password);
  }, []); // eslint-disable-line

  async function verifyAndLoad(pwd: string) {
    setLoading(true);
    try {
      await callAdmin(pwd, { action: 'verify' });
      sessionStorage.setItem(PASSWORD_KEY, pwd);
      setPassword(pwd);
      setAuthed(true);
      await refresh(pwd);
    } catch (e: any) {
      toast.error('Senha incorreta');
      sessionStorage.removeItem(PASSWORD_KEY);
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  }

  async function refresh(pwd = password) {
    const res = await callAdmin(pwd, { action: 'list' });
    setConfigs(res.configs || []);
  }

  async function handleActivate(id: string) {
    setLoading(true);
    try {
      await callAdmin(password, { action: 'activate', id });
      invalidateLuxuryCheckoutCache();
      await refresh();
      toast.success('Checkout ativado');
    } catch (e: any) {
      toast.error(e.message);
    } finally { setLoading(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Excluir esta configuração?')) return;
    setLoading(true);
    try {
      await callAdmin(password, { action: 'delete', id });
      await refresh();
      toast.success('Excluído');
    } catch (e: any) {
      toast.error(e.message);
    } finally { setLoading(false); }
  }

  async function handleSave() {
    if (!editing) return;
    if (!editing.name || !editing.domain) {
      toast.error('Nome e domínio obrigatórios');
      return;
    }
    setLoading(true);
    try {
      await callAdmin(password, {
        action: 'save',
        id: editing.id,
        name: editing.name,
        domain: editing.domain,
        variants: editing.variants || {},
      });
      invalidateLuxuryCheckoutCache();
      await refresh();
      setEditing(null);
      toast.success('Salvo');
    } catch (e: any) {
      toast.error(e.message);
    } finally { setLoading(false); }
  }

  function startNew() {
    setEditing({
      name: '',
      domain: '',
      variants: Object.fromEntries(LUXURY_PRODUCT_KEYS.map(p => [p.key, ''])),
    });
  }

  function startEdit(c: Config) {
    setEditing({
      ...c,
      variants: { ...Object.fromEntries(LUXURY_PRODUCT_KEYS.map(p => [p.key, ''])), ...c.variants },
    });
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="w-full max-w-sm">
          <CardHeader><CardTitle>Admin Checkouts</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Senha</Label>
              <Input
                type="password"
                value={pwdInput}
                onChange={(e) => setPwdInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && verifyAndLoad(pwdInput)}
                autoFocus
              />
            </div>
            <Button className="w-full" onClick={() => verifyAndLoad(pwdInput)} disabled={loading || !pwdInput}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Entrar'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Checkouts (Bolsas de Luxo)</h1>
            <p className="text-sm text-muted-foreground">Gerencie domínio e IDs de variante. Ative um para aplicar em todas as páginas.</p>
          </div>
          <Button onClick={startNew}><Plus className="w-4 h-4 mr-2" />Novo checkout</Button>
        </div>

        {editing && (
          <Card>
            <CardHeader><CardTitle>{editing.id ? 'Editar' : 'Novo'} checkout</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nome (interno)</Label>
                  <Input
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Ex: Loja Panthari US v2"
                  />
                </div>
                <div>
                  <Label>Domínio (sem https)</Label>
                  <Input
                    value={editing.domain || ''}
                    onChange={(e) => setEditing({ ...editing, domain: e.target.value })}
                    placeholder="pantharioficialus.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Variant IDs por produto</Label>
                {LUXURY_PRODUCT_KEYS.map((p) => (
                  <div key={p.key} className="grid grid-cols-[200px_1fr] gap-3 items-center">
                    <span className="text-sm">{p.label}</span>
                    <Input
                      value={(editing.variants as any)?.[p.key] || ''}
                      onChange={(e) => setEditing({
                        ...editing,
                        variants: { ...(editing.variants || {}), [p.key]: e.target.value.trim() },
                      })}
                      placeholder="Ex: 59638507339857"
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={loading}>Salvar</Button>
                <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {configs.length === 0 && !editing && (
            <p className="text-muted-foreground text-sm">Nenhum checkout salvo. Clique em "Novo checkout".</p>
          )}
          {configs.map((c) => (
            <Card key={c.id} className={c.is_active ? 'border-primary border-2' : ''}>
              <CardContent className="pt-6 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{c.name}</h3>
                    {c.is_active && <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded">ATIVO</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">{c.domain}</p>
                  <div className="text-xs mt-2 space-y-0.5">
                    {LUXURY_PRODUCT_KEYS.map(p => (
                      <div key={p.key}>
                        <span className="text-muted-foreground">{p.label}:</span>{' '}
                        <span className="font-mono">{c.variants?.[p.key] || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!c.is_active && (
                    <Button size="sm" onClick={() => handleActivate(c.id)} disabled={loading}>
                      <Check className="w-4 h-4 mr-1" />Ativar
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => startEdit(c)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(c.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
