import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,

  Calculator,
  ShoppingBag,
  CreditCard,
  Star,
  Radar,
  Store,
  BarChart3,
  Package,
  Building2,
  Boxes,
  EyeOff,
  Truck,
} from "lucide-react";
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
  { title: "COD", url: "/admin/cod", icon: CreditCard },
  { title: "Produtos", url: "/admin/products", icon: Boxes },
  { title: "Checkouts", url: "/admin/checkouts", icon: Package },
  { title: "Lojas Shopify", url: "/admin/stores", icon: Building2 },
  { title: "Reviews", url: "/admin/reviews", icon: Star },
  { title: "Pixels", url: "/admin/pixels", icon: Radar },
  { title: "Mastershop", url: "/admin/mastershop", icon: Store },
  { title: "E-mails & Rastreio", url: "/admin/shipping", icon: Truck },
  { title: "Cloaker de Páginas", url: "/admin/cloaker", icon: EyeOff },
  { title: "Analytics", url: "/admin/analytics", icon: BarChart3, soon: true },
];

export function AdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { pathname } = useLocation();

  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 grid place-items-center text-primary font-bold">
            P
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">Panthari</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Admin
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Painel</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url, item.exact)}
                    tooltip={item.title}
                  >
                    <NavLink to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && (
                        <span className="flex-1 truncate">{item.title}</span>
                      )}
                      {!collapsed && item.soon && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase">
                          soon
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
