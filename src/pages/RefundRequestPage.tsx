import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle2 } from "lucide-react";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-border pt-8 mt-8 first:border-none first:mt-0 first:pt-0">
    <h2 className="text-xl font-semibold tracking-tight mb-6">{title}</h2>
    <div className="space-y-5">{children}</div>
  </section>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <Label className="text-sm font-medium">{label}</Label>
    {children}
  </div>
);

const RadioList = ({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) => (
  <RadioGroup value={value} onValueChange={onChange} className="space-y-2">
    {options.map((opt) => (
      <div key={opt} className="flex items-center gap-3">
        <RadioGroupItem value={opt} id={`${name}-${opt}`} />
        <Label htmlFor={`${name}-${opt}`} className="font-normal cursor-pointer">
          {opt}
        </Label>
      </div>
    ))}
  </RadioGroup>
);

const PHOTO_TYPES = ["Product", "Packaging", "Shipping Label", "Damaged Area", "Other"];

export default function RefundRequestPage() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    order_number: "",
    purchase_date: "",
    product_name: "",
    size: "",
    color: "",
    quantity: "",
    satisfaction: "",
    met_expectations: "",
    reason: "",
    reason_details: "",
    liked: "",
    disliked: "",
    quality_rating: "",
    comfort: "",
    matched_description: "",
    purchase_again: "",
    recommend: "",
    resolution_preference: "",
    already_shipped: "",
    tracking_number: "",
    additional_comments: "",
    confirm_accurate: false,
    confirm_reviewed_policy: false,
    confirm_understand: false,
  });
  const [photoTypes, setPhotoTypes] = useState<string[]>([]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const togglePhoto = (t: string) =>
    setPhotoTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim() || !form.order_number.trim()) {
      toast.error("Please fill in name, email, and order number.");
      return;
    }
    if (!form.confirm_accurate || !form.confirm_reviewed_policy || !form.confirm_understand) {
      toast.error("Please check all confirmation boxes to continue.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("refund_requests").insert({
      ...form,
      quantity: form.quantity ? parseInt(form.quantity, 10) : null,
      purchase_date: form.purchase_date || null,
      photo_types: photoTypes,
    });
    setSubmitting(false);
    if (error) {
      console.error(error);
      toast.error("Could not submit your request. Please try again.");
      return;
    }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header variant="light" />
        <main className="flex-1 flex items-center justify-center px-4 py-24">
          <div className="max-w-lg text-center space-y-6">
            <CheckCircle2 className="h-16 w-16 mx-auto text-green-600" />
            <h1 className="text-3xl font-semibold tracking-tight">Request received</h1>
            <p className="text-muted-foreground">
              Thank you. Our support team will review your refund request and reply to your email
              within 24–48 hours.
            </p>
            <Button onClick={() => (window.location.href = "/")}>Back to home</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header variant="light" />
      <main className="flex-1">
        <div className="max-w-2xl mx-auto px-4 py-12 lg:py-16">
          <header className="mb-10 text-center">
            <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight">
              Refund Request Form
            </h1>
            <p className="mt-3 text-muted-foreground">
              We're sorry your order didn't work out. Fill in the form below and our support team
              will get back to you within 24–48 hours.
            </p>
          </header>

          <form onSubmit={onSubmit} className="bg-card rounded-2xl border border-border p-6 lg:p-10 shadow-sm">
            <Section title="Personal Information">
              <Field label="Full Name *">
                <Input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} maxLength={100} required />
              </Field>
              <Field label="Email Address *">
                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} maxLength={255} required />
              </Field>
              <Field label="Order Number *">
                <Input value={form.order_number} onChange={(e) => set("order_number", e.target.value)} maxLength={50} required />
              </Field>
              <Field label="Date of Purchase">
                <Input type="date" value={form.purchase_date} onChange={(e) => set("purchase_date", e.target.value)} />
              </Field>
            </Section>

            <Section title="Product Information">
              <Field label="Product Name">
                <Input value={form.product_name} onChange={(e) => set("product_name", e.target.value)} maxLength={200} />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Size">
                  <Input value={form.size} onChange={(e) => set("size", e.target.value)} maxLength={20} />
                </Field>
                <Field label="Color">
                  <Input value={form.color} onChange={(e) => set("color", e.target.value)} maxLength={30} />
                </Field>
                <Field label="Quantity">
                  <Input type="number" min={1} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="Tell us about your experience">
              <Field label="Overall, how satisfied are you with your purchase?">
                <RadioList
                  name="sat"
                  value={form.satisfaction}
                  onChange={(v) => set("satisfaction", v)}
                  options={[
                    "⭐⭐⭐⭐⭐ Very Satisfied",
                    "⭐⭐⭐⭐ Satisfied",
                    "⭐⭐⭐ Neutral",
                    "⭐⭐ Dissatisfied",
                    "⭐ Very Dissatisfied",
                  ]}
                />
              </Field>
              <Field label="Did the product meet your expectations?">
                <RadioList
                  name="met"
                  value={form.met_expectations}
                  onChange={(v) => set("met_expectations", v)}
                  options={["Yes, completely", "Mostly", "Partially", "No"]}
                />
              </Field>
              <Field label="Which best describes your reason for requesting a refund?">
                <RadioList
                  name="reason"
                  value={form.reason}
                  onChange={(v) => set("reason", v)}
                  options={[
                    "Product did not meet my expectations",
                    "Wrong size ordered",
                    "Wrong item received",
                    "Item arrived damaged",
                    "Item arrived defective",
                    "Shipping took too long",
                    "Product quality was not as expected",
                    "Ordered by mistake",
                    "Changed my mind",
                    "Found a better alternative",
                    "Received duplicate order",
                    "Other (please explain)",
                  ]}
                />
              </Field>
              <Field label="Please describe the reason for your refund request.">
                <Textarea rows={5} value={form.reason_details} onChange={(e) => set("reason_details", e.target.value)} maxLength={2000} />
              </Field>
            </Section>

            <Section title="Product Feedback">
              <Field label="What did you like about the product?">
                <Textarea rows={4} value={form.liked} onChange={(e) => set("liked", e.target.value)} maxLength={1000} />
              </Field>
              <Field label="What did you dislike about the product?">
                <Textarea rows={4} value={form.disliked} onChange={(e) => set("disliked", e.target.value)} maxLength={1000} />
              </Field>
              <Field label="How would you rate the product quality?">
                <RadioList
                  name="q"
                  value={form.quality_rating}
                  onChange={(v) => set("quality_rating", v)}
                  options={["Excellent", "Good", "Average", "Poor", "Very Poor"]}
                />
              </Field>
              <Field label="Was the product comfortable / easy to use?">
                <RadioList
                  name="c"
                  value={form.comfort}
                  onChange={(v) => set("comfort", v)}
                  options={["Yes", "Somewhat", "No", "Not applicable"]}
                />
              </Field>
              <Field label="Did the product match the photos and description on our website?">
                <RadioList
                  name="m"
                  value={form.matched_description}
                  onChange={(v) => set("matched_description", v)}
                  options={["Yes", "Mostly", "No"]}
                />
              </Field>
              <Field label="Would you purchase from us again?">
                <RadioList
                  name="again"
                  value={form.purchase_again}
                  onChange={(v) => set("purchase_again", v)}
                  options={["Definitely", "Maybe", "Probably not", "No"]}
                />
              </Field>
              <Field label="Would you recommend this product to a friend?">
                <RadioList
                  name="rec"
                  value={form.recommend}
                  onChange={(v) => set("recommend", v)}
                  options={["Yes", "Maybe", "No"]}
                />
              </Field>
            </Section>

            <Section title="Resolution Preference">
              <Field label="What would you prefer instead of a refund?">
                <RadioList
                  name="res"
                  value={form.resolution_preference}
                  onChange={(v) => set("resolution_preference", v)}
                  options={[
                    "Exchange for another size",
                    "Exchange for another color",
                    "Replacement product",
                    "Store Credit",
                    "Partial Refund",
                    "Full Refund",
                    "I'd like customer support to contact me first",
                  ]}
                />
              </Field>
            </Section>

            <Section title="Return Information">
              <Field label="Have you already shipped the item back?">
                <RadioList
                  name="ship"
                  value={form.already_shipped}
                  onChange={(v) => set("already_shipped", v)}
                  options={["Yes", "No"]}
                />
              </Field>
              <Field label="If yes, please provide the tracking number.">
                <Input value={form.tracking_number} onChange={(e) => set("tracking_number", e.target.value)} maxLength={100} />
              </Field>
            </Section>

            <Section title="Photo Upload">
              <p className="text-sm text-muted-foreground">
                Select what your photos show. After submitting, our support team will email you a
                secure link to upload the files.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PHOTO_TYPES.map((t) => (
                  <label key={t} className="flex items-center gap-2 p-3 rounded-lg border border-border cursor-pointer hover:bg-muted/50 transition">
                    <Checkbox checked={photoTypes.includes(t)} onCheckedChange={() => togglePhoto(t)} />
                    <span className="text-sm">{t}</span>
                  </label>
                ))}
              </div>
            </Section>

            <Section title="Additional Comments">
              <Field label="Is there anything else you'd like us to know?">
                <Textarea rows={4} value={form.additional_comments} onChange={(e) => set("additional_comments", e.target.value)} maxLength={2000} />
              </Field>
            </Section>

            <Section title="Confirmation">
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox
                  checked={form.confirm_accurate}
                  onCheckedChange={(v) => set("confirm_accurate", Boolean(v))}
                  className="mt-1"
                />
                <span className="text-sm">I confirm that the information provided is accurate.</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox
                  checked={form.confirm_reviewed_policy}
                  onCheckedChange={(v) => set("confirm_reviewed_policy", Boolean(v))}
                  className="mt-1"
                />
                <span className="text-sm">I have reviewed the store's Return & Refund Policy.</span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox
                  checked={form.confirm_understand}
                  onCheckedChange={(v) => set("confirm_understand", Boolean(v))}
                  className="mt-1"
                />
                <span className="text-sm">
                  I understand that submitting this request does not guarantee approval until it has
                  been reviewed by the support team.
                </span>
              </label>
            </Section>

            <div className="mt-10">
              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Refund Request"}
              </Button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
