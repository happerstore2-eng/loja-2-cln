import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Link, useParams } from "react-router-dom";

const policies: Record<string, { title: string; content: string[] }> = {
  privacy: {
    title: "Privacy Policy",
    content: [
      "At Panthari Sneakers, we take your privacy seriously. This policy explains how we collect, use, and protect your personal information when you visit our website or make a purchase.",
      "**Information We Collect:** We collect information you provide directly, such as your name, email address, shipping address, and payment information when you place an order. We also automatically collect certain data like your IP address, browser type, and browsing behavior through cookies.",
      "**How We Use Your Information:** Your information is used to process and fulfill orders, communicate with you about your purchases, send promotional emails (with your consent), improve our website and services, and prevent fraud.",
      "**Data Sharing:** We do not sell your personal data. We may share information with trusted third-party service providers who help us operate our business (payment processors, shipping carriers, email marketing platforms). These partners are bound by strict confidentiality agreements.",
      "**Data Security:** We implement industry-standard security measures including SSL encryption, secure payment processing, and regular security audits to protect your information.",
      "**Your Rights:** You have the right to access, correct, or delete your personal data at any time. You can also opt out of marketing communications. Contact us at privacy@panthari.com for any requests.",
      "**Cookies:** We use cookies to enhance your browsing experience, remember your preferences, and analyze site traffic. You can manage cookie preferences through your browser settings.",
      "This policy was last updated on March 24, 2026. We may update this policy periodically and will notify you of significant changes.",
    ],
  },
  terms: {
    title: "Terms of Service",
    content: [
      "Welcome to Panthari Sneakers. By accessing and using our website, you agree to be bound by these Terms of Service. Please read them carefully before making any purchases.",
      "**Eligibility:** You must be at least 18 years old or have parental consent to use our services and make purchases. By placing an order, you confirm that you meet these requirements.",
      "**Products & Pricing:** All products displayed on our website are subject to availability. We reserve the right to modify prices, discontinue products, or limit quantities without prior notice. Prices are displayed in US dollars and do not include applicable taxes or shipping fees unless otherwise stated.",
      "**Orders & Payment:** By placing an order, you are making an offer to purchase. We reserve the right to accept or decline any order. Payment is processed securely through our third-party payment providers. All transactions are encrypted and secure.",
      "**Authenticity Guarantee:** All sneakers sold through Panthari are 100% authentic. Every pair is verified and quality-checked before dispatch. We stand behind the authenticity of every product we sell.",
      "**Intellectual Property:** All content on this website, including logos, images, text, and design, is the property of Panthari Sneakers and is protected by intellectual property laws. Unauthorized use is prohibited.",
      "**Limitation of Liability:** Panthari Sneakers shall not be liable for any indirect, incidental, or consequential damages arising from the use of our website or products, to the fullest extent permitted by law.",
      "**Governing Law:** These terms are governed by the laws of the jurisdiction in which Panthari Sneakers operates. Any disputes shall be resolved through binding arbitration.",
      "For questions about these terms, contact us at legal@panthari.com.",
    ],
  },
  shipping: {
    title: "Shipping Policy",
    content: [
      "At Panthari Sneakers, we're committed to delivering your sneakers quickly and safely. Here's everything you need to know about our shipping process.",
      "**Free Express Shipping:** All orders ship free via express delivery. No minimum order value required. We believe premium service should come standard.",
      "**Processing Time:** Orders are processed within 24 hours of payment confirmation (excluding weekends and holidays). You'll receive a confirmation email with tracking information once your order ships.",
      "**Delivery Times:** Standard delivery takes 3-5 business days within the continental US. Express shipping (2-3 business days) is available at no extra cost. International shipping takes 7-14 business days depending on destination.",
      "**Tracking:** Every order includes real-time tracking. You'll receive tracking updates via email at each stage of delivery. You can also track your order through your account dashboard.",
      "**Packaging:** All sneakers are shipped in their original brand boxes, carefully wrapped in protective packaging to ensure they arrive in perfect condition. We use eco-friendly packaging materials whenever possible.",
      "**International Orders:** We ship to select international destinations. Import duties and taxes may apply and are the responsibility of the buyer. Delivery times vary by country.",
      "**Lost or Damaged Packages:** If your package is lost or arrives damaged, contact our support team immediately at shipping@panthari.com. We'll work with the carrier to resolve the issue promptly.",
    ],
  },
  returns: {
    title: "Return & Refund Policy",
    content: [
      "We want you to be completely satisfied with your purchase. If you're not happy with your order, we offer hassle-free returns within 30 days.",
      "**30-Day Return Window:** You have 30 days from the delivery date to initiate a return. Items must be unworn, in original condition, and in their original packaging with all tags attached.",
      "**How to Initiate a Return:** Contact our support team at returns@panthari.com with your order number. We'll provide a prepaid return shipping label and instructions. Simply pack the item securely and drop it off at the nearest carrier location.",
      "**Refund Process:** Once we receive and inspect the returned item, your refund will be processed within 5-7 business days. Refunds are issued to the original payment method. You'll receive an email confirmation when your refund is processed.",
      "**Exchanges:** Want a different size or style? Contact us and we'll arrange an exchange. Subject to availability, exchanges are processed as priority orders for faster delivery.",
      "**Non-Returnable Items:** Items that have been worn, damaged, or altered cannot be returned. Sale items marked as 'Final Sale' are not eligible for returns or exchanges.",
      "**Defective Products:** If you receive a defective product, contact us immediately. We'll arrange a free return and send a replacement or issue a full refund at your preference.",
      "For any return-related questions, reach out to our support team at returns@panthari.com. We're here to help!",
    ],
  },
};

const PolicyPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const policy = slug ? policies[slug] : null;

  if (!policy) {
    return (
      <div className="min-h-screen bg-background">
        <AnnouncementBar />
        <Header />
        <div className="container mx-auto px-4 py-32 text-center">
          <p className="text-lg text-muted-foreground">Page not found</p>
          <Link to="/" className="btn-primary inline-block mt-6">Back to Shop</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-8">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground">{policy.title}</span>
        </div>
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl lg:text-5xl tracking-tight mb-10">{policy.title}</h1>
          <div className="space-y-6">
            {policy.content.map((paragraph, i) => {
              const parts = paragraph.split(/(\*\*[^*]+\*\*)/g);
              return (
                <p key={i} className="text-sm leading-relaxed text-muted-foreground">
                  {parts.map((part, j) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <strong key={j} className="text-foreground font-semibold">{part.slice(2, -2)}</strong>
                    ) : (
                      <span key={j}>{part}</span>
                    )
                  )}
                </p>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PolicyPage;