import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Calculator,
  Star,
  ShoppingBag,
  Radar,
  CreditCard,
  Store,
  Package,
  Building2,
  Boxes,
  ArrowRight,
  ShieldOff,
  RefreshCw,
  LogOut,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useCloakerStore } from "@/stores/cloakerStore";
import { clearAdminPwd } from "@/lib/adminAuth";


type AdminLink = {
  to: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  hue: string;
};

const LINKS: AdminLink[] = [
  { to: "/admin/accounting", title: "Contabilidade", description: "Faturamento, COGS, ads, lucro, ROAS.", icon: Calculator, hue: "sky" },
  { to: "/admin/orders", title: "Pedidos", description: "Pedidos recebidos via Shopify.", icon: ShoppingBag, hue: "amber" },
  { to: "/admin/cod", title: "Dashboard COD", description: "Pagamentos COD e conversão.", icon: CreditCard, hue: "emerald" },
  { to: "/admin/products", title: "Produtos", description: "Criar produtos que aparecem na home.", icon: Boxes, hue: "sky" },
  { to: "/admin/checkouts", title: "Checkouts", description: "Slots + rotação automática.", icon: Package, hue: "violet" },
  { to: "/admin/stores", title: "Lojas Shopify", description: "Adicionar loja + API key.", icon: Building2, hue: "emerald" },
  { to: "/admin/reviews", title: "Reviews", description: "Avaliações e fotos.", icon: Star, hue: "yellow" },
  { to: "/admin/pixels", title: "Pixels & Tracking", description: "Meta / TikTok / Pinterest.", icon: Radar, hue: "pink" },
  { to: "/admin/mastershop", title: "Mastershop", description: "Envio de pedidos.", icon: Store, hue: "indigo" },
  { to: "/admin/analytics", title: "Analytics", description: "Em breve.", icon: BarChart3, hue: "slate" },
];

const HUE: Record<string, string> = {
  sky: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  yellow: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  pink: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  indigo: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  slate: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
};

export default function AdminHubPage() {
  const cloaker = useCloakerStore();
  useEffect(() => { cloaker.refresh(); }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-start gap-3 flex-1">
            <div className="w-10 h-10 rounded-lg grid place-items-center bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <ShieldOff className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">Desktop Cloaker</h3>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-semibold ${
                    cloaker.enabled
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {cloaker.enabled ? "Ativo" : "Desativado"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {cloaker.enabled
                  ? "Visitantes desktop veem a página de acesso negado."
                  : "Todo mundo consegue navegar (mobile e desktop)."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Switch
              checked={cloaker.enabled}
              onCheckedChange={cloaker.setEnabled}
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => cloaker.refresh()}
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Atualizar status
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                clearAdminPwd();
                window.location.href = "/admin";
              }}
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" /> Sair
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="block group">
            <Card className="p-4 h-full hover:border-primary/40 transition-colors">
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg grid place-items-center ${HUE[link.hue]}`}>
                  <link.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{link.title}</h3>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{link.description}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
