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
import kitHero from "@/assets/ysl-heels-bag/hero.png.asset.json";
import kitShoe1 from "@/assets/ysl-heels/img-233.png.asset.json";
import kitShoe2 from "@/assets/ysl-heels/img-234.png.asset.json";
import kitShoe3 from "@/assets/ysl-heels/img-235.png.asset.json";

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
  /** Whop plan id — filled once the product is created on Whop. */
  planId?: string;
}

export const WHOP_BAGS: WhopBag[] = [
  {
    slug: "mini-bag-25-black",
    catalogKey: "chanel-25-mini",
    name: "Mini Bag 25 - Black",
    tagline: "Quilted leather, gold-tone chain, timeless silhouette.",
    description:
      "Mini Bag 25 in black quilted leather with polished gold-tone hardware and an adjustable chain strap. Fully lined interior with an inner pocket. Approx. 18 x 18 x 9 cm. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Soft quilted premium leather",
      "Polished gold-tone hardware",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Everyday mini format",
    ],
    price: 249,
    compare: 6900,
    images: [chanelBlack.url, chanelBlack2.url, chanelBlack3.url],
    planId: "plan_srylKCRrb1OuP",
  },
  {
    slug: "mini-bag-25-white",
    catalogKey: "chanel-25-mini-white",
    name: "Mini Bag 25 - White",
    tagline: "Ivory quilted leather with a soft, luminous finish.",
    description:
      "Mini Bag 25 in white quilted leather with gold-tone hardware and adjustable chain strap. Fully lined interior. Approx. 18 x 18 x 9 cm. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Soft quilted premium leather",
      "Luminous ivory finish",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Everyday mini format",
    ],
    price: 249,
    compare: 6900,
    images: [chanelWhite.url, chanelWhite2.url, chanelWhite3.url, chanelWhite4.url],
    planId: "plan_RW86XxPdhXSKS",
  },
  {
    slug: "mini-bag-25-silver",
    catalogKey: "chanel-25-mini-silver",
    name: "Mini Bag 25 - Silver",
    tagline: "Metallic quilted leather for evening statements.",
    description:
      "Mini Bag 25 in metallic silver quilted leather with matching hardware and adjustable chain strap. Fully lined interior. Approx. 18 x 18 x 9 cm. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Metallic quilted leather",
      "Tone-on-tone hardware",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Evening-ready mini format",
    ],
    price: 249,
    compare: 6900,
    images: [chanelSilver.url, chanelSilver2.url, chanelSilver3.url],
    planId: "plan_3271NXAJvpW35",
  },
  {
    slug: "mini-bag-25-burgundy",
    catalogKey: "chanel-25-mini-burgundy",
    name: "Mini Bag 25 - Burgundy",
    tagline: "Deep wine tone in soft quilted leather.",
    description:
      "Mini Bag 25 in burgundy quilted leather with gold-tone hardware and adjustable chain strap. Fully lined interior. Approx. 18 x 18 x 9 cm. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Soft quilted premium leather",
      "Rich burgundy tone",
      "Adjustable chain shoulder strap",
      "Organized, fully lined interior",
      "Everyday mini format",
    ],
    price: 249,
    compare: 6900,
    images: [chanelBurgundy.url, chanelBurgundy2.url, chanelBurgundy3.url, chanelBurgundy4.url],
    planId: "plan_qcgq1EKEEpWPY",
  },
  {
    slug: "classic-tote-gm-beige",
    catalogKey: "lv-neverfull-gm",
    name: "Classic Tote GM - Beige",
    tagline: "Roomy monogram-style tote for everyday carry.",
    description:
      "Large structured tote in coated canvas with leather trim and a matching removable pouch. Spacious open interior with inner pocket, comfortable shoulder handles. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Durable coated canvas with leather trim",
      "Large everyday capacity",
      "Removable matching pouch",
      "Comfortable shoulder handles",
      "Reinforced stitching",
    ],
    price: 210,
    compare: 1100,
    images: [lvMain.url, lvSide.url, lvInterior.url, lvModel.url],
    planId: "plan_h3x6Hb747ymkt",
  },
  {
    slug: "classic-tote-mm-noir",
    catalogKey: "lv-neverfull-noir",
    name: "Classic Tote MM - Black Embossed",
    tagline: "Embossed black leather, softly structured.",
    description:
      "Medium tote in embossed black grained leather with matching removable pouch. Soft, roomy interior with inner pocket and comfortable shoulder handles. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Embossed grained leather",
      "Medium everyday capacity",
      "Removable matching pouch",
      "Comfortable shoulder handles",
      "Fully lined interior",
    ],
    price: 280,
    compare: 3800,
    images: [noirMain.url, noirFront.url, noirInterior.url, noirDetail.url],
    planId: "plan_LRCWQ7BxvfVi0",
  },
  {
    slug: "monogram-shoulder-bag",
    catalogKey: "lv-boulogne",
    name: "Monogram Shoulder Bag",
    tagline: "Compact crescent shape with an adjustable strap.",
    description:
      "Compact shoulder bag in monogram-style coated canvas with leather trim and adjustable strap. Zip closure and lined interior. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Coated canvas with leather trim",
      "Adjustable shoulder strap",
      "Smooth zip closure",
      "Lined interior",
      "Compact daily silhouette",
    ],
    price: 190,
    compare: 1875,
    images: [boulogneMain.url, boulogneFront.url, boulogneSide.url, boulogneInterior.url],
    planId: "plan_Yyq85PLl6nyj8",
  },
  {
    slug: "shoulder-bag-20",
    catalogKey: "coach-tabby",
    name: "Shoulder Bag 20",
    tagline: "Polished leather with a turn-lock closure.",
    description:
      "Structured shoulder bag in smooth leather with turn-lock closure, chain-and-leather strap and lined interior with card slots. Approx. 20 cm. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Smooth polished leather",
      "Signature turn-lock closure",
      "Chain-and-leather strap",
      "Lined interior with card slots",
      "Compact 20 cm format",
    ],
    price: 129,
    compare: 249,
    images: [tabbyMain.url, tabbySide.url, tabbyInterior.url, tabbyDetail.url],
    planId: "plan_9a9lUyNCjDzwf",
  },
  {
    slug: "heels-handbag-kit",
    catalogKey: "ysl-heels-bag",
    name: "Heels + Handbag Kit",
    tagline: "Monogram-style heels with a complimentary matching handbag.",
    description:
      "Signature monogram-style heels paired with a complimentary matching handbag. Premium leather upper, cushioned insole and sculpted heel; the handbag features a magnetic flap and adjustable strap. Ships within 24 hours with tracking, 30-day returns.",
    highlights: [
      "Premium leather upper",
      "Sculpted, walkable heel",
      "Cushioned insole",
      "Free matching handbag included",
      "Ships within 24 hours",
    ],
    price: 349,
    compare: 4900,
    images: [kitHero.url, kitShoe1.url, kitShoe2.url, kitShoe3.url],
    planId: "plan_IKiKZKgnx5xsD",
  },
];

export function getWhopBag(slug?: string): WhopBag | undefined {
  return WHOP_BAGS.find((b) => b.slug === slug);
}
