import { useEffect } from "react";
import { Check } from "lucide-react";

const GREEN = "#049006";

const ThankYouPage = () => {
  useEffect(() => {
    document.title = "Thank You for Your Order | Panthari";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Your order is confirmed. Shipping and tracking details will arrive by email.");
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md text-center">
        <div
          className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: GREEN }}
        >
          <Check className="h-8 w-8 text-white" strokeWidth={3} />
        </div>

        <h1 className="text-3xl font-semibold tracking-tight">Thank you for your purchase</h1>

        <p className="mt-4 text-muted-foreground leading-relaxed">
          Your payment was confirmed and your order is being prepared. It ships within 24 hours,
          and your tracking link will be sent by email within 1–3 business days.
        </p>

        <p className="mt-4 text-muted-foreground leading-relaxed">
          Everything about your order — receipt, shipping updates and tracking — will arrive in your
          inbox, so there's no need to check back here.
        </p>

        <p className="mt-8 text-xs text-muted-foreground">
          Please also check your spam folder if you don't see our email.
        </p>
      </div>
    </div>
  );
};

export default ThankYouPage;
