import { Link, useLocation } from "react-router-dom";
import { ChanelJapanHeader, ChanelJapanFooter } from "@/components/ChanelJapanLayout";

const CONTENT: Record<string, { title: string; paragraphs: string[] }> = {
  shipping: { title: "配送について", paragraphs: ["日本国内への配送は無料です。ご注文後の発送予定日は商品ページに表示されます。", "通常のお届け目安は発送から5〜7営業日です。配送状況により前後する場合があります。", "発送後、追跡情報をメールでお知らせします。配送に関するお問い合わせには、ご注文番号を添えてご連絡ください。"] },
  returns: { title: "返品・返金について", paragraphs: ["商品到着後30日以内の返品を受け付けます。商品は未使用で、タグ・付属品・元の梱包が揃っている必要があります。", "返品をご希望の場合は、ご注文番号を添えてサポートにご連絡ください。返品手順をご案内します。", "返品商品の確認後、通常5〜7営業日以内に元のお支払い方法へ返金します。使用済み、破損、改変された商品は返品できません。", "不良品や配送中の破損があった場合は、速やかにサポートへご連絡ください。"] },
  privacy: { title: "プライバシーポリシー", paragraphs: ["Panthariはお客様の個人情報を大切に取り扱います。ご注文時に、お名前、メールアドレス、配送先、お支払いに必要な情報を取得します。", "取得した情報は、ご注文の処理、配送、ご連絡、サービスの改善、不正利用の防止に使用します。個人情報を販売することはありません。", "決済や配送など、サービス提供に必要な範囲で委託先に情報を共有します。通信はSSLで暗号化されます。", "サイトの利便性向上とアクセス解析のためCookieを使用します。設定はブラウザで管理できます。個人情報の確認・修正・削除についてはサポートへご連絡ください。"] },
  terms: { title: "利用規約", paragraphs: ["本サイトをご利用いただくことで、本規約に同意したものとします。購入には18歳以上、または保護者の同意が必要です。", "この日本向け商品ページの価格は日本円で表示されます。最終的なお支払い金額、税金、配送条件は決済画面でご確認ください。商品は在庫状況により販売を終了する場合があります。", "ご注文は安全な外部決済サービスで処理されます。ご注文をお受けできない場合はご連絡します。", "本サイトの画像、文章、ロゴなどを無断で利用することはできません。配送・返品については各専用ページをご確認ください。"] },
  contact: { title: "お問い合わせ", paragraphs: ["商品、配送、返品についてのご相談は、下記メールアドレスへお問い合わせください。", "support@pantharisports.com", "受付時間：月曜日〜金曜日 9:00〜17:00（米国東部時間）", "ご注文に関するお問い合わせには、ご注文番号を添えてください。返品・返金のお申し込みもメールで承ります。"] },
};

export default function ChanelJapanInfoPage() {
  const slug = useLocation().pathname.split('/').pop() ?? '';
  const content = CONTENT[slug];
  return <div lang="ja" translate="no" data-no-translate className="min-h-screen bg-background text-foreground">
    <ChanelJapanHeader />
    <main className="container max-w-3xl py-12 px-4 min-h-[60vh]">
      <Link to="/ch-25-jp" className="text-sm text-muted-foreground">← 商品ページへ戻る</Link>
      <h1 className="text-3xl font-serif mt-8 mb-8">{content?.title ?? "ページが見つかりません"}</h1>
      <div className="space-y-6 text-sm leading-loose text-muted-foreground">{content?.paragraphs.map(paragraph => <p key={paragraph}>{paragraph.includes('@') ? <a href="mailto:support@pantharisports.com">{paragraph}</a> : paragraph}</p>)}</div>
    </main>
    <ChanelJapanFooter />
  </div>;
}