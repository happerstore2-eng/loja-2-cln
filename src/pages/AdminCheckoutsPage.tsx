import { useEffect, useState } from 'react';
import { YSL_HEELS_UK_CHECKOUT_KEYS } from "@/lib/yslHeelsUkOffer";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { LUXURY_PRODUCT_KEYS, invalidateLuxuryCheckoutCache, splitVariantIds, rotateVariantId } from '@/lib/luxuryCheckout';
import { KIDS_LASER_TAG_OFFER } from '@/lib/kidsLaserTagOffer';
import laserTagPhoto from '@/assets/kids-laser-tag/hero-chatgpt-b.png.asset.json';
import { BLUE_HALO_BIRD_WATCH_OFFER } from '@/lib/blueHaloBirdWatchOffer';
import { FAMILY_GAME_PROJECTOR_HANDLE, PROJECTOR_CHECKOUT_PRODUCTS } from '@/lib/familyGameProjectorOffer';
import { BEE_CHECKOUT_PRODUCTS, TODDLER_BEE_HANDLE } from '@/lib/toddlerBeeFloorProjectorOffer';
import birdWatchPhoto from '@/assets/blue-halo-bird-watch/blue-halo-bird-watch-3.jpg';
import { LUXURY_BAGS } from '@/lib/luxuryBagsCatalog';
import { GLIDER_CHECKOUT_PRODUCTS } from '@/lib/gravityGliderOffers';
import { CHANEL_CHECKOUT_UPSELLS } from '@/lib/chanelCheckoutUpsells';
import { FLYBALL_OFFER } from '@/lib/flyballOffer';
import { EILIK_COLORS, EILIK_OFFER, formatEilikPrice } from '@/lib/eilikOffer';
import eilikBluePhoto from '@/assets/eilik/blue-main.png.asset.json';
import eilikPinkPhoto from '@/assets/eilik/pink-main.png.asset.json';
import { NINJA_COOKER_OFFER } from '@/lib/ninjaCookerOffer';
import ninjaCookerPhoto from '@/assets/ninja-cooker/bundle.jpg.asset.json';
import { RODENT_REPELLENT_OFFER } from '@/lib/rodentRepellentOffer';
import rodentRepellentPhoto from '@/assets/rodent-repellent/photo-1.jpg.asset.json';
import { BACK_BRACE_OFFER, BACK_BRACE_SIZES } from '@/lib/backBraceOffer';
import backBracePhoto from '@/assets/back-brace/brace-1.jpg.asset.json';
import { BALCONY_LIGHTS_CHECKOUT_KEYS } from '@/lib/balconyLightsOffer';
import balconyLightsPhoto from '@/assets/balcony-lights/balcony-main.jpg.asset.json';
import { CLOUDMAX_BOGO_PRICE, CLOUDMAX_CHECKOUT_KEYS } from '@/lib/cloudMaxOffer';
import cloudMaxWhitePhoto from '@/assets/cloudmax-uk/white-1.avif.asset.json';
import cloudMaxPinkPhoto from '@/assets/cloudmax-uk/pink-3.avif.asset.json';
import cloudMaxBlackPhoto from '@/assets/cloudmax-uk/black-1.avif.asset.json';
import cloudMaxBlackWhitePhoto from '@/assets/cloudmax-uk/blackwhite-1.avif.asset.json';
import cloudtiltBlackIvoryPhoto from '@/assets/cloudmax-uk/cloudtilt-black-ivory-1.avif.asset.json';
import cloudtiltEclipseBlackPhoto from '@/assets/cloudmax-uk/cloudtilt-eclipse-black-1.avif.asset.json';

const CLOUDMAX_PHOTOS: Record<string, string> = {
  'cloudmax-uk-white': cloudMaxWhitePhoto.url,
  'cloudmax-uk-pink': cloudMaxPinkPhoto.url,
  'cloudmax-uk-black': cloudMaxBlackPhoto.url,
  'cloudmax-uk-black-white': cloudMaxBlackWhitePhoto.url,
  'cloudmax-uk-cloudtilt-black-ivory': cloudtiltBlackIvoryPhoto.url,
  'cloudmax-uk-cloudtilt-eclipse-black': cloudtiltEclipseBlackPhoto.url,
};
const isCloudMaxKey = (key?: string) => !!key && CLOUDMAX_CHECKOUT_KEYS.some((k) => k.key === key);
import { CHANEL_JAPAN_OFFER, formatChanelYen } from '@/lib/chanelJapanOffer';
import { CHANEL_STUDIO_UK_OFFER, formatStudioUkPounds } from '@/lib/chanelStudioUkOffer';
import chanelStudioUkPhoto from '@/assets/chanel-mini-white/bag-306.png.asset.json';
import chanelJapanPhoto from '@/assets/chanel25black/bag-main.png.asset.json';
import flyballPhoto from '@/assets/flyball/three-colors.png.asset.json';
import { gliderAssets, gliderGallery } from '@/assets/gravity-glider';
import earringsKitPhoto from '@/assets/earrings-kit/open.png.asset.json';
import jblBluePhoto from '@/assets/jbl/blue-1.jpg';
import celluliftPhoto from '@/assets/cellulift/product-main.png';
import jblBlackPhoto from '@/assets/jbl/black-1.jpg';
import jblWhitePhoto from '@/assets/jbl/white-1.jpg';
import watchBlackPhoto from '@/assets/watch-d2/black-front.jpg';
import watchWhitePhoto from '@/assets/watch-d2/gold-front.jpg';
import { useCheckoutRotation } from '@/stores/checkoutRotationStore';
import { useCloakerStore } from '@/stores/cloakerStore';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, Trash2, Check, Pencil, Plus, Clock, GripVertical, ShieldOff } from 'lucide-react';


type Config = {
  id: string;
  name: string;
  domain: string;
  variants: Record<string, string>;
  is_active: boolean;
  created_at: string;
};

const PASSWORD_KEY = 'checkout-admin-pwd';

/** Foto do produto para cada chave de variante (bolsas estáticas + produtos do admin). */
function imageForKey(key: string, adminImages: Record<string, string>): string | undefined {
  if (key === KIDS_LASER_TAG_OFFER.key) return laserTagPhoto.url;
  if (key === BLUE_HALO_BIRD_WATCH_OFFER.key) return birdWatchPhoto;
  const projector = PROJECTOR_CHECKOUT_PRODUCTS.find((item) => item.key === key);
  if (projector) return projector.image;
  const bee = BEE_CHECKOUT_PRODUCTS.find((item) => item.key === key);
  if (bee) return bee.image;
  if (key === CHANEL_STUDIO_UK_OFFER.key) return chanelStudioUkPhoto.url;
  if (key === CHANEL_JAPAN_OFFER.key) return chanelJapanPhoto.url;
  if (key === FLYBALL_OFFER.key) return flyballPhoto.url;
  if (key === EILIK_COLORS[0].key) return eilikBluePhoto.url;
  if (key === EILIK_COLORS[1].key) return eilikPinkPhoto.url;
  if (key === NINJA_COOKER_OFFER.key) return ninjaCookerPhoto.url;
  if (key === RODENT_REPELLENT_OFFER.key) return rodentRepellentPhoto.url;
  if (BACK_BRACE_SIZES.some((s) => s.key === key)) return backBracePhoto.url;
  if (BALCONY_LIGHTS_CHECKOUT_KEYS.some((s) => s.key === key)) return balconyLightsPhoto.url;
  if (isCloudMaxKey(key)) return CLOUDMAX_PHOTOS[key.split(':')[0]];
  const chanelUpsell = CHANEL_CHECKOUT_UPSELLS.find((offer) => offer.key === key);
  if (chanelUpsell) return chanelUpsell.image;
  if (key === 'cellulift-pro' || key === 'cellulift-pro-jp') return celluliftPhoto;
  const glider = GLIDER_CHECKOUT_PRODUCTS.find((p) => p.key === key);
  if (glider) return glider.accessory ? gliderAssets[glider.accessory] : gliderGallery[glider.imageIndex ?? 0];
  if (key === 'chanel-gucci-earrings-kit') return earringsKitPhoto.url;
  if (key === 'jbl-boombox-4') return jblBluePhoto;
  if (key === 'jbl-boombox-4-black') return jblBlackPhoto;
  if (key === 'jbl-boombox-4-white') return jblWhitePhoto;
  if (key === 'watch-d2-black' || key === 'watch-d2-black-duo') return watchBlackPhoto;
  if (key === 'watch-d2-white' || key === 'watch-d2-white-duo') return watchWhitePhoto;
  if (adminImages[key]) return adminImages[key];
  const handle = key.replace(/^admin:/, '');
  if (adminImages[`admin:${handle}`]) return adminImages[`admin:${handle}`];
  const base = handle.split(':')[0];
  const exact = LUXURY_BAGS.find((b) => b.key === base);
  if (exact) return exact.image;
  const partial = LUXURY_BAGS
    .filter((b) => base.startsWith(b.key) || b.key.startsWith(base))
    .sort((a, b) => b.key.length - a.key.length)[0];
  return partial?.image;
}

function priceForKey(key: string, adminPrices: Record<string, number>): number | undefined {
  if (key === KIDS_LASER_TAG_OFFER.key) return KIDS_LASER_TAG_OFFER.price;
  if (key === BLUE_HALO_BIRD_WATCH_OFFER.key) return BLUE_HALO_BIRD_WATCH_OFFER.price;
  const projector = PROJECTOR_CHECKOUT_PRODUCTS.find((item) => item.key === key);
  if (projector) return projector.price;
  const bee = BEE_CHECKOUT_PRODUCTS.find((item) => item.key === key);
  if (bee) return bee.price;
  if (key === CHANEL_STUDIO_UK_OFFER.key) return CHANEL_STUDIO_UK_OFFER.price;
  if (key === CHANEL_JAPAN_OFFER.key) return CHANEL_JAPAN_OFFER.price;
  if (key === FLYBALL_OFFER.key) return FLYBALL_OFFER.price;
  if (EILIK_COLORS.some((c) => c.key === key)) return EILIK_OFFER.price;
  if (key === NINJA_COOKER_OFFER.key) return NINJA_COOKER_OFFER.price;
  if (key === RODENT_REPELLENT_OFFER.key) return RODENT_REPELLENT_OFFER.price;
  if (BACK_BRACE_SIZES.some((s) => s.key === key)) return BACK_BRACE_OFFER.price;
  const balcony = BALCONY_LIGHTS_CHECKOUT_KEYS.find((s) => s.key === key);
  if (balcony) return balcony.unitPrice;
  if (isCloudMaxKey(key)) return CLOUDMAX_BOGO_PRICE;
  const chanelUpsell = CHANEL_CHECKOUT_UPSELLS.find((offer) => offer.key === key);
  if (chanelUpsell) return chanelUpsell.price;
  if (key === 'cellulift-pro') return 89;
  if (key === 'cellulift-pro-jp') return 12500;
  const glider = GLIDER_CHECKOUT_PRODUCTS.find((p) => p.key === key);
  if (glider) return glider.price;
  if (key === 'chanel-gucci-earrings-kit') return 99;
  if (['jbl-boombox-4', 'jbl-boombox-4-black', 'jbl-boombox-4-white'].includes(key)) return 189;
  if (key === 'watch-d2-black' || key === 'watch-d2-white') return 149;
  if (key === 'watch-d2-black-duo' || key === 'watch-d2-white-duo') return 199;
  if (adminPrices[key] != null) return adminPrices[key];
  const handle = key.replace(/^admin:/, '');
  if (adminPrices[`admin:${handle}`] != null) return adminPrices[`admin:${handle}`];
  const base = handle.split(':')[0];
  const exact = LUXURY_BAGS.find((b) => b.key === base);
  if (exact) return exact.price;
  const partial = LUXURY_BAGS
    .filter((b) => base.startsWith(b.key) || b.key.startsWith(base))
    .sort((a, b) => b.key.length - a.key.length)[0];
  return partial?.price;
}

function almaBbLabel(handle: string): string | null {
  if (handle === 'louis-vuitton-alma-bb-bag') return 'LV Alma BB · Original (/s/)';
  const m = handle.match(/^lv-bb-ttk-(\d+)$/);
  return m ? `LV Alma BB #${m[1]} (/lv-bb-ttk-${m[1]})` : null;
}

/** Groups many keys of the same product behind one button that opens a side panel. */
function variantGroupOf(key: string): string | null {
  const k = key.replace(/^admin:/, '');
  if (k === 'louis-vuitton-alma-bb-bag' || /^lv-bb-ttk-\d+$/.test(k)) return 'LV Alma BB';
  if (k.startsWith('ysl-heels')) return 'YSL Heels';
  if (isCloudMaxKey(key)) return 'Cloud Max';
  if (k.startsWith('family-game-projector-gp-59')) return 'Family Game Projector GP-59';
  if (k.startsWith('toddler-bee-floor-projector-bp-69')) return 'Toddler Bee Floor Projector BP-69';
  return null;
}

function PriceTag({ price, productKey }: { price?: number; productKey?: string }) {
  if (price == null || !Number.isFinite(price)) return null;
  if (productKey && EILIK_COLORS.some((c) => c.key === productKey)) return <span className="text-xs font-semibold text-primary whitespace-nowrap">{formatEilikPrice(price, EILIK_OFFER.currency)}</span>;
  if (isCloudMaxKey(productKey)) return <span className="text-xs font-semibold text-primary whitespace-nowrap">£{price}</span>;
  if (productKey === CHANEL_STUDIO_UK_OFFER.key) return <span className="text-xs font-semibold text-primary whitespace-nowrap">{formatStudioUkPounds(price)}</span>;
  if (productKey === CHANEL_JAPAN_OFFER.key || productKey === 'cellulift-pro-jp') return <span className="text-xs font-semibold text-primary whitespace-nowrap">{formatChanelYen(price)}</span>;
  return <span className="text-xs font-semibold text-primary whitespace-nowrap">${price.toFixed(2).replace(/\.00$/, '')}</span>;
}

function ProductThumb({ src, label }: { src?: string; label: string }) {
  if (!src) {
    return <div className="w-10 h-10 rounded bg-muted shrink-0" aria-hidden />;
  }
  return (
    <img
      src={src}
      alt={label}
      loading="lazy"
      className="w-10 h-10 rounded object-contain bg-muted shrink-0"
    />
  );
}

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
  const [password] = useState<string>(() => sessionStorage.getItem(PASSWORD_KEY) || '');
  const [loading, setLoading] = useState(false);
  const [configs, setConfigs] = useState<Config[]>([]);
  const [editing, setEditing] = useState<Partial<Config> | null>(null);
  const [extraRows, setExtraRows] = useState<Record<string, number>>({});
  const rotation = useCheckoutRotation();
  const cloaker = useCloakerStore();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [adminKeys, setAdminKeys] = useState<{ key: string; label: string; image?: string; price?: number }[]>([]);
  const adminImages = Object.fromEntries(adminKeys.map((p) => [p.key, p.image || '']));
  const adminPrices = Object.fromEntries(adminKeys.filter((p) => p.price != null).map((p) => [p.key, p.price as number]));
  const YSL_SIZES = ['US5', 'US6', 'US7', 'US8', 'US9', 'US10', 'US11'];
  const YSL_SIZE_KEYS = [
    ...YSL_SIZES.map((s) => ({ key: `ysl-heels-bag:${s}`, label: `YSL Heels + Bag · ${s}` })),
    ...YSL_HEELS_UK_CHECKOUT_KEYS,
  ];
  // Bolsas estáticas já têm chave própria (ex.: `lv-neverfull-gm`). Ao cadastrá-las
  // em admin_products elas voltavam como `admin:lv-neverfull-gm`, duplicando o campo.
  const existingKeys = new Set([
    ...LUXURY_PRODUCT_KEYS.map((p) => p.key),
    ...YSL_SIZE_KEYS.map((p) => p.key),
  ]);
  const productKeys = [
    ...LUXURY_PRODUCT_KEYS,
    ...YSL_SIZE_KEYS,
    ...adminKeys.filter((p) => {
      const handle = p.key.replace(/^admin:/, '');
      // These projectors are sold as configured pack variants, not one admin handle.
      if (handle === FAMILY_GAME_PROJECTOR_HANDLE || handle === TODDLER_BEE_HANDLE) return false;
      return !existingKeys.has(handle) && !existingKeys.has(p.key);
    }),
  ].map((p) => ({ ...p, image: imageForKey(p.key, adminImages), price: priceForKey(p.key, adminPrices) }));


  useEffect(() => {
    supabase.functions.invoke('admin-products', {
      body: { action: 'list' },
      headers: { 'x-admin-password': password },
    }).then(({ data }) => {
      const products = ((data as any)?.products || []) as { handle: string; title: string; images?: string[]; price?: number | string }[];
      setAdminKeys(products.map((p) => ({
        key: `admin:${p.handle}`,
        label: almaBbLabel(p.handle) ?? `${p.title} (admin)`,
        image: Array.isArray(p.images) ? p.images[0] : undefined,
        price: p.price != null ? Number(p.price) : undefined,
      })));
    }).catch(() => {});
  }, [password]);

  useEffect(() => {
    const active = configs.find((c) => c.is_active);
    (window as any).__panthariActiveCheckoutId = active?.id ?? null;
  }, [configs]);

  useEffect(() => {
    if (password) refresh(password).catch(() => {});
  }, []); // eslint-disable-line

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
      variants: Object.fromEntries(productKeys.map(p => [p.key, ''])),
    });
  }

  function startEdit(c: Config) {
    setEditing({
      ...c,
      variants: { ...Object.fromEntries(productKeys.map(p => [p.key, ''])), ...c.variants },
    });
  }




  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Checkouts (Bolsas de Luxo)</h1>
          <p className="text-xs text-muted-foreground">Gerencie domínio, variantes e rotação automática.</p>
        </div>
        <Button size="sm" onClick={startNew}><Plus className="w-4 h-4 mr-2" />Novo checkout</Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="w-4 h-4" /> Rotação de checkout
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Modo automático</p>
              <p className="text-xs text-muted-foreground">
                {rotation.mode === 'auto'
                  ? `Troca o checkout ativo a cada ${rotation.intervalMinutes} min seguindo a ordem definida.`
                  : 'Você controla manualmente qual checkout está ativo.'}
              </p>
            </div>
            <Switch
              checked={rotation.mode === 'auto'}
              onCheckedChange={(v) => rotation.setMode(v ? 'auto' : 'manual')}
            />
          </div>

          {rotation.mode === 'auto' && (
            <>
              <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
                <div>
                  <Label className="text-xs">Intervalo (minutos)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={rotation.intervalMinutes}
                    onChange={(e) => rotation.setInterval(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <div className="text-xs text-muted-foreground pb-2">
                  próximos: {rotation.order.length || configs.length} slots
                </div>
              </div>

              <div>
                <Label className="text-xs">Ordem da rotação</Label>
                <p className="text-[11px] text-muted-foreground mb-2">Use os botões para reordenar. A rotação segue este ciclo.</p>
                <div className="space-y-1.5">
                  {(rotation.order.length ? rotation.order : configs.map((c) => c.id))
                    .map((id) => configs.find((c) => c.id === id))
                    .filter(Boolean)
                    .map((c, idx, arr) => (
                      <div key={c!.id} className="flex items-center gap-2 bg-muted/40 rounded px-2 py-1.5">
                        <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs flex-1 truncate">{idx + 1}. {c!.name}</span>
                        {c!.is_active && <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary text-primary-foreground">ATIVO</span>}
                        <Button size="sm" variant="ghost" className="h-6 px-1 text-[10px]"
                          disabled={idx === 0}
                          onClick={() => {
                            const order = arr.map((x) => x!.id);
                            [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
                            rotation.setOrder(order);
                          }}>↑</Button>
                        <Button size="sm" variant="ghost" className="h-6 px-1 text-[10px]"
                          disabled={idx === arr.length - 1}
                          onClick={() => {
                            const order = arr.map((x) => x!.id);
                            [order[idx + 1], order[idx]] = [order[idx], order[idx + 1]];
                            rotation.setOrder(order);
                          }}>↓</Button>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldOff className="w-4 h-4" /> Desktop cloaker
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Bloquear acessos desktop</p>
              <p className="text-xs text-muted-foreground">
                {cloaker.enabled
                  ? 'Ativo: usuários no computador veem apenas "Access not allowed."'
                  : 'Desativado: desktop pode navegar normalmente.'}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                As rotas /admin sempre são liberadas para você poder desativar.
              </p>
            </div>
            <Switch checked={cloaker.enabled} onCheckedChange={cloaker.setEnabled} />
          </div>
        </CardContent>
      </Card>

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
                <p className="text-[11px] text-muted-foreground">
                  Clique no + para adicionar sub-variantes do mesmo produto. Com mais de um ID,
                  o produto alterna automaticamente entre eles a cada 15 minutos.
                </p>
                {(() => { const renderRow = (p: (typeof productKeys)[number]) => {
                  const ids = splitVariantIds((editing.variants as any)?.[p.key]);
                  const extra = extraRows[p.key] || 0;
                  const base = ids.length ? ids : [''];
                  const list = [...base, ...Array(extra).fill('')];
                  const setIds = (next: string[]) => setEditing({
                    ...editing,
                    variants: {
                      ...(editing.variants || {}),
                      [p.key]: next.map((v) => v.trim()).filter(Boolean).join(','),
                    },
                  });
                  return (
                    <div key={p.key} className="grid grid-cols-[240px_1fr] gap-3 items-start">
                      <span className="text-sm flex items-center gap-2 pt-1">
                        <ProductThumb src={p.image} label={p.label} />
                        <span className="leading-tight">{p.label} <PriceTag price={p.price} productKey={p.key} /></span>
                      </span>
                      <div className="space-y-1.5">
                        {list.map((id, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <Input
                              value={id}
                               onChange={(e) => {
                                 const next = [...list];
                                 next[i] = e.target.value;
                                 const filled = next.map((v) => v.trim()).filter(Boolean).length;
                                 setExtraRows((s) => ({ ...s, [p.key]: Math.max(0, next.length - Math.max(filled, 1)) }));
                                 setIds(next);
                               }}
                              placeholder={i === 0 ? 'Ex: 59638507339857' : `Sub-variante ${i + 1}`}
                            />
                            {i === list.length - 1 ? (
                              <Button
                                type="button"
                                size="icon"
                                variant="outline"
                                className="h-9 w-9 shrink-0"
                                title="Adicionar sub-variante (rotação a cada 15 min)"
                                onClick={() => setExtraRows((s) => ({ ...s, [p.key]: (s[p.key] || 0) + 1 }))}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 shrink-0"
                                title="Remover sub-variante"
                                 onClick={() => {
                                   const next = list.filter((_, j) => j !== i);
                                   const filled = next.map((v) => v.trim()).filter(Boolean).length;
                                   setExtraRows((s) => ({ ...s, [p.key]: Math.max(0, next.length - Math.max(filled, 1)) }));
                                   setIds(next);
                                 }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        {list.filter(Boolean).length > 1 && (
                          <p className="text-[11px] text-muted-foreground">
                            {list.filter(Boolean).length} IDs · rotação a cada 15 min
                          </p>
                        )}
                      </div>
                    </div>
                  );
                };
                const groups = new Map<string, typeof productKeys>();
                const out: JSX.Element[] = [];
                productKeys.forEach((p) => {
                  const g = variantGroupOf(p.key);
                  if (!g) { out.push(renderRow(p)); return; }
                  if (!groups.has(g)) {
                    groups.set(g, []);
                    out.push(<GroupButton key={`group:${g}`} name={g} />);
                  }
                  groups.get(g)!.push(p);
                });
                function GroupButton({ name }: { name: string }) {
                  const items = groups.get(name) || [];
                  const filled = items.filter((p) => splitVariantIds((editing!.variants as any)?.[p.key]).length).length;
                  return (
                    <div className="grid grid-cols-[240px_1fr] gap-3 items-center">
                      <span className="text-sm flex items-center gap-2">
                        <ProductThumb src={items[0]?.image} label={name} />
                        <span className="leading-tight font-medium">{name}</span>
                      </span>
                      <Button type="button" variant="outline" className="justify-between" onClick={() => setOpenGroup(name)}>
                        <span>Ver {items.length} variantes</span>
                        <span className="text-xs text-muted-foreground">{filled}/{items.length} com ID</span>
                      </Button>
                    </div>
                  );
                }
                return (<>
                  {out}
                  <Sheet open={!!openGroup} onOpenChange={(o) => !o && setOpenGroup(null)}>
                    <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
                      <SheetHeader><SheetTitle>{openGroup}</SheetTitle></SheetHeader>
                      <div className="mt-4 space-y-3">{(groups.get(openGroup || '') || []).map(renderRow)}</div>
                    </SheetContent>
                  </Sheet>
                </>);
                })()}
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
                    {productKeys.map(p => (
                      <div key={p.key} className="flex items-center gap-2">
                        <ProductThumb src={p.image} label={p.label} />
                        <span className="text-muted-foreground">{p.label}</span> <PriceTag price={p.price} productKey={p.key} /><span className="text-muted-foreground">:</span>{' '}
                        <span className="font-mono">{rotateVariantId(c.variants?.[p.key]) || '—'}</span>
                        {splitVariantIds(c.variants?.[p.key]).length > 1 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted">
                            {splitVariantIds(c.variants?.[p.key]).length} IDs · 15 min
                          </span>
                        )}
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
  );
}

