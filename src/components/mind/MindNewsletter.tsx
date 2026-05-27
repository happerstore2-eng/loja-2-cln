import { useState } from "react";
import { Mail } from "lucide-react";
import { toast } from "sonner";

export const MindNewsletter = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setTimeout(() => {
      toast.success("You're in!", { description: "Check your inbox for 10% off your first pair.", position: "top-center" });
      setEmail("");
      setLoading(false);
    }, 600);
  };

  return (
    <section className="my-16">
      <div className="max-w-4xl mx-auto rounded-3xl bg-foreground text-background p-8 sm:p-12 text-center overflow-hidden relative">
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle_at_30%_20%,#fff,transparent_40%),radial-gradient(circle_at_70%_80%,#fff,transparent_40%)]" />
        <Mail className="w-10 h-10 mx-auto mb-4 opacity-80" />
        <h3 className="font-display text-2xl sm:text-3xl font-extrabold mb-2 tracking-tight">
          Get 10% off your first pair
        </h3>
        <p className="text-background/70 text-sm sm:text-base mb-6 max-w-md mx-auto">
          Join the Mind 001 list for early drops, exclusive colorways, and members-only pricing.
        </p>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 h-[52px] rounded-2xl px-5 text-[15px] font-medium text-foreground bg-background focus:outline-none focus:ring-2 focus:ring-background/30"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-[52px] px-7 rounded-2xl bg-background text-foreground font-bold text-[15px] hover:-translate-y-0.5 transition-all disabled:opacity-60"
          >
            {loading ? "Joining..." : "Sign Up"}
          </button>
        </form>
      </div>
    </section>
  );
};
