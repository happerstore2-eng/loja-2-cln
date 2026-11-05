import chanelBlack from "@/assets/chanel25black/image-223.png.asset.json";
import chanelBlack2 from "@/assets/chanel25black/bag-main.png.asset.json";
import chanelBlack3 from "@/assets/chanel25black/bag-hero-new.png.asset.json";
import chanelWhite from "@/assets/chanel25white/bag-main.png.asset.json";
import chanelWhite2 from "@/assets/chanel25white/bag-2.png.asset.json";
import chanelWhite3 from "@/assets/chanel25white/bag-3.png.asset.json";
import chanelWhite4 from "@/assets/chanel25white/bag-4.png.asset.json";
import chanelSilver from "@/assets/chanel25silver/bag-main.png.asset.json";
import chanelSilver2 from "@/assets/chanel25silver/bag-2.png.asset.json";
import chanelSilver3 from "@/assets/chanel25silver/bag-3.png.asset.json";
import chanelBurgundy from "@/assets/chanel25burgundy/bag-main.png.asset.json";
import chanelBurgundy2 from "@/assets/chanel25burgundy/bag-2.png.asset.json";
import chanelBurgundy3 from "@/assets/chanel25burgundy/bag-3.png.asset.json";
import chanelBurgundy4 from "@/assets/chanel25burgundy/bag-4.png.asset.json";
import lvMain from "@/assets/lv-neverfull/bag-main.png.asset.json";
import lvSide from "@/assets/lv-neverfull/bag-side.png.asset.json";
import lvInterior from "@/assets/lv-neverfull/bag-interior.png.asset.json";
import lvModel from "@/assets/lv-neverfull/bag-model.png.asset.json";
import noirMain from "@/assets/lv-neverfull-noir/bag-main.png.asset.json";
import noirFront from "@/assets/lv-neverfull-noir/bag-front.png.asset.json";
import noirInterior from "@/assets/lv-neverfull-noir/bag-interior.png.asset.json";
import noirDetail from "@/assets/lv-neverfull-noir/bag-detail.png.asset.json";
import boulogneMain from "@/assets/lv-boulogne/bag-main.png.asset.json";
import boulogneFront from "@/assets/lv-boulogne/bag-front.png.asset.json";
import boulogneSide from "@/assets/lv-boulogne/bag-side.png.asset.json";
import boulogneInterior from "@/assets/lv-boulogne/bag-interior.png.asset.json";
import tabbyMain from "@/assets/coach-tabby/bag-main.png.asset.json";
import tabbySide from "@/assets/coach-tabby/bag-side.png.asset.json";
import tabbyInterior from "@/assets/coach-tabby/bag-interior.png.asset.json";
import tabbyDetail from "@/assets/coach-tabby/bag-detail.png.asset.json";
import tabby26Main from "@/assets/coach-tabby-26/img-266.png.asset.json";
import tabby26Front from "@/assets/coach-tabby-26/img-262.png.asset.json";
import tabby26Side from "@/assets/coach-tabby-26/img-263.png.asset.json";
import tabby26Back from "@/assets/coach-tabby-26/img-264.png.asset.json";
import tabby26Model from "@/assets/coach-tabby-26/img-265.png.asset.json";
import kitHero from "@/assets/ysl-heels-bag/hero.png.asset.json";
import kitShoe1 from "@/assets/ysl-heels/img-233.png.asset.json";
import kitShoe2 from "@/assets/ysl-heels/img-234.png.asset.json";
import kitShoe3 from "@/assets/ysl-heels/img-235.png.asset.json";

import { isBrandUnlocked } from "@/lib/brandUnlock";

export interface WhopBag {
  /** URL slug: /w/<slug> */
  slug: string;
  /** Key used by the static catalog / review overrides. */
  catalogKey: string;
  /** Brand-free product name (also used on Whop). */
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  price: number;
  compare: number;
  images: string[];
  /** Optional free gift shown on the product page and checkout summary. */
  gift?: string;
  /** Legacy metadata retained for order-history compatibility; storefront checkout does not use it. */
  planId?: string;
}

export const WHOP_BAGS: WhopBag[] = [
  {
    slug: "b25-blk",
    catalogKey: "chanel-25-mini",
    name: "Mini Bag 25 - Black",
    tagline: "Quilted leather, gold-tone chain, timeless silhouette.",
    description:
      "Mini Bag 25 in black quilted leather with polished gold-tone hardware and an adjustable chain strap. Fully lined interior with an inner pocket. Approx. 18 x 18 x 9 cm. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Soft quilted premium leather",
      "Polished gold-tone hardware",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Everyday mini format",
    ],
    price: 389,
    compare: 6900,
    images: [chanelBlack.url, chanelBlack2.url, chanelBlack3.url],
    planId: "plan_srylKCRrb1OuP",
  },
  {
    slug: "b25-wht",
    catalogKey: "chanel-25-mini-white",
    name: "Mini Bag 25 - White",
    tagline: "Ivory quilted leather with a soft, luminous finish.",
    description:
      "Mini Bag 25 in white quilted leather with gold-tone hardware and adjustable chain strap. Fully lined interior. Approx. 18 x 18 x 9 cm. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Soft quilted premium leather",
      "Luminous ivory finish",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Everyday mini format",
    ],
    price: 389,
    compare: 6900,
    images: [chanelWhite.url, chanelWhite2.url, chanelWhite3.url, chanelWhite4.url],
    planId: "plan_RW86XxPdhXSKS",
  },
  {
    slug: "b25-slv",
    catalogKey: "chanel-25-mini-silver",
    name: "Mini Bag 25 - Silver",
    tagline: "Metallic quilted leather for evening statements.",
    description:
      "Mini Bag 25 in metallic silver quilted leather with matching hardware and adjustable chain strap. Fully lined interior. Approx. 18 x 18 x 9 cm. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Metallic quilted leather",
      "Tone-on-tone hardware",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Evening-ready mini format",
    ],
    price: 389,
    compare: 6900,
    images: [chanelSilver.url, chanelSilver2.url, chanelSilver3.url],
    planId: "plan_3271NXAJvpW35",
  },
  {
    slug: "b25-brg",
    catalogKey: "chanel-25-mini-burgundy",
    name: "Mini Bag 25 - Burgundy",
    tagline: "Deep wine tone in soft quilted leather.",
    description:
      "Mini Bag 25 in burgundy quilted leather with gold-tone hardware and adjustable chain strap. Fully lined interior. Approx. 18 x 18 x 9 cm. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Soft quilted premium leather",
      "Rich burgundy tone",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Everyday mini format",
    ],
    price: 389,
    compare: 6900,
    images: [chanelBurgundy.url, chanelBurgundy2.url, chanelBurgundy3.url, chanelBurgundy4.url],
    planId: "plan_qcgq1EKEEpWPY",
  },
  {
    slug: "tote-gm-bge",
    catalogKey: "lv-neverfull-gm",
    name: "Classic Tote GM - Beige",
    tagline: "Roomy monogram-style tote for everyday carry.",
    description:
      "Large structured tote in coated canvas with leather trim and a matching removable pouch. Spacious open interior with inner pocket, comfortable shoulder handles. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Durable coated canvas with leather trim",
      "Large everyday capacity",
      "Removable matching pouch",
      "Comfortable shoulder handles",
      "Reinforced stitching",
    ],
    price: 330,
    compare: 1100,
    images: [lvMain.url, lvSide.url, lvInterior.url, lvModel.url],
    planId: "plan_h3x6Hb747ymkt",
  },
  {
    slug: "tote-mm-nr",
    catalogKey: "lv-neverfull-noir",
    name: "Classic Tote MM - Black Embossed",
    tagline: "Embossed black leather, softly structured.",
    description:
      "Medium tote in embossed black grained leather with matching removable pouch. Soft, roomy interior with inner pocket and comfortable shoulder handles. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Embossed grained leather",
      "Medium everyday capacity",
      "Removable matching pouch",
      "Comfortable shoulder handles",
      "Fully lined interior",
    ],
    price: 400,
    compare: 3800,
    images: [noirMain.url, noirFront.url, noirInterior.url, noirDetail.url],
    planId: "plan_LRCWQ7BxvfVi0",
  },
  {
    slug: "mono-sh",
    catalogKey: "lv-boulogne",
    name: "Monogram Shoulder Bag",
    tagline: "Compact crescent shape with an adjustable strap.",
    description:
      "Compact shoulder bag in monogram-style coated canvas with leather trim and adjustable strap. Zip closure and lined interior. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Coated canvas with leather trim",
      "Adjustable shoulder strap",
      "Smooth zip closure",
      "Lined interior",
      "Compact daily silhouette",
    ],
    price: 310,
    compare: 1875,
    images: [boulogneMain.url, boulogneFront.url, boulogneSide.url, boulogneInterior.url],
    planId: "plan_Yyq85PLl6nyj8",
  },
  {
    slug: "sh-20",
    catalogKey: "coach-tabby",
    name: "Shoulder Bag 20",
    tagline: "Polished leather with a turn-lock closure.",
    description:
      "Structured shoulder bag in smooth leather with turn-lock closure, chain-and-leather strap and lined interior with card slots. Approx. 20 cm. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Smooth polished leather",
      "Signature turn-lock closure",
      "Chain-and-leather strap",
      "Lined interior with card slots",
      "Compact 20 cm format",
    ],
    price: 300,
    compare: 349,
    images: [tabbyMain.url, tabbySide.url, tabbyInterior.url, tabbyDetail.url],
    planId: "plan_9a9lUyNCjDzwf",
  },
  {
    slug: "sh-26-brn",
    catalogKey: "coach-tabby-26-brown",
    name: "Coach Tabby 26 + Cherry Keychain Gift",
    tagline: "Taupe-brown pebbled leather with a sculpted turn-lock closure.",
    description:
      "Structured 26 cm shoulder bag in taupe-brown pebbled leather with a sculpted turn-lock closure, detachable leather shoulder strap and a longer crossbody strap. Fully lined interior with card slots. Includes a free exclusive cherry leather keychain. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Soft pebbled leather in taupe brown",
      "Sculpted turn-lock closure with brass-tone hardware",
      "Two straps: shoulder and crossbody",
      "Fully lined interior with card slots",
      "Free exclusive cherry keychain included",
    ],
    price: 340,
    compare: 690,
    gift: "Free Gift: Exclusive Cherry Keychain",
    images: [tabby26Main.url, tabby26Front.url, tabby26Side.url, tabby26Back.url, tabby26Model.url],
  },
  {
    slug: "hh-kit",
    catalogKey: "ysl-heels-bag",
    name: "Heels + Handbag Kit",
    tagline: "Monogram-style heels with a complimentary matching handbag.",
    description:
      "Signature monogram-style heels paired with a complimentary matching handbag. Premium leather upper, cushioned insole and sculpted heel; the handbag features a magnetic flap and adjustable strap. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: [
      "Premium leather upper",
      "Sculpted, walkable heel",
      "Cushioned insole",
      "Free matching handbag included",
      "Ships within 72 business hours",
    ],
    price: 409,
    compare: 4900,
    images: [kitHero.url, kitShoe1.url, kitShoe2.url, kitShoe3.url],
    planId: "plan_MjBFNEWdS0ukD",
  },
  {
    slug: "city-blk",
    catalogKey: "medium-le-city-bag-in-black-balenciaga",
    name: "Medium City Bag - Black",
    tagline: "Medium city bag in black grained leather with polished hardware, top handles and a removable shoulder strap.",
    description: "Medium city bag in black grained leather with polished hardware, top handles and a removable shoulder strap. Zip closure, lined interior with inner pocket. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 460,
    compare: 4800,
    images: ["https://balenciaga.dam.kering.com/asset/79c9b8b0-4605-42cf-83c7-290499bf1983/Large/8657602ACLR1000_F.jpg?v=1", "https://balenciaga.dam.kering.com/asset/98488a83-a790-4e58-8737-8066c682f8bb/Large/8657602ACLR1000_J.jpg?v=1", "https://balenciaga.dam.kering.com/asset/74bbf114-1070-4ae3-89c5-a195b77765cf/Large/8657602ACLR1000_D.jpg?v=1", "https://balenciaga.dam.kering.com/asset/41386cc0-1d85-45d9-8ea2-ae6f2ffd82cc/Large/8657602ACLR1000_A.jpg?v=1", "https://balenciaga.dam.kering.com/asset/017f6415-b7b1-4b27-9706-3f3f62f78738/Large/8657602ACLR1000_E.jpg?v=1"],
    planId: "plan_ZzDorG5wBEfui",
  },
  {
    slug: "clsq-sh-nat",
    catalogKey: "celine-classique-triomphe-bag-in-natural-calfskin-leather",
    name: "Classique Shoulder Bag - Natural Calfskin",
    tagline: "Structured shoulder bag in natural calfskin leather with gold-tone clasp closure and adjustable strap.",
    description: "Structured shoulder bag in natural calfskin leather with gold-tone clasp closure and adjustable strap. Fully lined interior with card slots. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 410,
    compare: 8000,
    images: ["https://image.celine.com/asset/9154eb06-393a-40e5-9061-e4fad7e57542/187363BFN-04LU_1_LIB.jpg?V2&im=Resize=(1440)", "https://image.celine.com/asset/d7fef864-967d-4357-8c47-351ee0e228b4/187363BFN-04LU_2_LIB.jpg?V2&im=Resize=(1440)", "https://image.celine.com/asset/741c9c71-2af5-42a3-8beb-a71b6f056e50/187363BFN-04LU_3_LIB.jpg?V2&im=Resize=(1440)", "https://image.celine.com/asset/9095444a-fb0f-4e16-8807-1089fcc03c8a/187363BFN-04LU_4_WIN21_W.tif?im=Resize=(1440)", "https://image.celine.com/asset/5bfe7dfc-81a0-4bb0-bc76-aa97cfb38fd1/187363BFN-04LU_5_LIB.jpg?V2&im=Resize=(1440)"],
    planId: "plan_ZpCsELTlMGVF1",
  },
  {
    slug: "smc-bag",
    catalogKey: "gucci-dionysus-super-mini-supreme-bag",
    name: "Super Mini Chain Bag",
    tagline: "Super mini shoulder bag in coated canvas with leather trim, sliding chain strap and a sculpted closure.",
    description: "Super mini shoulder bag in coated canvas with leather trim, sliding chain strap and a sculpted closure. Lined interior with card slot. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 330,
    compare: 3300,
    images: ["https://bobags.com.br/assets-v2/products/bolsa-dionysus-super-mini-supreme-gc447-9394adf430dd89ba10535b4da647548fd61ca603.png?w=1600&cache=d4b44564722748239b0dcf03249071f80c913&fm=webp&s=5f5f850991f42aa43835bdf67f356d7f", "https://bobags.com.br/assets-v2/products/bolsa-dionysus-super-mini-supreme-gc447-b22e5d051593665da37cf869f0050d5631e37857.png?w=1600&cache=d4b44564722748239b0dcf03249071f80c913&fm=webp&s=3bad0d62822fbef56aadba917eaf9337", "https://bobags.com.br/assets-v2/products/bolsa-dionysus-super-mini-supreme-gc447-c70c8a1cde2b612fb465877c1b2fdb597d23bb41.png?w=1600&cache=d4b44564722748239b0dcf03249071f80c913&fm=webp&s=3ff3c901ac8646bb86159645ec003bff", "https://bobags.com.br/assets-v2/products/bolsa-dionysus-super-mini-supreme-gc447-994be4f6dd37f6aabe05651558f13906bcc24768.jpg?w=1600&cache=d4b44564722748239b0dcf03249071f80c913&fm=webp&s=7aed7d108c15a2765429f5f10cdb6709"],
    planId: "plan_JTZhI1FLgHd1B",
  },
  {
    slug: "web-str",
    catalogKey: "gucci-ophidia-mini-bag",
    name: "Mini Web Stripe Bag",
    tagline: "Mini shoulder bag in coated canvas with signature web stripe, leather trim and adjustable strap.",
    description: "Mini shoulder bag in coated canvas with signature web stripe, leather trim and adjustable strap. Zip closure and lined interior. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 360,
    compare: 980,
    images: ["https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/7/6/764960facjt9641_1.jpg?ts=20260506022536", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/7/6/764960facjt9641_2.jpg?ts=20260506022536", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/7/6/764960facjt9641_4.jpg?ts=20260506022536", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/7/6/764960facjt9641_5.jpg?ts=20260506022536", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/7/6/764960facjt9641_6.jpg?ts=20260506022536"],
    planId: "plan_YBe5PBXV3G5Ly",
  },
  {
    slug: "dome-bb",
    catalogKey: "louis-vuitton-alma-bb-bag",
    name: "Structured Dome Bag BB",
    tagline: "Structured dome-shaped handbag in coated canvas with leather trim, top handles and a removable shoulder strap.",
    description: "Structured dome-shaped handbag in coated canvas with leather trim, top handles and a removable shoulder strap. Zip closure and lined interior. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 340,
    compare: 1900,
    images: ["https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM2_Front%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM1_Side%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM1_Interior%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM1_Interior2%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM1_Detail%20view.png?wid=1090&hei=1090"],
    planId: "plan_xP6cZXUnyLyaM",
  },
  {
    slug: "chn-poch",
    catalogKey: "louis-vuitton-pochette-felicie",
    name: "Chain Pochette Bag",
    tagline: "Slim pochette in coated canvas with leather trim and a fine gold-tone chain strap.",
    description: "Slim pochette in coated canvas with leather trim and a fine gold-tone chain strap. Includes removable card holder and zip pouch. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 330,
    compare: 2400,
    images: ["https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM2_Front%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM1_Side%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM1_Interior%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM1_Interior2%20view.png?wid=1090&hei=1090", "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM1_Detail%20view.png?wid=1090&hei=1090"],
    planId: "plan_EPRKa65OeIoMS",
  },
  {
    slug: "sig-cross",
    catalogKey: "mini-rowan-crossbody-bag-in-signature-canvas-coach",
    name: "Mini Signature Canvas Crossbody",
    tagline: "Mini crossbody bag in signature coated canvas with leather trim, zip closure and adjustable strap.",
    description: "Mini crossbody bag in signature coated canvas with leather trim, zip closure and adjustable strap. Lined interior with card slots. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 300,
    compare: 680,
    images: ["https://s7d2.scene7.com/is/image/Coach/cw329_imxaq_a0?$desktopProduct$", "https://s7d2.scene7.com/is/image/Coach/cw329_imxaq_a3?$desktopProduct$", "https://s7d2.scene7.com/is/image/Coach/cw329_imxaq_a5?$desktopProduct$", "https://s7d2.scene7.com/is/image/Coach/cw329_imxaq_a6?$desktopProduct$", "https://s7d2.scene7.com/is/image/Coach/cw329_imxaq_a8?$desktopProduct$"],
    planId: "plan_q9GQSzTyc51ab",
  },
  {
    slug: "vanity-lmb",
    catalogKey: "mini-ysl-vanity-bag-in-lambskin-leather",
    name: "Mini Vanity Bag - Lambskin",
    tagline: "Mini vanity bag in quilted lambskin leather with polished hardware, top handle and removable shoulder strap.",
    description: "Mini vanity bag in quilted lambskin leather with polished hardware, top handle and removable shoulder strap. Structured, fully lined interior. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 325,
    compare: 3800,
    images: ["https://saint-laurent.dam.kering.com/m/595663833628267/Large-7667311EL076195_A.jpg?v=2", "https://saint-laurent.dam.kering.com/m/2064261b4cfc2515/Large-7667311EL076195_B.jpg?v=2", "https://saint-laurent.dam.kering.com/m/7436bf1f90b891ab/Large-7667311EL076195_C.jpg?v=2", "https://saint-laurent.dam.kering.com/m/27f7d0aaf5e61705/Large-7667311EL076195_D.jpg?v=2", "https://saint-laurent.dam.kering.com/m/b70f535f9ad121/Large-7667311EL076195_E.jpg?v=2"],
    planId: "plan_hEjjBgyDb9L2Z",
  },
  {
    slug: "suede-md",
    catalogKey: "prada-bonnie-medium-suede-handbag",
    name: "Medium Suede Handbag",
    tagline: "Medium handbag in soft suede with rolled top handles and a removable strap.",
    description: "Medium handbag in soft suede with rolled top handles and a removable strap. Magnetic closure with a roomy lined interior. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 340,
    compare: 3800,
    images: ["https://cdn-images.farfetch-contents.com/24/40/17/58/24401758_54399139_1000.jpg", "https://cdn-images.farfetch-contents.com/24/40/17/58/24401758_54399161_1000.jpg", "https://cdn-images.farfetch-contents.com/24/40/17/58/24401758_54399148_1000.jpg", "https://cdn-images.farfetch-contents.com/24/40/17/58/24401758_54399158_1000.jpg", "https://cdn-images.farfetch-contents.com/24/40/17/58/24401758_54399131_1000.jpg"],
    planId: "plan_sQKf906rpWuiV",
  },
  {
    slug: "bucket-37",
    catalogKey: "saint-laurent-le-37-leather-bucket-bag",
    name: "Leather Bucket Bag 37",
    tagline: "Bucket bag in smooth leather with drawstring closure, braided detailing and adjustable shoulder strap.",
    description: "Bucket bag in smooth leather with drawstring closure, braided detailing and adjustable shoulder strap. Roomy lined interior. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 460,
    compare: 3400,
    images: ["https://cdn-images.farfetch-contents.com/19/36/10/54/19361054_54566612_1000.jpg", "https://cdn-images.farfetch-contents.com/19/36/10/54/19361054_54566641_1000.jpg", "https://cdn-images.farfetch-contents.com/19/36/10/54/19361054_54566616_1000.jpg", "https://cdn-images.farfetch-contents.com/19/36/10/54/19361054_54566614_1000.jpg", "https://cdn-images.farfetch-contents.com/19/36/10/54/19361054_54566613_1000.jpg"],
    planId: "plan_3thc9Bjw74Fmj",
  },
  {
    slug: "hobo-sh",
    catalogKey: "saint-laurent-le-5-a-7-hobo-bag",
    name: "Hobo Shoulder Bag",
    tagline: "Soft hobo shoulder bag in supple leather with a curved silhouette and polished hardware.",
    description: "Soft hobo shoulder bag in supple leather with a curved silhouette and polished hardware. Magnetic closure and lined interior with inner pocket. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 380,
    compare: 2800,
    images: ["https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w6413_1.jpg?ts=20260417022558", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w6413_2.jpg?ts=20260417022559", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w6413_4.jpg?ts=20260417022558", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w6413_5.jpg?ts=20260417022558", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w6413_6.jpg?ts=20260417022558"],
    planId: "plan_c5N5eliQ4UPxU",
  },
  {
    slug: "hobo-sh-blk",
    catalogKey: "saint-laurent-le-5-a-7-hobo-bag-black",
    name: "Hobo Shoulder Bag - Black",
    tagline: "Soft hobo shoulder bag in black supple leather with a curved silhouette and polished hardware.",
    description: "Soft hobo shoulder bag in black supple leather with a curved silhouette and polished hardware. Magnetic closure and lined interior with inner pocket. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 400,
    compare: 3100,
    images: ["https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w1000_1.jpg?ts=20250411040514", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w1000_4.jpg?ts=20250411040514", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w1000_5.jpg?ts=20250411040515", "https://assets.levelshoes.com/cdn-cgi/image/width=720,height=1008,quality=85,format=webp/media/catalog/product/6/5/657228b870w1000_6.jpg?ts=20250411040515"],
    planId: "plan_WnV33FnFJwKv2",
  },
  {
    slug: "chain-sh-md",
    catalogKey: "saint-laurent-medium-kate-shoulder-bag",
    name: "Medium Chain Shoulder Bag",
    tagline: "Medium shoulder bag in smooth leather with a flap closure, tassel detail and sliding chain strap.",
    description: "Medium shoulder bag in smooth leather with a flap closure, tassel detail and sliding chain strap. Lined interior with card slot. Ships within 72 business hours with tracking, 30-day returns.",
    highlights: ["Premium materials, refined finish", "Polished hardware", "Comfortable adjustable strap", "Fully lined interior", "Ships within 72 business hours with tracking"],
    price: 340,
    compare: 3500,
    images: ["https://cdn-images.farfetch-contents.com/12/51/32/33/12513233_36486715_1000.jpg", "https://cdn-images.farfetch-contents.com/12/51/32/33/12513233_54945796_1000.jpg", "https://cdn-images.farfetch-contents.com/12/51/32/33/12513233_54945794_1000.jpg", "https://cdn-images.farfetch-contents.com/12/51/32/33/12513233_54945793_1000.jpg", "https://cdn-images.farfetch-contents.com/12/51/32/33/12513233_36489088_1000.jpg"],
    planId: "plan_KZaiEgnwbNZO2",
  },
];

const LEGACY_SLUGS: Record<string, string> = {
  "hobo-shoulder-bag-black": "hobo-sh-blk",
  "mini-bag-25-black": "b25-blk",
  "mini-bag-25-white": "b25-wht",
  "mini-bag-25-silver": "b25-slv",
  "mini-bag-25-burgundy": "b25-brg",
  "classic-tote-gm-beige": "tote-gm-bge",
  "classic-tote-mm-noir": "tote-mm-nr",
  "monogram-shoulder-bag": "mono-sh",
  "shoulder-bag-20": "sh-20",
  "heels-handbag-kit": "hh-kit",
  "medium-city-bag-black": "city-blk",
  "classique-shoulder-bag-natural-calfskin": "clsq-sh-nat",
  "super-mini-chain-bag": "smc-bag",
  "mini-web-stripe-bag": "web-str",
  "structured-dome-bag-bb": "dome-bb",
  "chain-pochette-bag": "chn-poch",
  "mini-signature-canvas-crossbody": "sig-cross",
  "mini-vanity-bag-lambskin": "vanity-lmb",
  "medium-suede-handbag": "suede-md",
  "leather-bucket-bag-37": "bucket-37",
  "hobo-shoulder-bag": "hobo-sh",
  "medium-chain-shoulder-bag": "chain-sh-md",
};

export function getWhopBag(slug?: string): WhopBag | undefined {
  const s = slug ? (LEGACY_SLUGS[slug] || slug) : slug;
  return WHOP_BAGS.find((b) => b.slug === s);
}

/** Extra catalog keys used on the storefront that map to a Whop bag slug. */
const KEY_ALIASES: Record<string, string> = {
  "chanel-25-mini-kit": "chanel-25-mini",
  "chanel-25-mini-white-kit": "chanel-25-mini-white",
  "chanel-25-mini-silver-kit": "chanel-25-mini-silver",
  "chanel-25-mini-burgundy-kit": "chanel-25-mini-burgundy",
  "coach-tabby-20": "coach-tabby",
};

/**
 * Resolves a storefront product key (or `admin:<handle>`) to its Whop
 * checkout-backed product route.
 */
export function whopHrefForKey(key?: string): string | undefined {
  const bag = whopBagForKey(key);
  return bag ? `/w/${bag.slug}` : undefined;
}

/** Resolves a storefront product key (or `admin:<handle>`) to its Whop bag. */
export function whopBagForKey(key?: string): WhopBag | undefined {
  if (!key) return undefined;
  const raw = key.replace(/^admin:/, "");
  const catalogKey = KEY_ALIASES[raw] || raw;
  return WHOP_BAGS.find((b) => b.catalogKey === catalogKey);
}

/**
 * Storefront (branded) names. Only Whop itself uses the generic `name`;
 * every page on our own site shows the real product name below.
 */
const DISPLAY: Record<string, { name: string; brand: string }> = {
  "chanel-25-mini": { name: "Chanel 25 Mini - Black", brand: "Chanel" },
  "chanel-25-mini-white": { name: "Chanel 25 Mini · White", brand: "Chanel" },
  "chanel-25-mini-silver": { name: "Chanel 25 Mini · Silver", brand: "Chanel" },
  "chanel-25-mini-burgundy": { name: "Chanel 25 Mini · Burgundy", brand: "Chanel" },
  "lv-neverfull-gm": { name: "Louis Vuitton Neverfull GM · Beige", brand: "Louis Vuitton" },
  "lv-neverfull-noir": { name: "Louis Vuitton Neverfull MM · Noir Empreinte", brand: "Louis Vuitton" },
  "lv-boulogne": { name: "Louis Vuitton Monogram Boulogne", brand: "Louis Vuitton" },
  "coach-tabby": { name: "Coach Tabby Shoulder 20", brand: "Coach" },
  "coach-tabby-26-brown": { name: "Coach Tabby 26 · Brown", brand: "Coach" },
  "ysl-heels-bag": { name: "YSL Heels + Handbag Kit", brand: "Yves Saint Laurent" },
  "medium-le-city-bag-in-black-balenciaga": { name: "Balenciaga Medium Le City Bag in Black", brand: "Balenciaga" },
  "celine-classique-triomphe-bag-in-natural-calfskin-leather": { name: "Celine Classique Triomphe Bag in Natural Calfskin Leather", brand: "Celine" },
  "gucci-dionysus-super-mini-supreme-bag": { name: "Gucci Dionysus Super Mini Supreme Bag", brand: "Gucci" },
  "gucci-ophidia-mini-bag": { name: "Gucci Ophidia Mini Bag", brand: "Gucci" },
  "louis-vuitton-alma-bb-bag": { name: "Louis Vuitton Alma BB Bag", brand: "Louis Vuitton" },
  "louis-vuitton-pochette-felicie": { name: "Louis Vuitton Pochette Félicie", brand: "Louis Vuitton" },
  "mini-rowan-crossbody-bag-in-signature-canvas-coach": { name: "Coach Mini Rowan Crossbody Bag in Signature Canvas", brand: "Coach" },
  "mini-ysl-vanity-bag-in-lambskin-leather": { name: "Mini YSL Vanity Bag in Lambskin Leather", brand: "Saint Laurent" },
  "prada-bonnie-medium-suede-handbag": { name: "Prada Bonnie Medium Suede Handbag", brand: "Prada" },
  "saint-laurent-le-37-leather-bucket-bag": { name: "Saint Laurent Le 37 Leather Bucket Bag", brand: "Saint Laurent" },
  "saint-laurent-le-5-a-7-hobo-bag": { name: "Saint Laurent Le 5 À 7 Hobo Bag", brand: "Saint Laurent" },
  "saint-laurent-le-5-a-7-hobo-bag-black": { name: "Saint Laurent Le 5 À 7 Hobo Bag - Black", brand: "Saint Laurent" },
  "saint-laurent-medium-kate-shoulder-bag": { name: "Saint Laurent Medium Kate Shoulder Bag", brand: "Saint Laurent" },
};

export const STORE_BRAND = "Panthari";

const BRAND_WORDS =
  /\b(chanel|louis\s+vuitton|lv|coach|gucci|prada|balenciaga|c[ée]line|saint\s+laurent|yves\s+saint\s+laurent|ysl|dior|herm[eè]s|fendi|loewe|bottega\s+veneta|burberry|versace|dyson|nike)\b/gi;

/** True when the visitor arrived through a paid-ad link with the secret param. */
export function storeBranded(): boolean {
  return isBrandUnlocked();
}

/** Removes external brand words from a free-text product name. */
export function stripBrandWords(name: string): string {
  return name
    .replace(BRAND_WORDS, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s·\-–|]+|[\s·\-–|]+$/g, "")
    .trim() || "Luxury Bag";
}

const bagByKey = (key?: string): WhopBag | undefined => {
  if (!key) return undefined;
  const raw = key.replace(/^admin:/, "");
  const catalogKey = KEY_ALIASES[raw] || raw;
  return WHOP_BAGS.find((b) => b.catalogKey === catalogKey);
};

/** Product name for the storefront: branded only for unlocked ad traffic. */
export function whiteLabelName(key: string | undefined, name: string): string {
  if (storeBranded()) return name;
  return bagByKey(key)?.name ?? stripBrandWords(name);
}

/** Vendor label for the storefront: Panthari unless unlocked. */
export function whiteLabelBrand(brand?: string): string {
  return storeBranded() ? (brand ?? STORE_BRAND) : STORE_BRAND;
}

/** Branded name shown on our storefront/checkout (Whop keeps the generic one). */
export function bagDisplayName(bag: WhopBag): string {
  if (!storeBranded()) return bag.name;
  return DISPLAY[bag.catalogKey]?.name ?? bag.name;
}

export function bagBrand(bag: WhopBag): string | undefined {
  if (!storeBranded()) return STORE_BRAND;
  return DISPLAY[bag.catalogKey]?.brand;
}

/** Storefront keys that differ from the catalog key in the checkout config. */
const STORE_KEY_OVERRIDES: Record<string, string> = {
  "coach-tabby": "coach-tabby-20",
};

/** Key used to resolve the active store's Shopify variant id for a bag. */
export const bagCheckoutKey = (bag: WhopBag): string =>
  STORE_KEY_OVERRIDES[bag.catalogKey] ?? bag.catalogKey;
