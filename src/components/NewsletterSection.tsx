import { useState } from "react";

export const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
      <div className="border border-foreground p-10 lg:p-16 text-center max-w-2xl mx-auto">
        <h2 className="font-display text-3xl lg:text-5xl tracking-tight mb-4">JOIN THE PANTHARI LIST</h2>
        <p className="text-sm text-muted-foreground mb-8">
          Get early access to new drops, restocks, and exclusive offers.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-4 py-3 border border-border text-sm focus:outline-none focus:border-foreground transition-colors bg-transparent"
          />
          <button className="btn-primary whitespace-nowrap">SUBSCRIBE</button>
        </div>
      </div>
    </section>
  );
};
