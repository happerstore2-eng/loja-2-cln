import { Link } from "react-router-dom";
import { Instagram } from "lucide-react";
import logoWhite from "@/assets/logo-white.png";

const shopLinks = [
  { label: "新着", href: "/collection/new-arrivals" },
  { label: "人気商品", href: "/collection/best-sellers" },
  { label: "Nike", href: "/collection/nike" },
  { label: "Adidas", href: "/collection/adidas" },
  { label: "New Balance", href: "/collection/new-balance" },
  { label: "セール", href: "/collection/sale" },
];

const companyLinks = [
  { label: "会社概要", href: "#" },
  { label: "プライバシーポリシー", href: "/policies/privacy" },
  { label: "利用規約", href: "/policies/terms" },
];

export const FooterJP = () => {
  return (
    <footer className="bg-footer text-footer-foreground">
      <div className="container mx-auto px-4 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">ショップ</h4>
            <ul className="space-y-3">
              {shopLinks.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm text-footer-foreground/60 hover:text-footer-foreground transition-colors">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">カスタマーサポート</h4>
            <div className="space-y-3 text-sm text-footer-foreground/60">
              <p>ご注文に関してお困りですか？サポートチームがお手伝いします。</p>
              <p>メール: support@pantharisports.com</p>
              <p className="pt-2 font-semibold text-footer-foreground/80">営業時間（日本時間）:</p>
              <p>月曜日〜金曜日: 22:00 〜 翌6:00</p>
              <p className="text-xs italic">24時間以内にご返信いたします。</p>
            </div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">会社情報</h4>
            <div className="space-y-2 text-sm text-footer-foreground/60">
              <p className="font-semibold text-footer-foreground/80">MKT MRQS LLC</p>
              <p>1209 Mountain Road Pl NE, Ste R</p>
              <p>Albuquerque, NM 87110</p>
              <p>アメリカ合衆国</p>
              <p className="pt-2">EIN: 98-1835099</p>
            </div>
            <ul className="space-y-3 mt-6">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-footer-foreground/60 hover:text-footer-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 lg:col-span-1">
            <h4 className="text-xs uppercase tracking-[0.2em] font-semibold mb-6">メールマガジン登録</h4>
            <p className="text-sm text-footer-foreground/60 mb-4">限定ドロップ＆特典情報をお届け。</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex max-w-sm">
              <input
                type="email"
                placeholder="メールアドレス"
                className="min-w-0 flex-1 px-4 py-2.5 text-sm bg-footer-foreground/10 border border-footer-foreground/20 text-footer-foreground placeholder:text-footer-foreground/40 focus:outline-none rounded-l-full"
              />
              <button type="submit" className="shrink-0 px-5 py-2.5 bg-footer-foreground text-footer text-xs uppercase tracking-[0.1em] font-semibold rounded-r-full">
                登録
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="border-t border-footer-foreground/10 py-6">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <img src={logoWhite} alt="Panthari" className="h-6 opacity-40" />
          <div className="flex items-center gap-4">
            <a href="https://www.instagram.com/pantharisneakers" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-footer-foreground/40 hover:text-footer-foreground transition-colors">
              <Instagram className="h-5 w-5" />
            </a>
            <p className="text-xs text-footer-foreground/40">
              © 2026 Panthari Sneakers. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
