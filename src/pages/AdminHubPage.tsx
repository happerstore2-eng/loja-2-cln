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
} from "lucide-react";

type AdminLink = {
  to: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
};

const LINKS: AdminLink[] = [
  {
    to: "/dashboard-cod",
    title: "Dashboard COD",
    description: "Pagamentos, pedidos COD e métricas de conversão da loja.",
    icon: CreditCard,
    accent: "from-emerald-500/20 to-emerald-500/5 text-emerald-400",
  },
  {
    to: "/admin-accounting",
    title: "Contabilidade",
    description: "Faturamento, COGS, ads, lucro, ROAS e top produtos por loja.",
    icon: Calculator,
    accent: "from-sky-500/20 to-sky-500/5 text-sky-400",
  },
  {
    to: "/admin-orders",
    title: "Pedidos",
    description: "Visualize e gerencie pedidos recebidos via Shopify.",
    icon: ShoppingBag,
    accent: "from-amber-500/20 to-amber-500/5 text-amber-400",
  },
  {
    to: "/admin-checkouts",
    title: "Checkouts",
    description: "Configuração dos slots de checkout e rotação.",
    icon: Package,
    accent: "from-violet-500/20 to-violet-500/5 text-violet-400",
  },
  {
    to: "/admin-reviews",
    title: "Reviews",
    description: "Editar avaliações e fotos dos produtos.",
    icon: Star,
    accent: "from-yellow-500/20 to-yellow-500/5 text-yellow-400",
  },
  {
    to: "/admin-pixels",
    title: "Pixels & Tracking",
    description: "Meta / TikTok / Pinterest — pixels por página.",
    icon: Radar,
    accent: "from-pink-500/20 to-pink-500/5 text-pink-400",
  },
  {
    to: "/admin-mastershop",
    title: "Mastershop",
    description: "Integração e envio de pedidos ao Mastershop.",
    icon: Store,
    accent: "from-indigo-500/20 to-indigo-500/5 text-indigo-400",
  },
  {
    to: "/admin-analytics" as string,
    title: "Analytics",
    description: "Em breve — visão geral consolidada.",
    icon: BarChart3,
    accent: "from-slate-500/20 to-slate-500/5 text-slate-400",
  },
];

export default function AdminHubPage() {
  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <header className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
            Painel interno
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Central de Administração
          </h1>
          <p className="mt-2 text-slate-400">
            Todas as ferramentas de gestão da loja em um só lugar.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LINKS.map(({ to, title, description, icon: Icon, accent }) => {
            const isSoon = to === "/admin-analytics";
            const Card = (
              <div
                className={`group relative h-full rounded-2xl border border-white/5 bg-gradient-to-br ${accent} p-[1px] transition hover:border-white/20`}
              >
                <div className="h-full rounded-2xl bg-[#111826] p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-white/5`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    {isSoon && (
                      <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-400">
                        em breve
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-white">{title}</h2>
                  <p className="mt-1 text-sm text-slate-400">{description}</p>
                  <div className="mt-4 text-xs text-slate-500 group-hover:text-slate-300">
                    {to} →
                  </div>
                </div>
              </div>
            );
            return isSoon ? (
              <div key={to} className="opacity-60">
                {Card}
              </div>
            ) : (
              <Link key={to} to={to} className="block">
                {Card}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
