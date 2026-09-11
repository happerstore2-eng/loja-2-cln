import { useEffect, useState, useCallback } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Package, Truck, LogOut, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";

/** Small box letting anyone follow a parcel with its tracking code. */
const TrackingLookup = () => {
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = code.trim();
        if (!v) return;
        navigate(`/tracking?nums=${encodeURIComponent(v)}`);
      }}
      className="rounded-2xl border p-5 mb-8"
    >
      <p className="font-medium mb-1">Follow a parcel</p>
      <p className="text-sm text-muted-foreground mb-3">
        Enter your tracking code or order number to see the latest shipping updates.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-12 pl-10"
            placeholder="Tracking code or order number"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </div>
        <Button type="submit" className="h-12 rounded-full px-8">
          Track
        </Button>
      </div>
    </form>
  );
};

type MyOrder = {
  order_number: string | null;
  product_name: string | null;
  amount: number | null;
  currency: string | null;
  quantity: number | null;
  paid_at: string | null;
  tracking_code: string | null;
  tracking_url: string | null;
  shipped_at: string | null;
  created_at: string | null;
};

const money = (v: number | null, c: string | null) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (c || "USD").toUpperCase(),
  }).format(Number(v || 0));

const fmtDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export default function AccountPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [booting, setBooting] = useState(true);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s) setCheckEmail(false);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setBooting(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    const { data, error } = await supabase.rpc("get_my_whop_orders");
    if (error) {
      console.error(error);
      toast.error("Could not load your orders.");
    } else {
      setOrders((data as MyOrder[]) || []);
    }
    setLoadingOrders(false);
  }, []);

  useEffect(() => {
    if (session) loadOrders();
  }, [session, loadOrders]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/account`,
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;
        setCheckEmail(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
    } catch (err) {
      toast.error((err as Error).message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset() {
    if (!email.trim()) return toast.error("Enter your email first.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Password reset link sent. Check your inbox.");
  }

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <MaisonHeader />
        <main className="flex-1 flex items-start justify-center px-5 py-14">
        <div className="w-full max-w-sm">
          <TrackingLookup />
          <h1 className="text-2xl font-semibold tracking-tight text-center mb-1">
            {mode === "signin" ? "Sign in to your account" : "Create your account"}
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-7">
            Track your orders and see your shipping updates.
          </p>

          {checkEmail ? (
            <Card>
              <CardContent className="p-6 text-center space-y-2">
                <p className="font-medium">Check your email</p>
                <p className="text-sm text-muted-foreground">
                  We sent a confirmation link to {email}. Click it to activate your account.
                </p>
              </CardContent>
            </Card>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-12"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12"
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full h-12 rounded-full">
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : mode === "signin" ? (
                  "Sign in"
                ) : (
                  "Create account"
                )}
              </Button>
              {mode === "signin" && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full text-xs text-muted-foreground underline"
                >
                  Forgot your password?
                </button>
              )}
            </form>
          )}

          <p className="text-sm text-center mt-6 text-muted-foreground">
            {mode === "signin" ? "New customer?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="underline font-medium text-foreground"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setCheckEmail(false);
              }}
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
        </main>
        <MaisonFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <MaisonHeader />
      <main className="flex-1 px-5 py-10">
      <div className="max-w-2xl mx-auto">
        <TrackingLookup />
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">My orders</h1>
            <p className="text-sm text-muted-foreground">{session.user.email}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => supabase.auth.signOut()}
          >
            <LogOut className="w-4 h-4 mr-1.5" /> Sign out
          </Button>
        </div>

        {loadingOrders ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center space-y-2">
              <Package className="w-6 h-6 mx-auto text-muted-foreground" />
              <p className="font-medium">No orders yet</p>
              <p className="text-sm text-muted-foreground">
                Orders placed with this email address will appear here, together with the tracking
                code as soon as your parcel ships.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <Card key={o.order_number || o.created_at}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center justify-between gap-3">
                    <span>{o.product_name || "Order"}</span>
                    <span className="text-sm font-normal text-muted-foreground">
                      {money(o.amount, o.currency)}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
                    <span>Order {o.order_number}</span>
                    <span>Placed {fmtDate(o.paid_at || o.created_at)}</span>
                    <span>Qty {o.quantity || 1}</span>
                  </div>

                  {o.tracking_code ? (
                    <div className="rounded-xl border p-3 space-y-1.5">
                      <p className="flex items-center gap-2 font-medium">
                        <Truck className="w-4 h-4" /> Shipped
                      </p>
                      <p className="text-muted-foreground">
                        Tracking code: <span className="font-mono">{o.tracking_code}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-4">
                        <Link
                          to={`/tracking?nums=${encodeURIComponent(o.tracking_code)}`}
                          className="inline-flex items-center gap-1.5 underline font-medium"
                        >
                          Track my parcel
                        </Link>
                        <a
                          href={
                            o.tracking_url ||
                            `https://www.17track.net/en/track?nums=${encodeURIComponent(o.tracking_code)}`
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-muted-foreground underline"
                        >
                          Carrier site <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border p-3 text-muted-foreground">
                      <p className="flex items-center gap-2 font-medium text-foreground">
                        <Package className="w-4 h-4" /> Preparing your order
                      </p>
                      <p className="mt-1">
                        Your tracking code will appear here and be emailed to you within 24 hours.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      </main>
      <MaisonFooter />
    </div>
  );
}
