import bagBlack from "@/assets/luxe-bag/bag-black.jpg";
import bagTan from "@/assets/luxe-bag/bag-tan.jpg";
import bagIvory from "@/assets/luxe-bag/bag-ivory.jpg";
import bagMain from "@/assets/luxe-bag/main.jpg";
import bagDetail from "@/assets/luxe-bag/detail.jpg";
import lifestyle from "@/assets/luxe-bag/lifestyle.jpg";
import lifestyleStreet from "@/assets/luxe-bag/lifestyle-street.jpg";
import heroEditorial from "@/assets/luxe-bag/hero-editorial.jpg";

/**
 * Unbranded ("white") bag catalog used by the main domain (panthari-oficial.com).
 * Every bag has its own page at /b/<slug> and checks out through the active
 * Shopify store via `checkoutKey`.
 */
export type WhiteBag = {
  slug: string;
  name: string;
  tagline: string;
  price: number;
  compare: number;
  images: string[];
  description: string;
  highlights: string[];
  /** Key used by luxuryCheckout to resolve the Shopify variant. */
  checkoutKey: string;
};

export const WHITE_BAGS: WhiteBag[] = [
  {
    slug: "everyday-bag-black",
    name: "The Everyday Bag · Black",
    tagline: "The quiet classic",
    price: 249,
    compare: 690,
    images: [bagBlack, bagDetail, lifestyle, heroEditorial],
    description:
      "A compact shoulder bag with a structured body and soft, quilted finish. Designed to hold your essentials and finish every outfit — morning to evening.",
    highlights: [
      "Premium quilted vegan leather",
      "Gold-tone hardware, adjustable chain strap",
      "Interior card slot and zip pocket",
      "Comes in protective dust bag",
    ],
    checkoutKey: "chanel-25-mini",
  },
  {
    slug: "everyday-bag-ivory",
    name: "The Everyday Bag · Ivory",
    tagline: "Soft neutral",
    price: 249,
    compare: 690,
    images: [bagIvory, bagDetail, lifestyleStreet, heroEditorial],
    description:
      "The same considered silhouette in a warm ivory finish. Neutral enough for every day, refined enough for the evening.",
    highlights: [
      "Premium quilted vegan leather",
      "Gold-tone hardware, adjustable chain strap",
      "Interior card slot and zip pocket",
      "Comes in protective dust bag",
    ],
    checkoutKey: "chanel-25-mini-white",
  },
  {
    slug: "everyday-bag-tan",
    name: "The Everyday Bag · Tan",
    tagline: "Warm and wearable",
    price: 340,
    compare: 690,
    images: [bagTan, bagDetail, lifestyle, lifestyleStreet],
    description:
      "A warm tan shoulder bag with clean lines and a roomy interior. Includes an exclusive charm as a free gift with your order.",
    highlights: [
      "Free gift: exclusive bag charm",
      "Smooth grained finish",
      "Fits phone, wallet and daily essentials",
      "Detachable shoulder strap",
    ],
    checkoutKey: "coach-tabby-26-brown",
  },
  {
    slug: "structured-tote",
    name: "The Structured Tote",
    tagline: "Room for the day",
    price: 330,
    compare: 590,
    images: [bagMain, bagDetail, lifestyleStreet, heroEditorial],
    description:
      "A generous everyday tote with reinforced handles and a clean, unlined silhouette. Carries a laptop, a notebook and everything in between.",
    highlights: [
      "Fits a 13\" laptop",
      "Reinforced shoulder handles",
      "Interior pouch included",
      "Lightweight, holds its shape",
    ],
    checkoutKey: "lv-neverfull-gm",
  },
  {
    slug: "soft-shoulder-bag",
    name: "The Soft Shoulder Bag",
    tagline: "Relaxed shape",
    price: 300,
    compare: 349,
    images: [bagDetail, bagMain, lifestyle, lifestyleStreet],
    description:
      "A softly slouched shoulder bag that sits close to the body. Minimal hardware, easy to wear, effortless with everything.",
    highlights: [
      "Soft-touch finish",
      "Magnetic closure",
      "Slim profile, sits under the arm",
      "Interior slip pocket",
    ],
    checkoutKey: "coach-tabby-20",
  },
  {
    slug: "evening-mini-bag",
    name: "The Evening Mini Bag",
    tagline: "For after hours",
    price: 310,
    compare: 520,
    images: [heroEditorial, bagBlack, bagDetail, lifestyle],
    description:
      "A small, refined evening bag with a fine chain strap. Just enough space for the essentials, made to be seen.",
    highlights: [
      "Fine gold-tone chain strap",
      "Can be worn crossbody or on the shoulder",
      "Structured body with soft lining",
      "Comes in protective dust bag",
    ],
    checkoutKey: "lv-boulogne",
  },
];

export const getWhiteBag = (slug?: string) =>
  WHITE_BAGS.find((b) => b.slug === slug);
