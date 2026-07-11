import { useEffect, useMemo, useRef, useState } from "react";
import { REVIEW_PRODUCTS } from "@/lib/reviewProducts";
import { supabase } from "@/integrations/supabase/client";

const PWD_KEY = "review_admin_pwd";
const FN_URL = `https://qxbdvukdezmcsonsstre.supabase.co/functions/v1/reviews-admin`;

type Override = { product_key: string; slot_index: number; image_url: string };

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

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function AdminReviewsPage() {
  const [pwd, setPwd] = useState<string>(() => localStorage.getItem(PWD_KEY) || "");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [overrides, setOverrides] = useState<Override[]>([]);
  const [activeProduct, setActiveProduct] = useState<string>(REVIEW_PRODUCTS[0].key);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  useEffect(() => {
    if (!pwd) return;
    (async () => {
      try {
        await call("verify", pwd);
        setAuthed(true);
        localStorage.setItem(PWD_KEY, pwd);
        await refresh(pwd);
      } catch (e: any) {
        setAuthed(false);
        setError(e.message);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refresh(p = pwd) {
    setLoading(true);
    try {
      const { overrides } = await call("list", p);
      setOverrides(overrides);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await call("verify", pwd);
      localStorage.setItem(PWD_KEY, pwd);
      setAuthed(true);
      await refresh();
    } catch (e: any) {
      setError(e.message);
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

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
          <h1 className="text-2xl font-semibold text-emerald-400">Admin · Reviews</h1>
          <p className="text-sm text-white/60">Senha do admin</p>
          <input
            type="password"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
            className="w-full bg-black border border-white/20 rounded-lg px-3 py-2 text-white focus:border-emerald-500 outline-none"
            autoFocus
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-2 rounded-lg"
          >
            Entrar
          </button>
        </form>
      </div>
    );
  }

  const product = REVIEW_PRODUCTS.find((p) => p.key === activeProduct)!;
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
              localStorage.removeItem(PWD_KEY);
              setPwd("");
              setAuthed(false);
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
          {REVIEW_PRODUCTS.map((p) => {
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
