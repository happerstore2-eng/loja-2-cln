import { useEffect, useMemo, useRef, useState } from "react";
import { REVIEW_PRODUCTS, type ReviewProduct } from "@/lib/reviewProducts";
import { supabase } from "@/integrations/supabase/client";
import { getAdminPwd } from "@/lib/adminAuth";

const PWD_KEY = "review_admin_pwd";
const FN_URL = `https://qxbdvukdezmcsonsstre.supabase.co/functions/v1/reviews-admin`;

type Override = { product_key: string; slot_index: number; image_url: string };
type AdminProductReviewSource = {
  handle: string;
  title: string;
  review_slot_key?: string | null;
};

async function call(action: string, pwd: string, body: any = {}) {
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-password": pwd,
    },
    body: JSON.stringify({ action, ...body }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

async function listAdminProducts(pwd: string): Promise<AdminProductReviewSource[]> {
  const { data, error } = await supabase.functions.invoke("admin-products", {
    body: { action: "list" },
    headers: { "x-admin-password": pwd },
  });
  if (error) throw error;
  if ((data as any)?.error) throw new Error((data as any).error);
  return ((data as any)?.products || []) as AdminProductReviewSource[];
}

function mergeReviewProducts(adminProducts: AdminProductReviewSource[]): ReviewProduct[] {
  const seen = new Set(REVIEW_PRODUCTS.map((p) => p.key));
  const dynamic = adminProducts
    .map((p) => {
      const key = (p.review_slot_key || p.handle || "").trim();
      if (!key || seen.has(key)) return null;
      seen.add(key);
      return {
        key,
        label: p.title,
        route: `/shop/${p.handle}`,
        slots: 6,
        note:
          p.review_slot_key && p.review_slot_key !== p.handle
            ? `Compartilha o slot de reviews: ${p.review_slot_key}`
            : `Slot próprio: ${p.handle}`,
      } satisfies ReviewProduct;
    })
    .filter(Boolean) as ReviewProduct[];
  return [...REVIEW_PRODUCTS, ...dynamic];
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function AdminReviewsPage() {
  const [pwd] = useState<string>(() => getAdminPwd() || localStorage.getItem(PWD_KEY) || "");
  const [authed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [overrides, setOverrides] = useState<Override[]>([]);
  const [reviewProducts, setReviewProducts] = useState<ReviewProduct[]>(REVIEW_PRODUCTS);
  const [activeProduct, setActiveProduct] = useState<string>(REVIEW_PRODUCTS[0].key);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  useEffect(() => {
    if (!pwd) return;
    refresh(pwd).catch((e: any) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  async function refresh(p = pwd) {
    setLoading(true);
    try {
      const [{ overrides }, adminProducts] = await Promise.all([
        call("list", p),
        listAdminProducts(p),
      ]);
      const nextReviewProducts = mergeReviewProducts(adminProducts);
      setReviewProducts(nextReviewProducts);
      setOverrides(overrides);
      setActiveProduct((current) =>
        nextReviewProducts.some((product) => product.key === current)
          ? current
          : nextReviewProducts[0]?.key || REVIEW_PRODUCTS[0].key,
      );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }




  async function handleUpload(productKey: string, slotIndex: number, file: File) {
    setUploadingSlot(`${productKey}:${slotIndex}`);
    setError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      await call("upsert", pwd, {
        product_key: productKey,
        slot_index: slotIndex,
        image_data_url: dataUrl,
      });
      await refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setUploadingSlot(null);
    }
  }

  async function handleDelete(productKey: string, slotIndex: number) {
    if (!confirm("Remover essa imagem? A foto original volta pro lugar.")) return;
    try {
      await call("delete", pwd, { product_key: productKey, slot_index: slotIndex });
      await refresh();
    } catch (e: any) {
      setError(e.message);
    }
  }

  const byProduct = useMemo(() => {
    const map = new Map<string, Map<number, Override>>();
    overrides.forEach((o) => {
      if (!map.has(o.product_key)) map.set(o.product_key, new Map());
      map.get(o.product_key)!.set(o.slot_index, o);
    });
    return map;
  }, [overrides]);




  const product = reviewProducts.find((p) => p.key === activeProduct) || reviewProducts[0];
  const productOverrides = byProduct.get(product.key) ?? new Map<number, Override>();

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-emerald-400">Admin · Reviews</h1>
          <p className="text-xs text-white/50">Substitua as fotos das reviews de cada produto</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refresh()}
            className="text-xs px-3 py-1.5 rounded border border-white/20 hover:border-emerald-500/60"
          >
            {loading ? "…" : "Atualizar"}
          </button>
          <button
            onClick={() => {
              import("@/lib/adminAuth").then((m) => m.clearAdminPwd());
              window.location.href = "/admin";
            }}
            className="text-xs px-3 py-1.5 rounded border border-white/20 hover:border-red-500/60"
          >
            Sair
          </button>

        </div>
      </header>

      {error && (
        <div className="mx-6 mt-4 p-3 rounded bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 p-6">
        {/* Product list */}
        <aside className="space-y-1">
          {reviewProducts.map((p) => {
            const count = byProduct.get(p.key)?.size ?? 0;
            return (
              <button
                key={p.key}
                onClick={() => setActiveProduct(p.key)}
                className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors ${
                  activeProduct === p.key
                    ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300"
                    : "border-white/10 hover:border-white/30 text-white/80"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{p.label}</span>
                  <span className="text-xs text-white/40">
                    {count}/{p.slots}
                  </span>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Slots grid */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg font-medium">{product.label}</h2>
            <a
              href={product.route}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-emerald-400 hover:underline"
            >
              Ver página →
            </a>
          </div>
          {product.note && (
            <p className="text-xs text-white/50 mb-4">{product.note}</p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {Array.from({ length: product.slots }, (_, i) => {
              const ov = productOverrides.get(i);
              const isUploading = uploadingSlot === `${product.key}:${i}`;
              return (
                <SlotCard
                  key={i}
                  index={i}
                  overrideUrl={ov?.image_url}
                  uploading={isUploading}
                  onUpload={(file) => handleUpload(product.key, i, file)}
                  onDelete={ov ? () => handleDelete(product.key, i) : undefined}
                />
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function SlotCard({
  index,
  overrideUrl,
  uploading,
  onUpload,
  onDelete,
}: {
  index: number;
  overrideUrl?: string;
  uploading: boolean;
  onUpload: (file: File) => void;
  onDelete?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="border border-white/10 rounded-lg overflow-hidden bg-black/40">
      <div className="aspect-square bg-black/60 relative">
        {overrideUrl ? (
          <img src={overrideUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-white/30">
            (usando foto padrão)
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-sm text-emerald-300">
            Enviando…
          </div>
        )}
      </div>
      <div className="p-2 flex items-center justify-between">
        <span className="text-xs text-white/60">Slot #{index + 1}</span>
        <div className="flex gap-1">
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="text-xs px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-medium"
          >
            Upload
          </button>
          {onDelete && (
            <button
              onClick={onDelete}
              className="text-xs px-2 py-1 rounded border border-white/20 hover:border-red-500/60 text-white/70"
            >
              ✕
            </button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
