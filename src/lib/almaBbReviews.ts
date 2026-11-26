/** Owner-supplied Alma BB testimonials; text kept exactly as written. */
export const ALMA_BB_REVIEW_KEY = 'louis-vuitton-alma-bb-bag';

const testimonials: { name: string; text: string; time?: string }[] = [
  {
    "name": "Jennifer Mitchell",
    "text": "I've wanted a Louis Vuitton bag for years but could never justify spending that much money on a handbag. When I saw this special offer, I knew it was the perfect opportunity to finally treat myself. Such a beautiful and timeless bag."
  },
  {
    "name": "Michelle Anderson",
    "text": "honestly couldn't believe the price when I first saw it. I've always loved this particular model but it was way above my usual budget. Definitely an offer that's hard to resist!"
  },
  {
    "name": "Sarah Thompson",
    "text": "I'm usually very careful about spending money on designer handbags, but this price was just too good to pass up. I absolutely love the classic design and how well it goes with everything."
  },
  {
    "name": "Amanda Wilson",
    "text": "Wasn't planning on buying myself anything this month but then I saw this offer haha. I've been wanting this Louis Vuitton for such a long time. Sometimes you just have to treat yourself!"
  },
  {
    "name": "Elizabeth Morgan",
    "text": "Such a beautiful handbag at an incredible price. I've always appreciated classic pieces that never go out of style, and this is definitely one of them. Perfect for everyday outfits or special occasions."
  },
  {
    "name": "Rachel Bennett",
    "text": "I've had my eye on this bag for months. Never thought I'd find it at such an affordable price. It's exactly the kind of handbag I've always wanted in my collection."
  },
  {
    "name": "Karen Williams",
    "text": "At 48, I rarely buy expensive things for myself anymore, but this special offer really caught my attention. I love the elegant design and the fact that it's something I could wear for years."
  },
  {
    "name": "Lisa Campbell",
    "text": "The price was honestly the main reason I was interested at first, but the more I looked at the bag, the more I loved it. Such a lovely design and a wonderful opportunity to treat yourself."
  },
  {
    "name": "Stephanie Parker",
    "text": "literally my dream bag!! i've been looking at this model forever but the usual price was just too much for me. so happy to finally find an offer within my budget."
  },
  {
    "name": "Rebecca Collins",
    "text": "I've always loved Louis Vuitton handbags, especially the more classic designs. This particular offer is exactly the kind of opportunity I've been waiting for. Beautiful, elegant and so versatile."
  },
  {
    "name": "Nicole Edwards",
    "text": "I showed this bag to my sister and we both fell in love with the design. It's such a gorgeous handbag and the promotional price makes it even more tempting."
  },
  {
    "name": "Susan Miller",
    "text": "I'm 56 and have always preferred timeless handbags over trendy ones. This Louis Vuitton is exactly my style. Finding such a beautiful design at this special price makes it even more appealing."
  },
  {
    "name": "Christina Lewis",
    "text": "I definitely didn't need another handbag but at this price it's difficult to say no lol. I've always loved the shape and it's perfect for going out with friends or having dinner somewhere nice."
  },
  {
    "name": "Laura Bennett",
    "text": "What a beautiful handbag! I've been searching for something elegant that I can use with both casual and more formal outfits. The special price is definitely an added bonus."
  },
  {
    "name": "Angela Roberts",
    "text": "I've spent years admiring Louis Vuitton bags but always talked myself out of getting one because of the price. This offer makes treating myself feel much more reasonable."
  },
  {
    "name": "Patricia Walker",
    "text": "I love handbags that look sophisticated without being overly flashy. This one is absolutely beautiful, and the promotional price makes it a particularly attractive option. A lovely classic piece."
  },
  {
    "name": "Melissa Harris",
    "text": "still can't get over how lovely this bag is. i've wanted something like this for ages but never wanted to spend thousands on a handbag. this offer is definitely worth a look."
  },
  {
    "name": "Donna Richardson",
    "text": "I'm quite particular when it comes to handbags and usually take my time deciding. However, this design immediately caught my attention. The price is certainly one of the most appealing things about the offer."
  },
  {
    "name": "Victoria James",
    "text": "I've always believed that a beautiful handbag can completely change an outfit. This Louis Vuitton has that timeless look I absolutely adore, and the special offer makes it even more desirable."
  },
  {
    "name": "Catherine Moore",
    "text": "As a mum of two, I don't often get the chance to spoil myself. I've wanted a bag like this for a very long time, and seeing it at such an attractive price feels like the perfect excuse to finally do something nice for myself."
  }
];

/** The owner confirmed photo order matches testimonial order. */
const photoAssets = import.meta.glob<{ default: { url: string } }>(
  "../assets/alma-bb-reviews/*.asset.json", { eager: true },
);
export const ALMA_BB_REVIEW_PHOTOS = Object.entries(photoAssets)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, asset]) => asset.default.url);

export const ALMA_BB_REVIEWS = testimonials.map((review, index) => ({
  ...review,
  image: ALMA_BB_REVIEW_PHOTOS[index],
}));
