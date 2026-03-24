import { useState } from "react";

export const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
      <div className="bg-primary text-primary-foreground p-10 lg:p-16 text-center rounded-3xl max-w-3xl mx-auto">
        <h2 className="font-display text-3xl lg:text-5xl tracking-tight mb-4">JOIN THE PANTHARI LIST</h2>
        <p className="text-sm text-primary-foreground/70 mb-8">
          Get early access to new drops, restocks, and exclusive offers.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-5 py-3.5 rounded-full text-sm bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40 focus:outline-none focus:border-primary-foreground/50 transition-colors"
          />
          <button className="bg-primary-foreground text-primary uppercase tracking-[0.15em] font-semibold text-sm px-8 py-3.5 rounded-full hover:opacity-90 transition-opacity whitespace-nowrap">
            SUBSCRIBE
          </button>
        </div>
      </div>
    </section>
  );
};