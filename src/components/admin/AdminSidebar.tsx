import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  Calculator,
  ShoppingBag,
  Star,
  Radar,
  Package,
  Building2,
  Boxes,
  EyeOff,
  Truck,
  Tag,
  Plug,
} from "lucide-react";
import logoWhite from "@/assets/logo-white.png";
import logoBlack from "@/assets/logo-black.png";
import { useAdminTheme } from "./adminTheme";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const NAV = [
  { title: "Overview", url: "/admin", icon: LayoutDashboard, exact: true },
  { title: "Live View", url: "/admin/live", icon: Activity },
  { title: "Contabilidade", url: "/admin/accounting", icon: Calculator },

  { title: "Pedidos", url: "/admin/orders", icon: ShoppingBag },
  { title: "Produtos", url: "/admin/products", icon: Boxes },
  { title: "Checkouts", url: "/admin/checkouts", icon: Package },
  { title: "Lojas Shopify", url: "/admin/stores", icon: Building2 },
  { title: "Reviews", url: "/admin/reviews", icon: Star },
  { title: "Pixels", url: "/admin/pixels", icon: Radar },
  { title: "E-mails & Rastreio", url: "/admin/shipping", icon: Truck },
  { title: "Quickdrop", url: "/admin/quickdrop", icon: Package },
  { title: "Cloaker de Páginas", url: "/admin/cloaker", icon: EyeOff },
];

const NAV_FINANCE = [
  { title: "Custo dos Produtos", url: "/admin/costs", icon: Tag },
];

const NAV_INTEGRATIONS = [
  { title: "Conexões", url: "/admin/connections", icon: Plug },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();
  const { theme } = useAdminTheme();

  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center justify-center px-2 py-2.5">
          <img
            src={theme === "dark" ? logoWhite : logoBlack}
            alt="Panthari"
            className={`object-contain ${collapsed ? "h-5 w-5" : "h-7 w-auto max-w-[130px]"}`}
          />
        </div>
      </SidebarHeader>

      <SidebarContent>
        {[
          { label: "Painel", items: NAV },
          { label: "Financeiro", items: NAV_FINANCE },
          { label: "Integrações", items: NAV_INTEGRATIONS },
        ].map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel className="h-6 text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item: any) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.url, item.exact)}
                      tooltip={item.title}
                      className="h-7 text-[12px]"
                    >
                      <NavLink to={item.url} className="flex items-center gap-2">
                        <item.icon className="h-3.5 w-3.5 shrink-0" />
                        {!collapsed && (
                          <span className="flex-1 truncate">{item.title}</span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
