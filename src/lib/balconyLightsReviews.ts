/**
 * Owner-confirmed testimonials and rating from the owner's MerryLume store, text kept as written.
 * The total and average are the owner-reported store figures; only a selection is listed.
 */
export type BalconyReview = { name: string; tag: string; title: string; body: string; highlightLabel: string; highlight: string };

export const BALCONY_REVIEW_TOTAL = 5324;
export const BALCONY_REVIEW_AVERAGE = 4.8;

export const BALCONY_REVIEWS: BalconyReview[] = [
  {
    name: 'Sarah M.',
    tag: 'Real Setup',
    title: '“I thought the Facebook videos had to be edited.”',
    body: 'Nope. Once we turned ours on the whole balcony lit up with actual moving designs. The kids lost it.',
    highlightLabel: 'Biggest surprise:',
    highlight: 'the designs actually look this good in person.',
  },
  {
    name: 'Jessica T.',
    tag: 'Phone Controlled',
    title: '“Kept seeing these on Instagram and finally caved.”',
    body: 'Setup was way easier than I expected. Now we change the animation almost every night from the phone.',
    highlightLabel: 'Setup:',
    highlight: 'much simpler than it looks once you start hanging it.',
  },
  {
    name: 'Michelle R.',
    tag: 'Family Favourite',
    title: '“People literally stop and look at our balcony.”',
    body: 'Santa, snowmen, reindeer, snowflakes — every design makes it look completely different. Easily our favourite decoration.',
    highlightLabel: 'Favourite part:',
    highlight: "we're not stuck with one Christmas design.",
  },
];
