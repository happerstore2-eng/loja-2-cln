import { useEffect } from "react";
import { Check, Mail, Package, Truck } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";

const GOLD = "#C6A15B";

const ThankYouPage = () => {
  useEffect(() => {
    document.title = "Thank You for Your Order | Panthari";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Your order is confirmed. Here's what happens next with your Panthari purchase.");
  }, []);

  const orderRef = `PN-${Math.floor(100000 + Math.random() * 900000)}`;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <MaisonHeader staticNav hideTopBar />

      <main className="flex-1 px-5 py-14">
        <div className="mx-auto w-full max-w-lg text-center">
          <div
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: GOLD }}
          >
            <Check className="h-8 w-8 text-white" strokeWidth={3} />
          </div>

          <h1 className="text-3xl font-semibold tracking-tight">Thank you for your order</h1>
          <p className="mt-3 text-muted-foreground">
            Your payment was confirmed and your order is now being prepared.
          </p>

          <div className="mt-6 rounded-xl border border-border bg-card px-5 py-4 text-sm">
            <span className="text-muted-foreground">Order reference</span>
            <div className="mt-1 text-lg font-semibold tracking-wide">{orderRef}</div>
          </div>

          <div className="mt-8 space-y-4 text-left">
            {[
              { icon: Mail, title: "Confirmation email", text: "A receipt with your order details is on its way to your inbox." },
              { icon: Package, title: "Order preparation", text: "Your item is packed and quality checked within 24 hours." },
              { icon: Truck, title: "Tracking", text: "You'll receive a tracking link as soon as your parcel ships." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4 rounded-xl border border-border bg-card p-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color: GOLD }} />
                <div>
                  <div className="font-medium">{title}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <a
            href="/tracking"
            className="mt-8 inline-flex h-[52px] w-full items-center justify-center rounded-full text-sm font-semibold uppercase tracking-wider text-white"
            style={{ backgroundColor: GOLD }}
          >
            Track my order
          </a>

          <p className="mt-6 text-xs text-muted-foreground">
            Need help? Contact our support team and quote your order reference.
          </p>
        </div>
      </main>

      <MaisonFooter staticNav />
    </div>
  );
};

export default ThankYouPage;
