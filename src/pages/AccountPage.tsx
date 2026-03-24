import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Package, LogOut, User, Loader2, ChevronRight, Truck, Clock, CheckCircle2, MapPin } from "lucide-react";
import type { User as SupaUser } from "@supabase/supabase-js";

interface OrderItem {
  id: string;
  product_name: string;
  product_image_url: string | null;
  variant_title: string | null;
  quantity: number;
  unit_price: number;
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  currency: string;
  tracking_code: string | null;
  estimated_delivery: string | null;
  created_at: string;
  order_items: OrderItem[];
}

const statusLabels: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  processing: { label: "Processando", color: "bg-yellow-100 text-yellow-800", icon: <Clock className="h-3.5 w-3.5" /> },
  shipped: { label: "Enviado", color: "bg-blue-100 text-blue-800", icon: <Truck className="h-3.5 w-3.5" /> },
  in_transit: { label: "Em Trânsito", color: "bg-indigo-100 text-indigo-800", icon: <MapPin className="h-3.5 w-3.5" /> },
  delivered: { label: "Entregue", color: "bg-green-100 text-green-800", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800", icon: <Package className="h-3.5 w-3.5" /> },
};

const AccountPage = () => {
  const [user, setUser] = useState<SupaUser | null>(null);
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);

      const [profileRes, ordersRes] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("user_id", session.user.id).single(),
        supabase.from("orders").select("*, order_items(*)").eq("user_id", session.user.id).order("created_at", { ascending: false }),
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (ordersRes.data) setOrders(ordersRes.data as Order[]);
      setLoading(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) navigate("/auth");
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        {/* Profile header */}
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl lg:text-3xl tracking-tight">
                {profile?.full_name || "Minha Conta"}
              </h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>

        {/* Orders */}
        <div>
          <h2 className="font-display text-xl uppercase tracking-wider mb-6">Meus Pedidos</h2>

          {orders.length === 0 ? (
            <div className="text-center py-16 bg-secondary rounded-2xl">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Você ainda não tem pedidos.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const isExpanded = selectedOrder === order.id;
                const status = statusLabels[order.status] || statusLabels.processing;

                return (
                  <div key={order.id} className="bg-secondary rounded-2xl overflow-hidden">
                    {/* Order header */}
                    <button
                      onClick={() => setSelectedOrder(isExpanded ? null : order.id)}
                      className="w-full p-5 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-display text-base">{order.order_number}</span>
                          <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-medium ${status.color}`}>
                            {status.icon}
                            {status.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.created_at).toLocaleDateString("pt-BR", {
                            day: "numeric", month: "long", year: "numeric",
                          })}
                          {" · "}
                          {order.currency} {Number(order.total_amount).toFixed(2)}
                        </p>
                      </div>
                      <ChevronRight className={`h-5 w-5 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                    </button>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="px-5 pb-5 border-t border-border">
                        {/* Items */}
                        <div className="divide-y divide-border">
                          {order.order_items.map((item) => (
                            <div key={item.id} className="flex gap-4 py-4">
                              <div className="w-20 h-20 bg-muted rounded-xl overflow-hidden flex-shrink-0">
                                {item.product_image_url ? (
                                  <img
                                    src={item.product_image_url}
                                    alt={item.product_name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Package className="h-6 w-6 text-muted-foreground" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm">{item.product_name}</p>
                                {item.variant_title && (
                                  <p className="text-xs text-muted-foreground mt-0.5">{item.variant_title}</p>
                                )}
                                <p className="text-xs text-muted-foreground mt-1">
                                  Qtd: {item.quantity} · {order.currency} {Number(item.unit_price).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Tracking */}
                        {order.tracking_code && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <a
                              href={`/tracking?order=${order.tracking_code}`}
                              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
                            >
                              <Truck className="h-4 w-4" />
                              Rastrear Pedido
                            </a>
                          </div>
                        )}

                        {order.estimated_delivery && (
                          <p className="text-xs text-muted-foreground mt-3">
                            Entrega estimada: {new Date(order.estimated_delivery).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AccountPage;
