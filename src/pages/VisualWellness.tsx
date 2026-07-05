import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";

const BRAND = "Visual Wellness Journal";

const NAV = [
  { to: "", label: "Home" },
  { to: "eye-health", label: "Eye Health" },
  { to: "nutrition", label: "Nutrition" },
  { to: "wellbeing", label: "Wellbeing" },
  { to: "about", label: "About" },
  { to: "contact", label: "Contact" },
];

const LEGAL = [
  { to: "about", label: "About Us" },
  { to: "privacy", label: "Privacy Policy" },
  { to: "terms", label: "Terms of Use" },
  { to: "cookies", label: "Cookie Policy" },
  { to: "medical-disclaimer", label: "Medical Disclaimer" },
  { to: "editorial", label: "Editorial Policy" },
  { to: "contact", label: "Contact" },
];

function useSetMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
  }, [title, description]);
}

function CookieBanner() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem("vwj_cookie_consent")) setVisible(true);
  }, []);
  if (!visible) return null;
  const accept = (v: string) => {
    localStorage.setItem("vwj_cookie_consent", v);
    setVisible(false);
  };
  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-50 bg-white border border-slate-200 shadow-lg rounded-xl p-4 text-sm text-slate-700">
      <p className="mb-3">
        We use essential, analytics and advertising cookies to improve your experience. Read our{" "}
        <Link to="/visual-wellness/cookies" className="text-sky-700 underline">
          Cookie Policy
        </Link>
        .
      </p>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => accept("essential")}
          className="px-3 py-1.5 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
        >
          Essential only
        </button>
        <button
          onClick={() => accept("all")}
          className="px-3 py-1.5 rounded-md bg-sky-600 text-white hover:bg-sky-700"
        >
          Accept all
        </button>
      </div>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/visual-wellness" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 flex items-center justify-center text-white font-bold">
            V
          </span>
          <span className="font-semibold text-slate-800 tracking-tight">{BRAND}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              end={n.to === ""}
              to={`/visual-wellness/${n.to}`}
              className={({ isActive }) =>
                `hover:text-sky-700 transition-colors ${isActive ? "text-sky-700 font-medium" : ""}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <button
          className="md:hidden text-slate-700"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      {open && (
        <nav className="md:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-3 text-sm">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              end={n.to === ""}
              to={`/visual-wellness/${n.to}`}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `py-1 ${isActive ? "text-sky-700 font-medium" : "text-slate-700"}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-100 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-3 text-sm text-slate-600">
        <div>
          <p className="font-semibold text-slate-800 mb-2">{BRAND}</p>
          <p>Educational content about eye health, nutrition and everyday wellbeing.</p>
        </div>
        <div>
          <p className="font-semibold text-slate-800 mb-2">Explore</p>
          <ul className="space-y-1.5">
            {LEGAL.map((l) => (
              <li key={l.to}>
                <Link to={`/visual-wellness/${l.to}`} className="hover:text-sky-700">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-800 mb-2">Disclaimer</p>
          <p>
            Educational content. Does not replace professional medical advice, diagnosis or treatment.
            Always consult a qualified healthcare provider.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {BRAND}. All rights reserved.
      </div>
    </footer>
  );
}

function Sidebar() {
  return (
    <aside className="space-y-6">
      <div className="rounded-xl border border-slate-100 bg-white p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Recent Articles</h3>
        <ul className="space-y-2 text-sm text-slate-600">
          <li>Small daily habits for visual comfort</li>
          <li>Foods rich in antioxidants and why they matter</li>
          <li>Screen time and rest: finding balance</li>
          <li>Hydration and everyday wellbeing</li>
        </ul>
      </div>
      <div className="rounded-xl border border-slate-100 bg-white p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Categories</h3>
        <ul className="space-y-2 text-sm text-slate-600">
          <li>Eye Health</li>
          <li>Nutrition</li>
          <li>Wellbeing</li>
          <li>Daily Habits</li>
        </ul>
      </div>
      <div className="rounded-xl border border-sky-100 bg-sky-50 p-5">
        <h3 className="font-semibold text-slate-800 mb-2">Newsletter</h3>
        <p className="text-sm text-slate-600 mb-3">
          Get weekly educational articles about visual wellbeing.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert("Thanks for subscribing.");
          }}
          className="flex flex-col gap-2"
        >
          <input
            type="email"
            required
            placeholder="Your email"
            className="w-full px-3 py-2 rounded-md border border-slate-200 text-sm"
          />
          <button className="w-full px-3 py-2 rounded-md bg-sky-600 text-white text-sm hover:bg-sky-700">
            Subscribe
          </button>
        </form>
      </div>
      <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs text-amber-900">
        Educational content. Does not replace medical advice.
      </div>
    </aside>
  );
}

function HighlightCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 hover:shadow-sm transition-shadow">
      <h3 className="font-semibold text-slate-800 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
    </div>
  );
}

function ArticlePage() {
  useSetMeta(
    "Small daily habits can support eye care | Visual Wellness Journal",
    "Learn how nutrients, balanced routines and simple habits may support natural eye function and overall wellbeing.",
  );
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-sky-50 to-white">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-medium text-sky-700 uppercase tracking-wider mb-3">
              Visual Wellbeing · Educational
            </p>
            <h1 className="font-semibold text-3xl md:text-4xl lg:text-5xl text-slate-900 leading-tight mb-4">
              Small daily habits can make a difference in caring for your vision
            </h1>
            <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-6">
              Learn how nutrients, a balanced routine and simple everyday care may support the natural
              functioning of your eyes and overall wellbeing.
            </p>
            <a
              href="#article"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 transition-colors"
            >
              Read the full article
            </a>
          </div>
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100">
            <img
              src="https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&w=1200&q=70"
              alt="Adult reading in a calm, natural environment"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Article + sidebar */}
      <section id="article" className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-3 gap-10">
        <article className="lg:col-span-2 prose prose-slate max-w-none">
          <h2 className="text-2xl font-semibold text-slate-900 mt-0">
            Why daily attention to eye health matters
          </h2>
          <p className="text-slate-700 leading-relaxed">
            Our eyes work continuously throughout the day, adapting to different lights, distances and
            tasks. In a routine filled with screens, artificial lighting and long hours of focus, it is
            natural to feel that a little more attention to visual wellbeing can be helpful. Small,
            consistent habits — rather than drastic changes — tend to be the most sustainable way to
            support this care over time.
          </p>

          <h2 className="text-2xl font-semibold text-slate-900">
            How modern routines can influence visual comfort
          </h2>
          <p className="text-slate-700 leading-relaxed">
            Prolonged screen time, poor lighting, insufficient sleep, low hydration and unbalanced meals
            are all common factors in modern life. Individually they may seem minor, but together they
            can influence how comfortable your eyes feel at the end of the day. Being mindful of these
            elements is a simple first step toward a more balanced routine.
          </p>

          <h3 className="text-xl font-semibold text-slate-900">
            Screen time, reading, sleep, nutrition and hydration
          </h3>
          <p className="text-slate-700 leading-relaxed">
            Taking short breaks during screen use, adjusting brightness, keeping a comfortable reading
            distance, prioritising quality sleep, eating a variety of fresh foods and drinking enough
            water are habits that support the body as a whole — and the eyes are part of that system.
          </p>

          <h2 className="text-2xl font-semibold text-slate-900">
            The role of nutrients for the body
          </h2>
          <p className="text-slate-700 leading-relaxed">
            A balanced diet provides the vitamins, minerals and antioxidants the body uses in its daily
            processes. Certain nutrients have been studied in the context of eye health and are commonly
            found in fruits, vegetables, seeds, fish and other whole foods.
          </p>

          <h3 className="text-xl font-semibold text-slate-900">
            Nutrients associated with supporting eye health
          </h3>
          <ul className="text-slate-700 leading-relaxed list-disc pl-5 space-y-1">
            <li>
              <strong>Lutein</strong> — a carotenoid found in leafy greens, studied for its antioxidant
              role.
            </li>
            <li>
              <strong>Zeaxanthin</strong> — often paired with lutein, present in colourful vegetables.
            </li>
            <li>
              <strong>Vitamin A</strong> — contributes to the maintenance of normal vision.
            </li>
            <li>
              <strong>Vitamin C</strong> — an antioxidant found in citrus fruits and berries.
            </li>
            <li>
              <strong>Vitamin E</strong> — present in nuts and seeds, supports cellular protection from
              oxidative stress.
            </li>
            <li>
              <strong>Zinc</strong> — a mineral involved in many bodily functions.
            </li>
            <li>
              <strong>Omega-3</strong> — found in fatty fish and some seeds.
            </li>
            <li>
              <strong>Natural antioxidants</strong> — abundant in a colourful, plant-rich diet.
            </li>
          </ul>

          <p className="text-slate-700 leading-relaxed">
            These nutrients do not cure diseases and are not a substitute for medical evaluation. They
            can, however, be part of a balanced and healthy routine that supports overall wellbeing.
            Emphasis should always be on a varied diet, adequate rest, visual pauses and regular
            check-ups with a qualified eye care professional.
          </p>

          <div className="rounded-xl border border-sky-100 bg-sky-50 p-5 my-8">
            <p className="text-sm text-slate-700 m-0">
              <strong>Important:</strong> the information in this article is educational and does not
              replace consultation with a healthcare professional. If you notice persistent discomfort,
              changes in your vision or any concerning symptoms, seek medical advice.
            </p>
          </div>

          {/* Highlight blocks */}
          <h3 className="text-xl font-semibold text-slate-900">Everyday areas to keep in mind</h3>
          <div className="grid sm:grid-cols-2 gap-4 not-prose">
            <HighlightCard
              title="Balanced nutrition"
              text="A variety of fresh, whole foods provides nutrients the body naturally uses every day."
            />
            <HighlightCard
              title="Breaks during screen use"
              text="Short, regular pauses can help your eyes rest during long visual tasks."
            />
            <HighlightCard
              title="Quality sleep"
              text="Restful sleep supports the body's natural recovery processes."
            />
            <HighlightCard
              title="Hydration"
              text="Drinking enough water throughout the day is part of an overall healthy routine."
            />
            <HighlightCard
              title="Professional follow-up"
              text="Regular visits to an eye care professional help keep track of your visual wellbeing."
            />
          </div>

          {/* Simple habits */}
          <h2 className="text-2xl font-semibold text-slate-900">Simple habits for your daily routine</h2>
          <ul className="text-slate-700 leading-relaxed list-disc pl-5 space-y-1">
            <li>Take short breaks every period of screen time.</li>
            <li>Keep good, comfortable lighting when reading or working.</li>
            <li>Avoid excessive screen exposure before going to sleep.</li>
            <li>Include foods rich in antioxidants in your meals.</li>
            <li>Drink water regularly throughout the day.</li>
            <li>Visit an ophthalmologist for regular check-ups.</li>
          </ul>

          {/* FAQ */}
          <h2 className="text-2xl font-semibold text-slate-900">Frequently asked questions</h2>
          <div className="space-y-4 not-prose">
            {[
              {
                q: "Can nutrients improve vision?",
                a: "Nutrients may support eye health as part of a balanced routine, but they do not replace professional diagnosis or treatment.",
              },
              {
                q: "Are lutein and zeaxanthin important?",
                a: "They are antioxidants found in foods and have been studied in relation to eye health.",
              },
              {
                q: "Do supplements replace a healthy diet?",
                a: "No. When appropriate, supplements may complement — not replace — a balanced and healthy routine.",
              },
              {
                q: "When should I see a professional?",
                a: "Whenever you experience discomfort, changes in vision, pain, sensitivity or persistent symptoms.",
              },
            ].map((f) => (
              <details
                key={f.q}
                className="rounded-xl border border-slate-100 bg-white p-4 group"
              >
                <summary className="cursor-pointer font-medium text-slate-800 list-none flex justify-between items-center">
                  {f.q}
                  <span className="text-sky-600 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-slate-600 text-sm mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>

          {/* Final CTA */}
          <div className="mt-10 rounded-2xl bg-gradient-to-br from-sky-50 to-emerald-50 border border-sky-100 p-6 md:p-8 not-prose text-center">
            <h3 className="text-xl md:text-2xl font-semibold text-slate-900 mb-3">
              Keep learning about visual wellbeing
            </h3>
            <p className="text-slate-700 text-sm md:text-base mb-5 max-w-2xl mx-auto">
              Want to better understand how daily habits and nutrients can be part of a caring routine
              for your eyes? Continue reading our educational content on visual wellbeing.
            </p>
            <Link
              to="/visual-wellness/eye-health"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-sky-600 text-white text-sm font-medium hover:bg-sky-700"
            >
              Explore more articles
            </Link>
          </div>
        </article>

        <Sidebar />
      </section>
    </>
  );
}

function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  useSetMeta(`${title} | ${BRAND}`, `${title} — ${BRAND}`);
  return (
    <section className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-6">{title}</h1>
      <div className="prose prose-slate max-w-none text-slate-700">{children}</div>
    </section>
  );
}

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This Privacy Policy explains how {BRAND} ("we", "us", "our") collects, uses and protects
        information when you visit our website. By using this website, you agree to the practices
        described below.
      </p>
      <h2>Information we collect</h2>
      <p>
        We may collect information you provide voluntarily (such as your email address when you
        subscribe to our newsletter or contact us) and technical information collected automatically
        (such as browser type, device, pages visited and approximate location) through cookies and
        analytics tools.
      </p>
      <h2>How we use information</h2>
      <p>
        We use information to operate the website, improve content, respond to inquiries, send
        educational updates you have requested and understand how visitors interact with our pages.
      </p>
      <h2>Cookies and analytics</h2>
      <p>
        We use essential cookies for the website to function properly and analytics/advertising
        cookies to measure performance and improve content. You can manage cookies through your
        browser settings or through the consent banner shown on our site.
      </p>
      <h2>Third-party services</h2>
      <p>
        We may use trusted third-party providers (such as analytics or email delivery services). These
        providers process data only as necessary to deliver their services.
      </p>
      <h2>Your rights</h2>
      <p>
        Depending on your location, you may have the right to access, correct or delete your personal
        data, or to object to certain processing. To exercise these rights, contact us through the
        details on our Contact page.
      </p>
      <h2>Data retention and security</h2>
      <p>
        We keep personal data only for as long as necessary for the purposes described above and take
        reasonable technical and organisational measures to protect it.
      </p>
      <h2>Contact</h2>
      <p>For any questions about this Privacy Policy, please contact us through our Contact page.</p>
    </LegalPage>
  );
}

function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <p>
        By accessing {BRAND}, you agree to these Terms of Use. If you do not agree, please do not use
        this website.
      </p>
      <h2>Purpose of the website</h2>
      <p>
        The content available on this website is provided for educational and informational purposes
        only. It does not constitute medical advice, diagnosis or treatment.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        {BRAND} is not responsible for decisions made based on the content of this website. Always
        consult a qualified healthcare professional before making changes to your routine, diet or use
        of supplements.
      </p>
      <h2>Intellectual property</h2>
      <p>
        All text, images, logos and other materials on this website are protected by intellectual
        property laws and may not be reproduced without prior authorisation.
      </p>
      <h2>Website changes</h2>
      <p>
        We may update, modify or remove content and functionality of the website at any time, without
        prior notice.
      </p>
      <h2>Applicable law</h2>
      <p>
        These Terms are governed by the applicable laws of the jurisdiction where the site owner is
        located.
      </p>
    </LegalPage>
  );
}

function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy">
      <p>
        This Cookie Policy explains how {BRAND} uses cookies and similar technologies to recognise
        you when you visit our website.
      </p>
      <h2>What are cookies</h2>
      <p>
        Cookies are small text files placed on your device when you visit a website. They help
        websites work efficiently and provide information to their owners.
      </p>
      <h2>Types of cookies we use</h2>
      <ul>
        <li>
          <strong>Essential cookies:</strong> required for the site to function correctly.
        </li>
        <li>
          <strong>Analytics cookies:</strong> help us understand how visitors interact with the site,
          so we can improve our content.
        </li>
        <li>
          <strong>Advertising cookies:</strong> used to measure the performance of educational
          campaigns and to show relevant content.
        </li>
      </ul>
      <h2>Managing cookies</h2>
      <p>
        You can accept or reject non-essential cookies through the consent banner on our site. You can
        also manage cookies through your browser settings at any time.
      </p>
    </LegalPage>
  );
}

function MedicalPage() {
  return (
    <LegalPage title="Medical Disclaimer">
      <p>
        The content published on {BRAND} is provided for educational and informational purposes only
        and does not constitute medical advice, diagnosis or treatment.
      </p>
      <p>
        Nothing on this website should be interpreted as a promise of cure, guaranteed result or
        replacement for consultation with a qualified healthcare professional. Individual responses to
        nutrition, habits and lifestyle changes vary from person to person.
      </p>
      <p>
        Always consult a physician or another qualified healthcare provider with any questions you may
        have regarding a medical condition, symptoms, medication, supplements or changes in your
        routine.
      </p>
      <p>
        If you notice persistent visual discomfort, pain, sensitivity, changes in vision or any
        concerning symptoms, seek medical attention promptly.
      </p>
    </LegalPage>
  );
}

function EditorialPage() {
  return (
    <LegalPage title="Editorial Policy">
      <p>
        At {BRAND}, our editorial mission is to share clear, balanced and educational content about
        eye health, nutrition and everyday wellbeing.
      </p>
      <h2>How we create our content</h2>
      <p>
        Our articles are written with an educational intent, reviewed for clarity and accuracy, and
        aim to reflect widely accepted general information. We do not publish content that promises
        cures, guaranteed outcomes or replacements for professional medical advice.
      </p>
      <h2>Sources and updates</h2>
      <p>
        We prioritise publicly available information from reputable general references. Articles may
        be reviewed and updated periodically to keep them relevant.
      </p>
      <h2>Independence</h2>
      <p>
        Our content is written with the goal of informing readers. Where sponsored or partner content
        appears, it will be clearly identified as such.
      </p>
      <h2>Feedback</h2>
      <p>
        If you notice something that could be improved in one of our articles, please contact us
        through our Contact page.
      </p>
    </LegalPage>
  );
}

function AboutPage() {
  return (
    <LegalPage title="About Us">
      <p>
        {BRAND} is an educational publication dedicated to sharing balanced information about eye
        health, nutrition and daily wellbeing. Our goal is to help readers build informed, sustainable
        habits — always alongside the guidance of qualified healthcare professionals.
      </p>
      <p>
        We believe that small, consistent choices can support the way we feel every day, and that
        clear, respectful information is an essential part of that journey.
      </p>
    </LegalPage>
  );
}

function ContactPage() {
  return (
    <LegalPage title="Contact">
      <p>
        For questions, feedback or editorial inquiries, please reach out through the form below. This
        website provides educational content only and does not offer medical consultations.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          alert("Thank you. We have received your message.");
        }}
        className="not-prose grid gap-3 max-w-lg"
      >
        <input
          required
          placeholder="Your name"
          className="px-3 py-2 rounded-md border border-slate-200 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Your email"
          className="px-3 py-2 rounded-md border border-slate-200 text-sm"
        />
        <textarea
          required
          rows={5}
          placeholder="Your message"
          className="px-3 py-2 rounded-md border border-slate-200 text-sm"
        />
        <button className="px-4 py-2 rounded-md bg-sky-600 text-white text-sm hover:bg-sky-700 w-fit">
          Send message
        </button>
      </form>
    </LegalPage>
  );
}

function CategoryPage({ title, intro }: { title: string; intro: string }) {
  return (
    <LegalPage title={title}>
      <p>{intro}</p>
      <p>
        Browse related educational articles from our journal below, and remember that this content is
        informational only and does not replace professional medical guidance.
      </p>
      <ul>
        <li>Small daily habits for visual comfort</li>
        <li>Foods rich in antioxidants and why they matter</li>
        <li>Screen time and rest: finding balance</li>
        <li>Hydration and everyday wellbeing</li>
      </ul>
      <p>
        <Link to="/visual-wellness" className="text-sky-700 underline">
          Back to the main article
        </Link>
      </p>
    </LegalPage>
  );
}

export default function VisualWellness() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans">
      <Header />
      <main>
        <Routes>
          <Route index element={<ArticlePage />} />
          <Route
            path="eye-health"
            element={
              <CategoryPage
                title="Eye Health"
                intro="Educational articles about visual comfort, everyday habits and general eye wellbeing."
              />
            }
          />
          <Route
            path="nutrition"
            element={
              <CategoryPage
                title="Nutrition"
                intro="A closer look at nutrients commonly found in a balanced diet and their role in daily wellbeing."
              />
            }
          />
          <Route
            path="wellbeing"
            element={
              <CategoryPage
                title="Wellbeing"
                intro="Balanced content about sleep, hydration, movement and other pillars of everyday health."
              />
            }
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="cookies" element={<CookiesPage />} />
          <Route path="medical-disclaimer" element={<MedicalPage />} />
          <Route path="editorial" element={<EditorialPage />} />
          <Route path="*" element={<ArticlePage />} />
        </Routes>
      </main>
      <Footer />
      <CookieBanner />
    </div>
  );
}
