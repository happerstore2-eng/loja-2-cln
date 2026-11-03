import { Link } from "react-router-dom";
import { Lock, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import logo from "@/assets/logo-white.png";

export const CHANEL_JAPAN_LINKS = [
  { slug: "shipping", label: "配送について" },
  { slug: "returns", label: "返品・返金" },
  { slug: "privacy", label: "プライバシーポリシー" },
  { slug: "terms", label: "利用規約" },
  { slug: "contact", label: "お問い合わせ" },
];

export function ChanelJapanHeader() {
  return <header className="bg-foreground text-background">
    <div className="overflow-hidden h-9 bg-campaign-accent text-campaign-accent-foreground text-xs">
      <div className="campaign-marquee flex h-full items-center whitespace-nowrap">
        {[0, 1].map(group => <div key={group} aria-hidden={group === 1} className="flex shrink-0">{[0, 1, 2, 3].map(i => <span key={i} className="px-6">✦ コレクション入れ替え · 日本国内送料無料</span>)}</div>)}
      </div>
    </div>
    <div className="flex h-16 items-center justify-center"><Link to="/ch-25-jp" aria-label="商品ページ"><img src={logo} alt="Panthari" className="h-10 w-auto" /></Link></div>
  </header>;
}

export function ChanelJapanFooter() {
  return <footer className="bg-foreground text-background pb-24">
    <div className="container grid grid-cols-2 md:grid-cols-4 gap-5 py-8 border-b border-background/20 text-xs">
      {[{ icon: Truck, title: "日本国内送料無料" }, { icon: RotateCcw, title: "30日間返品対応" }, { icon: ShieldCheck, title: "品質保証" }, { icon: Lock, title: "安全な暗号化決済" }].map(item => <div key={item.title} className="flex items-center gap-2"><item.icon className="h-4 w-4 shrink-0" />{item.title}</div>)}
    </div>
    <div className="container grid md:grid-cols-3 gap-8 py-10">
      <div><img src={logo} alt="Panthari" className="h-10 w-auto" /><p className="text-sm mt-4 text-background/70">日常に、さりげないラグジュアリーを。</p></div>
      <div><h3 className="font-semibold text-sm mb-4">お客様サポート</h3><ul className="space-y-3 text-xs text-background/70">{CHANEL_JAPAN_LINKS.map(link => <li key={link.slug}><Link to={`/ch-25-jp/${link.slug}`} className="hover:text-background">{link.label}</Link></li>)}</ul></div>
      <div className="text-xs space-y-3"><h3 className="font-semibold text-sm">お問い合わせ</h3><a href="mailto:support@pantharisports.com" className="break-all">support@pantharisports.com</a><p className="text-background/70">月曜日〜金曜日 9:00〜17:00（米国東部時間）</p><p className="flex items-center gap-2"><Lock className="h-3 w-3" />SSL暗号化通信</p></div>
    </div>
    <p className="border-t border-background/20 text-center py-5 text-[10px] text-background/60">© 2026 Panthari. 無断転載を禁じます。</p>
  </footer>;
}