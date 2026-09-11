import { Outlet, useLocation } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { CheckoutRotationTicker } from "./CheckoutRotationTicker";
import { AdminAuthGate } from "./AdminAuthGate";
import { AdminThemeProvider, useAdminTheme } from "./adminTheme";
import { Moon, Sun } from "lucide-react";


const TITLES: Record<string, { title: string; sub?: string }> = {
  "/admin": { title: "Overview", sub: "Atalhos rápidos para todas as áreas." },
  "/admin/live": { title: "Live View", sub: "Visitantes, carrinhos e vendas em tempo real." },
  "/admin/accounting": { title: "Contabilidade", sub: "Faturamento, COGS, ads, lucro por loja." },

  "/admin/orders": { title: "Pedidos", sub: "Pedidos do checkout Whop." },
  "/admin/cod": { title: "Dashboard COD", sub: "Pagamentos e conversão COD." },
  "/admin/checkouts": { title: "Checkouts", sub: "Slots de checkout e rotação automática." },
  "/admin/stores": { title: "Lojas Shopify", sub: "Credenciais das lojas usadas em pedidos e contabilidade." },
  "/admin/products": { title: "Produtos", sub: "Produtos exibidos na home e páginas /shop/." },
  "/admin/reviews": { title: "Reviews", sub: "Avaliações e fotos dos produtos." },
  "/admin/pixels": { title: "Pixels & Tracking", sub: "Meta / TikTok / Pinterest por página." },
  "/admin/mastershop": { title: "Mastershop", sub: "Integração e envio de pedidos." },
  "/admin/analytics": { title: "Analytics", sub: "Em breve." },
};

function AdminShell() {
  const { pathname } = useLocation();
  const meta = TITLES[pathname] ?? { title: "Admin" };
  const { theme, toggle } = useAdminTheme();

  return (
    <div
      className={`admin-shell ${theme === "dark" ? "admin-dark" : "admin-light"} bg-background text-foreground min-h-screen`}
    >
      <AdminAuthGate>
        <SidebarProvider>

          <div className="min-h-screen flex w-full bg-background">
            <AdminSidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <header className="h-11 border-b border-border bg-background/95 backdrop-blur flex items-center gap-2 px-3 sticky top-0 z-30">
                <SidebarTrigger />
                <div className="flex-1 min-w-0">
                  <h1 className="text-[13px] font-semibold truncate text-foreground leading-tight">{meta.title}</h1>
                  {meta.sub && (
                    <p className="text-[10px] text-muted-foreground truncate leading-tight">{meta.sub}</p>
                  )}
                </div>
                <CheckoutRotationTicker />
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={theme === "dark" ? "Tema claro" : "Tema escuro"}
                  className="h-7 w-7 shrink-0 rounded-full border border-border bg-secondary text-muted-foreground hover:text-foreground hover:bg-accent flex items-center justify-center transition-colors"
                >
                  {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>
              </header>
              <main className="flex-1 p-2.5 lg:p-4 overflow-auto">
                <Outlet />
              </main>
            </div>
          </div>
        </SidebarProvider>
      </AdminAuthGate>
    </div>
  );
}

export default function AdminLayout() {
  return (
    <AdminThemeProvider>
      <AdminShell />
    </AdminThemeProvider>
  );
}
