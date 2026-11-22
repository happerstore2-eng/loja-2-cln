import white1 from "@/assets/cloudmax-uk/white-1.avif.asset.json";
import white2 from "@/assets/cloudmax-uk/white-2.avif.asset.json";
import white3 from "@/assets/cloudmax-uk/white-3.avif.asset.json";
import white4 from "@/assets/cloudmax-uk/white-4.avif.asset.json";
import white5 from "@/assets/cloudmax-uk/white-5.avif.asset.json";
import white6 from "@/assets/cloudmax-uk/white-6.avif.asset.json";
import pink1 from "@/assets/cloudmax-uk/pink-1.avif.asset.json";
import pink2 from "@/assets/cloudmax-uk/pink-2.avif.asset.json";
import pink3 from "@/assets/cloudmax-uk/pink-3.avif.asset.json";
import pink4 from "@/assets/cloudmax-uk/pink-4.avif.asset.json";
import pink5 from "@/assets/cloudmax-uk/pink-5.avif.asset.json";
import pink6 from "@/assets/cloudmax-uk/pink-6.avif.asset.json";
import black1 from "@/assets/cloudmax-uk/black-1.avif.asset.json";
import black2 from "@/assets/cloudmax-uk/black-2.avif.asset.json";
import black3 from "@/assets/cloudmax-uk/black-3.avif.asset.json";
import black4 from "@/assets/cloudmax-uk/black-4.avif.asset.json";
import black5 from "@/assets/cloudmax-uk/black-5.avif.asset.json";
import black6 from "@/assets/cloudmax-uk/black-6.avif.asset.json";
import bw1 from "@/assets/cloudmax-uk/blackwhite-1.avif.asset.json";
import bw2 from "@/assets/cloudmax-uk/blackwhite-2.avif.asset.json";
import bw3 from "@/assets/cloudmax-uk/blackwhite-3.avif.asset.json";
import bw4 from "@/assets/cloudmax-uk/blackwhite-4.avif.asset.json";
import bw5 from "@/assets/cloudmax-uk/blackwhite-5.avif.asset.json";
import bw6 from "@/assets/cloudmax-uk/blackwhite-6.avif.asset.json";
import cti1 from "@/assets/cloudmax-uk/cloudtilt-black-ivory-1.avif.asset.json";
import cti2 from "@/assets/cloudmax-uk/cloudtilt-black-ivory-2.avif.asset.json";
import cti3 from "@/assets/cloudmax-uk/cloudtilt-black-ivory-3.avif.asset.json";
import cti4 from "@/assets/cloudmax-uk/cloudtilt-black-ivory-4.avif.asset.json";
import cti5 from "@/assets/cloudmax-uk/cloudtilt-black-ivory-5.avif.asset.json";
import cte1 from "@/assets/cloudmax-uk/cloudtilt-eclipse-black-1.avif.asset.json";
import cte2 from "@/assets/cloudmax-uk/cloudtilt-eclipse-black-2.avif.asset.json";
import cte3 from "@/assets/cloudmax-uk/cloudtilt-eclipse-black-3.avif.asset.json";
import cte4 from "@/assets/cloudmax-uk/cloudtilt-eclipse-black-4.avif.asset.json";
import cte5 from "@/assets/cloudmax-uk/cloudtilt-eclipse-black-5.avif.asset.json";
import cte6 from "@/assets/cloudmax-uk/cloudtilt-eclipse-black-6.avif.asset.json";

/** Photos and collection badges per Cloud Max colour (ids match CLOUDMAX_COLORS). */
export const CLOUDMAX_COLOR_MEDIA = [
  { id: "white", name: "Pure White", model: "On Cloud 6", badge: "Best Seller", images: [white1.url, white2.url, white3.url, white4.url, white5.url, white6.url] },
  { id: "pink", name: "Blush Pink", model: "On Cloud 6", badge: "Selling Fast", images: [pink3.url, pink4.url, pink6.url, pink5.url, pink1.url, pink2.url] },
  { id: "black", name: "Stealth Black", model: "On Cloud 6", badge: "Trending", images: [black1.url, black2.url, black3.url, black4.url, black5.url, black6.url] },
  { id: "black-white", name: "Black / White", model: "On Cloud 6", badge: "Almost Gone", images: [bw1.url, bw2.url, bw3.url, bw4.url, bw5.url, bw6.url] },
  { id: "cloudtilt-black-ivory", name: "Black / Ivory", model: "Cloudtilt", badge: "New In", images: [cti1.url, cti2.url, cti3.url, cti4.url, cti5.url] },
  { id: "cloudtilt-eclipse-black", name: "Eclipse / Black", model: "Cloudtilt", badge: "New In", images: [cte1.url, cte2.url, cte3.url, cte4.url, cte5.url, cte6.url] },
] as const;

export type CloudMaxColorMedia = (typeof CLOUDMAX_COLOR_MEDIA)[number];

export const cloudMaxColorMedia = (id: string) => CLOUDMAX_COLOR_MEDIA.find((c) => c.id === id) ?? CLOUDMAX_COLOR_MEDIA[0];

/** Story photos reused in the alternating description. */
export const CLOUDMAX_STORY_IMAGES = { white1: white1.url, bw3: bw3.url, pink1: pink1.url, black5: black5.url, bw6: bw6.url };
