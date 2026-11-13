/**
 * Owner-supplied Ninja PossibleCooker reviews, text kept as written (reviewer locations removed at the
 * owner's request). The review count shown is the real number of reviews below; the owner's order total
 * is shown separately and must never be labelled as reviews. Customer photos are not attributed to names.
 */
const photoFiles = import.meta.glob('../assets/ninja-cooker/reviews/*.png.asset.json', { eager: true, import: 'default' }) as Record<string, { url: string }>;

export type NinjaReview = { id: string; name: string; rating: number; date: string; title: string; body: string };

export const NINJA_REVIEWS: NinjaReview[] = [
 {
  "id": "n1",
  "name": "Margaret H.",
  "rating": 5,
  "date": "2 months ago",
  "title": "Brilliant addition to my kitchen",
  "body": "Really pleased with how versatile this cooker is. I've made beef stew, chicken casserole and a lovely Sunday roast. The sear function is particularly useful and the cooking pot is so easy to clean afterwards."
 },
 {
  "id": "n2",
  "name": "David R.",
  "rating": 5,
  "date": "3 weeks ago",
  "title": "Excellent for family meals",
  "body": "The large capacity is ideal for cooking for the whole family. I especially like being able to brown the meat before switching to slow cook without using another pan. Very practical."
 },
 {
  "id": "n3",
  "name": "Susan P.",
  "rating": 5,
  "date": "4 months ago",
  "title": "Wish I'd bought one sooner",
  "body": "I've been using this several times a week. The braise function is fantastic for beef and the slow cooker makes lovely tender chicken. Looks great on the worktop too."
 },
 {
  "id": "n4",
  "name": "Alan T.",
  "rating": 4,
  "date": "6 weeks ago",
  "title": "Very good multi cooker",
  "body": "Solid piece of equipment with plenty of useful cooking functions. It takes a little while to heat up for searing, but once it gets going it works beautifully. Happy with it overall."
 },
 {
  "id": "n5",
  "name": "Patricia W.",
  "rating": 5,
  "date": "5 months ago",
  "title": "Perfect for slow cooking",
  "body": "Made a lovely lamb casserole on my first attempt. The meat was tender and the vegetables cooked perfectly. I also appreciate how lightweight the removable pot feels compared with my previous cooker."
 },
 {
  "id": "n6",
  "name": "Michael B.",
  "rating": 5,
  "date": "2 weeks ago",
  "title": "Fantastic piece of kit",
  "body": "The PossibleCooker has been brilliant for our weekend batch cooking. We made a large chilli and froze several portions. Easy controls, generous size and excellent results."
 },
 {
  "id": "n7",
  "name": "Janet L.",
  "rating": 5,
  "date": "3 months ago",
  "title": "Absolutely love it",
  "body": "I've tried steaming vegetables, slow cooking stews and making a roast. Everything has turned out beautifully. Cleaning is quick and the non-stick surface is excellent."
 },
 {
  "id": "n8",
  "name": "Robert C.",
  "rating": 4,
  "date": "7 months ago",
  "title": "Good quality and versatile",
  "body": "Very pleased with the overall build quality. The cooking pot is spacious and the handles are comfortable. Would have liked a slightly longer cable but otherwise a great appliance."
 },
 {
  "id": "n9",
  "name": "Christine M.",
  "rating": 5,
  "date": "1 month ago",
  "title": "Makes cooking so much easier",
  "body": "Perfect for busy days when I want dinner ready without standing over the hob. I can prepare everything in the morning and leave it cooking. The results have been consistently good."
 },
 {
  "id": "n10",
  "name": "Peter S.",
  "rating": 5,
  "date": "4 weeks ago",
  "title": "One of my favourite kitchen appliances",
  "body": "The sear and saute function is excellent for starting off curries. Being able to finish everything in the same pot saves so much washing up. Really impressed."
 },
 {
  "id": "n11",
  "name": "Helen D.",
  "rating": 5,
  "date": "2 months ago",
  "title": "Lovely cooker with great capacity",
  "body": "Bought this for Sunday dinners and family gatherings. The size is ideal and the braise setting has been particularly useful. Even my husband has started experimenting with recipes."
 },
 {
  "id": "n12",
  "name": "Graham F.",
  "rating": 4,
  "date": "8 weeks ago",
  "title": "Impressive cooking performance",
  "body": "A very capable cooker. I've used it for pulled pork and beef brisket with excellent results. It does take up a fair amount of worktop space, but the capacity makes up for it."
 },
 {
  "id": "n13",
  "name": "Barbara K.",
  "rating": 5,
  "date": "6 months ago",
  "title": "Excellent replacement for my old slow cooker",
  "body": "My previous slow cooker lasted years, so I was unsure about changing. This one offers so much more flexibility. The controls are straightforward and the pot washes beautifully."
 },
 {
  "id": "n14",
  "name": "Stephen J.",
  "rating": 5,
  "date": "3 weeks ago",
  "title": "Really impressed with the results",
  "body": "Cooked a whole chicken with vegetables and it came out lovely and tender. The keep warm function is handy when everyone is eating at different times."
 },
 {
  "id": "n15",
  "name": "Linda A.",
  "rating": 5,
  "date": "5 weeks ago",
  "title": "Perfect for winter meals",
  "body": "Made several hearty soups and stews already. The large pot makes enough for leftovers and the food tastes wonderful. Definitely a useful addition to the kitchen."
 },
 {
  "id": "n16",
  "name": "Andrew N.",
  "rating": 4,
  "date": "4 months ago",
  "title": "Very useful all-round cooker",
  "body": "Good selection of cooking functions and a smart appearance. The instruction booklet was helpful when getting started. I've had particularly good results with slow-cooked beef."
 },
 {
  "id": "n17",
  "name": "Carol E.",
  "rating": 5,
  "date": "2 months ago",
  "title": "Great for batch cooking",
  "body": "I prepare meals for the week and this has made the process much easier. The pot holds plenty and is simple to wash. I've recommended it to several friends."
 },
 {
  "id": "n18",
  "name": "Richard V.",
  "rating": 5,
  "date": "3 months ago",
  "title": "Much better than my old cooker",
  "body": "The ability to sear meat directly in the pot is a real advantage. Made a fantastic beef casserole last weekend. It looks stylish and feels well made."
 },
 {
  "id": "n19",
  "name": "Elizabeth G.",
  "rating": 5,
  "date": "1 week ago",
  "title": "Easy to use and clean",
  "body": "Very straightforward controls and excellent cooking results so far. I particularly like the non-stick coating. A quick wash after dinner and it's ready for next time."
 },
 {
  "id": "n20",
  "name": "Thomas P.",
  "rating": 5,
  "date": "5 months ago",
  "title": "A brilliant kitchen all-rounder",
  "body": "From slow-cooked curries to Sunday roasts, this cooker handles everything I've tried. The generous capacity and different functions make it very convenient for family cooking."
 }
];

export const NINJA_CUSTOMER_PHOTOS: string[] = Object.keys(photoFiles).sort().map((k) => photoFiles[k].url);

/** Owner-reported order count (not a review count). */
export const NINJA_ORDER_COUNT = 10492;

export function ninjaReviewSummary(reviews: NinjaReview[] = NINJA_REVIEWS) {
  const total = reviews.length;
  const breakdown = [5, 4, 3, 2, 1].map((s) => reviews.filter((r) => r.rating === s).length);
  const average = total ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / total) * 10) / 10 : 0;
  return { total, average, breakdown };
}
