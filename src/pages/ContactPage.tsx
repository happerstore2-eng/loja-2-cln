import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { Mail, Clock, MessageSquare, Package, Loader2, CheckCircle2 } from "lucide-react";

const SUPPORT_EMAIL = "contact@storepanthari.com";

const TOPICS = [
  "Order status / tracking",
  "Shipping question",
  "Return or exchange",
  "Product question",
  "Payment or invoice",
  "Other",
];

const ContactPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = "Contact Us — Panthari Client Care";
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const subject = `[${topic}] ${orderNumber ? `Order ${orderNumber} — ` : ""}${name || "Client"}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      orderNumber ? `Order / tracking: ${orderNumber}` : "",
      `Topic: ${topic}`,
      "",
      message,
    ]
      .filter(Boolean)
      .join("\n");
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 600);
  };

  const field =
    "w-full h-12 px-4 rounded-xl border border-black/15 bg-white text-sm outline-none focus:border-black transition";

  return (
    <div className="min-h-screen bg-white text-black flex flex-col">
      <MaisonHeader />

      <main className="flex-1">
        <section className="border-b border-black/5">
          <div className="container mx-auto px-6 lg:px-10 py-14 text-center">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">Client Care</p>
            <h1 className="font-serif text-3xl lg:text-5xl leading-tight">How can we help you?</h1>
            <p className="text-sm text-neutral-600 mt-4 max-w-xl mx-auto">
              Our team replies to every message within 24 hours, Monday to Friday. Include your order
              number so we can find your parcel faster.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-6 lg:px-10 py-12 grid lg:grid-cols-3 gap-10">
          {/* Info */}
          <div className="space-y-6">
            <div className="border border-black/10 rounded-2xl p-5">
              <Mail className="w-5 h-5 mb-3" strokeWidth={1.4} />
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500">Email us</p>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm font-medium underline break-all">
                {SUPPORT_EMAIL}
              </a>
            </div>
            <div className="border border-black/10 rounded-2xl p-5">
              <Clock className="w-5 h-5 mb-3" strokeWidth={1.4} />
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500">Opening hours</p>
              <p className="text-sm">Monday – Friday · 9:00 – 18:00</p>
              <p className="text-xs text-neutral-500 mt-1">Replies within 24 hours on business days.</p>
            </div>
            <div className="border border-black/10 rounded-2xl p-5">
              <Package className="w-5 h-5 mb-3" strokeWidth={1.4} />
              <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500">Already ordered?</p>
              <p className="text-sm text-neutral-600 mb-3">
                Follow your parcel with your tracking code, or sign in to see all your orders.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/tracking"
                  className="px-4 py-2 rounded-full bg-black text-white text-[11px] uppercase tracking-[0.2em]"
                >
                  Track order
                </Link>
                <Link
                  to="/account"
                  className="px-4 py-2 rounded-full border border-black/20 text-[11px] uppercase tracking-[0.2em]"
                >
                  My account
                </Link>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            {sent ? (
              <div className="border border-black/10 rounded-2xl p-10 text-center">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-4" strokeWidth={1.4} />
                <h2 className="font-serif text-2xl mb-2">Your email is ready to send</h2>
                <p className="text-sm text-neutral-600 max-w-md mx-auto">
                  We opened your email app with your message. If nothing opened, write to{" "}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">
                    {SUPPORT_EMAIL}
                  </a>{" "}
                  and we will reply within 24 hours.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-6 px-6 py-3 rounded-full border border-black/20 text-[11px] uppercase tracking-[0.2em]"
                >
                  Write another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="border border-black/10 rounded-2xl p-6 lg:p-8 space-y-5">
                <div className="flex items-center gap-2 mb-1">
                  <MessageSquare className="w-4 h-4" strokeWidth={1.4} />
                  <h2 className="text-[11px] uppercase tracking-[0.25em]">Send us a message</h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-neutral-600 mb-1.5 block">Full name</label>
                    <input
                      className={field}
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-neutral-600 mb-1.5 block">Email</label>
                    <input
                      className={field}
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-neutral-600 mb-1.5 block">Order or tracking number (optional)</label>
                    <input className={field} value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs text-neutral-600 mb-1.5 block">Topic</label>
                    <select className={field} value={topic} onChange={(e) => setTopic(e.target.value)}>
                      {TOPICS.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-neutral-600 mb-1.5 block">Message</label>
                  <textarea
                    required
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-4 rounded-xl border border-black/15 bg-white text-sm outline-none focus:border-black transition resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full h-12 rounded-full bg-black text-white text-[11px] uppercase tracking-[0.25em] flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {sending && <Loader2 className="w-4 h-4 animate-spin" />} Send message
                </button>
                <p className="text-[11px] text-neutral-500 text-center">
                  By sending this message you agree to our{" "}
                  <Link to="/policies/privacy" className="underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>
        </section>
      </main>

      <MaisonFooter />
    </div>
  );
};

export default ContactPage;
