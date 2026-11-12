/**
 * Owner-supplied Eilik customer reviews (exported from the owner's Energize Lab Judge.me widget).
 * Summary totals mirror that store's published rating; review text is kept as written, with
 * non-English reviews translated and labelled.
 */
const photoFiles = import.meta.glob('../assets/eilik/reviews/*.jpg.asset.json', { eager: true, import: 'default' }) as Record<string, { url: string }>;
const photo = (file: string) => photoFiles[`../assets/eilik/reviews/${file}.asset.json`]?.url;

export type EilikReview = { id: string; name: string; date: string; rating: number; title: string; body: string; verified: boolean; photos: string[]; note?: string };

export const EILIK_REVIEW_SUMMARY = { average: 4.68, total: 1167, breakdown: [955, 111, 56, 24, 21] as const };

const RAW: Array<Omit<EilikReview, 'photos'> & { photos: string[] }> = [
 {
  "id": "r8",
  "name": "Anonymous",
  "date": "2025-06-13",
  "rating": 5,
  "title": "Pink Eilik",
  "body": "The robot is around the size of my hand and sits on a stand. It’s very cute and I’m very pleased with it. The screen is very nice and they have volume options. I will say that the motor is very loud and it doesn’t tell you when it needs an update.",
  "verified": true,
  "photos": [
   "r8-0.jpg",
   "r8-1.jpg"
  ]
 },
 {
  "id": "r9",
  "name": "Angelina",
  "date": "2025-03-28",
  "rating": 5,
  "title": "It's Perfect ❤️",
  "body": "They are making so much fun and I'm a robot fan too! The quality of robots are 10 of 10. I buy them at December 25th 2023 but I can't give a review then because I have no time and they are perfect for robot video maker too. THEY ARE TOO CUTE HELP 😭❤️❤️",
  "verified": false,
  "photos": [
   "r9-0.jpg",
   "r9-1.jpg"
  ]
 },
 {
  "id": "r10",
  "name": "Regina Leontyeva",
  "date": "2025-03-14",
  "rating": 5,
  "title": "My long-awaited robot companion. 🌸",
  "body": "I ordered  Eilik robot, and I'm waiting for the Eilik DQ to run out of stock. I have a pink Eilik, very cute, funny and adorable, pleases my eyes, I have to protect it all the time from the  my cat 🤭",
  "verified": true,
  "photos": [
   "r10-0.jpg"
  ]
 },
 {
  "id": "r14",
  "name": "Martha Paulina Martinez González",
  "date": "2024-08-25",
  "rating": 5,
  "title": "Super great",
  "body": "It arrived perfectly and it’s beautiful — more than I expected. Working 100% and it arrived faster than expected. I’ll definitely buy another one.",
  "verified": true,
  "photos": [
   "r14-0.jpg"
  ],
  "note": "Translated from Spanish"
 },
 {
  "id": "r15",
  "name": "Noaghi Gabriel",
  "date": "2024-07-29",
  "rating": 5,
  "title": "Awesome and Cute",
  "body": "Great Robot! I can't wait to put it in my gaming room. I love this robot; the animations are super smooth and it's great for all ages. It's really fun and cute! His voice is adorable. The price is good, and it was very easy to update. Great job, Energize Lab! I'll probably buy one more so they can play together.",
  "verified": true,
  "photos": [
   "r15-0.jpg",
   "r15-1.jpg"
  ]
 },
 {
  "id": "r18",
  "name": "Iñigo Parraga",
  "date": "2023-10-27",
  "rating": 5,
  "title": "Owesome",
  "body": "Eilik is very smart and entertains children with his games. Delivery came quick and easy to track. Packaging was very good",
  "verified": true,
  "photos": [
   "r18-0.jpg"
  ]
 },
 {
  "id": "r23",
  "name": "Anonymous",
  "date": "2023-08-20",
  "rating": 5,
  "title": "the most amazing robot",
  "body": "I am completely in love with the Eilik couple. Here at home and on my social network, they are a success!",
  "verified": true,
  "photos": [
   "r23-0.jpg",
   "r23-1.jpg"
  ]
 },
 {
  "id": "r24",
  "name": "Khadiann Thompson",
  "date": "2023-08-09",
  "rating": 5,
  "title": "Very fun",
  "body": "Such a cute, fun little robot great for kids and adults. Will probably get another one at some point so they can interact together",
  "verified": false,
  "photos": [
   "r24-0.jpg",
   "r24-1.jpg"
  ]
 },
 {
  "id": "r25",
  "name": "Nicole Birgel",
  "date": "2023-08-04",
  "rating": 4,
  "title": "Great fun but some things could be improved",
  "body": "Eilik is a lot of fun, even though the interactions with him are a little limited. I would like to get easy access to battery and sd card so you can easily repair Eilik. I can recommend it nevertheless.",
  "verified": true,
  "photos": [
   "r25-0.jpg"
  ]
 },
 {
  "id": "r26",
  "name": "L.R.Á.",
  "date": "2023-06-30",
  "rating": 5,
  "title": "",
  "body": "Best gift for birthday 🎈🎂",
  "verified": true,
  "photos": [
   "r26-0.jpg",
   "r26-1.jpg"
  ]
 },
 {
  "id": "r28",
  "name": "Natalia de Araujo Maganha",
  "date": "2023-06-02",
  "rating": 5,
  "title": "My cute pink Eilik!!",
  "body": "My Eilik has arrived and I am completely in love!! He is very cute and fun! Arrived very quickly, less than 20 days (I'm from Brazil) 😍 Everything about Eilik is beautiful, from the box it comes in, it's incredible!! Super recommend and I'm loving my Eilik 🥰🥰",
  "verified": true,
  "photos": [
   "r28-0.jpg",
   "r28-1.jpg"
  ]
 },
 {
  "id": "r33",
  "name": "Juan Raccasi",
  "date": "2023-04-21",
  "rating": 5,
  "title": "The best ever #robotsreadingbooks",
  "body": "I love this little guy, it’s perfect for my workstation, shipping was fast and product arrived perfectly.",
  "verified": true,
  "photos": [
   "r33-0.jpg",
   "r33-1.jpg"
  ]
 },
 {
  "id": "r34",
  "name": "Tieasa Gordienko",
  "date": "2023-04-20",
  "rating": 5,
  "title": "Love her so much",
  "body": "It’s so cute and I love the timer and pomodoro option! And the cute little snacks and drinks to add to the robots hand.",
  "verified": true,
  "photos": [
   "r34-0.jpg"
  ]
 },
 {
  "id": "r36",
  "name": "Karnchana Supasiripinyo",
  "date": "2023-04-14",
  "rating": 5,
  "title": "Eilika from Thailand",
  "body": "I named my Eilik as Eilika. I like Eilika because she has lightweight. I love her voice and her movement. I think she is easy to use and play with. The sensor for height and touching is clear and I think it's great. She has so many facial expressions which really impressed me. I fear heights and I think it's really cool to know that she fears heights too. The setting and the way to reach out to the function are really easy to use and understand. The manual book is clear and easy to follow especially the clear picture in the manual. I had a problem with updating to V 2.0 once and Energize Lab supported me very well and I really appreciate that. For the shipping process, it took me 10 days for waiting and the tracking system is really clear and easy to use. So I gave you 5 stars.",
  "verified": true,
  "photos": [
   "r36-0.jpg"
  ]
 },
 {
  "id": "r37",
  "name": "Muniz",
  "date": "2022-12-17",
  "rating": 5,
  "title": "Christmas is snapping at our heels!",
  "body": "My Eiliks are already in the Christmas vibe! They really make me laugh and brighten up the house. Without a doubt it was the best purchase of 2022.",
  "verified": true,
  "photos": [
   "r37-0.jpg"
  ]
 },
 {
  "id": "r51",
  "name": "KC",
  "date": "2022-11-27",
  "rating": 5,
  "title": "So adorable! 🤩",
  "body": "My kids love it! It's so funny and it has so many expressions as well. It will definitely make you smile specially when you are having a hard day at work. Indeed, they are your friendly desk companion. Glad that the delivery only took 10 days to ship here in the Philippines. I have also received detailed tracking from 17 track and Ninja Van. It was packaged well and delivered in good condition. I am happy that I was able to update Eilik without any problems. The update was completed after 20 minutes of waiting. I used Windows 10 to download the firmware. Looking forward in buying another one. Hopefully, there's another discount in the coming weeks. Thank you also to your Support team for answering all my enquiries.",
  "verified": true,
  "photos": [
   "r51-1.jpg"
  ]
 },
 {
  "id": "r53",
  "name": "Kinny",
  "date": "2022-11-26",
  "rating": 5,
  "title": "Great little robot",
  "body": "Eilik is such a cute little robot. Entertaining, fun and a little mischievous 😁",
  "verified": true,
  "photos": [
   "r53-0.jpg"
  ]
 },
 {
  "id": "r64",
  "name": "S.T.",
  "date": "2022-10-24",
  "rating": 5,
  "title": "Cute and entertaining robot!",
  "body": "Eilik is a nice addition to the robot family! I completely adore his expressions.",
  "verified": true,
  "photos": [
   "r64-0.jpg",
   "r64-1.jpg"
  ]
 },
 {
  "id": "r65",
  "name": "Customer",
  "date": "2022-10-23",
  "rating": 5,
  "title": "Great little Bot",
  "body": "Fabulous addition to our gadget world. If you are on your own and just want a bit of interaction then Eilik is perfect . All round Bot with hours of entertainment. Cant wait for Halloween to dress Eilik up .",
  "verified": false,
  "photos": [
   "r65-0.jpg"
  ]
 },
 {
  "id": "r68",
  "name": "Customer",
  "date": "2022-10-21",
  "rating": 5,
  "title": "Eilik the cutest desk bot ever!! ❤️💕💜💙💗💖❣️💓💖💛",
  "body": "I’m in love with Eilik! It’s so adorable! The sound it makes is so cute! And it keeps me entertained while I am studying in my desk! Best to have two or more Eiliks because their interaction with each other is so funny and cute! Eilik is the cutest bot ever on the internet! I found Eilik from this Instagram post and I am inlove ever since!",
  "verified": false,
  "photos": [
   "r68-0.jpg"
  ]
 },
 {
  "id": "r70",
  "name": "J.J.",
  "date": "2022-10-21",
  "rating": 5,
  "title": "What a nice gift",
  "body": "One day, I found Eilik on the web, and their motions were so smooth and full of cute. So, I just share the GIF to my son, and he got a fever on Eilik. For several days, he questioned me and my wife, 'Can I buy?' 'What if they are in sold out?' 'I met Eilik in my dream on last night.' So he proceed to huge step on his 6yrs life, and he decided to purchase it. I had not given him yet, but tonight I will make some surprise for him, while he sleeps. Hope that he will surprise when he wakes up on tomorrow morning. Anyway, the robot had arrived on time without any damages to me. Thanks for the fast shipment. :)",
  "verified": true,
  "photos": [
   "r70-0.jpg",
   "r70-1.jpg"
  ]
 },
 {
  "id": "r76",
  "name": "Gina Posipanka",
  "date": "2022-10-20",
  "rating": 5,
  "title": "Quirky and entertaining",
  "body": "So much personality in such little robot 🤖. We love the games that you can play on him . When hooked up to another one it can get feisty fast . The magic game is one of my littles one favorite to play",
  "verified": false,
  "photos": [
   "r76-0.jpg"
  ]
 },
 {
  "id": "r80",
  "name": "Lina Villada",
  "date": "2023-12-31",
  "rating": 5,
  "title": "The Cutest Robot",
  "body": "We wait for 20 days in Colombia to meet Eilik. Mi Daughter dreamed with this gadget and she is so happy now. We received exactly the one we  bought and now we Love Eilik. Thanks!!!",
  "verified": true,
  "photos": [
   "r80-0.jpg"
  ]
 },
 {
  "id": "r21",
  "name": "Erica F Perkins",
  "date": "2023-09-01",
  "rating": 5,
  "title": "Good fun Robot",
  "body": "Eilik is great fun with her games and music. Love her giggles.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r27",
  "name": "Barbara Bayer",
  "date": "2023-06-07",
  "rating": 5,
  "title": "Blue or Pink",
  "body": "I have a pink and blue Eilik. I love watching them interact with each other and alone. They are very entertaining. Eilik dances to music, plays games, it can repeat words and phrases. You can also set it up for reminders and other calendar stuff.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r52",
  "name": "Customer",
  "date": "2022-11-26",
  "rating": 5,
  "title": "Birthday with Eilik",
  "body": "My son celebrated his birthday with Eilik. He loves the surprise gift :)",
  "verified": false,
  "photos": []
 },
 {
  "id": "r79",
  "name": "alberto trujillo",
  "date": "2024-01-02",
  "rating": 5,
  "title": "Great product",
  "body": "We got it a week before Christmas just perfect and my 3 year old daughter just love it",
  "verified": true,
  "photos": []
 },
 {
  "id": "r84",
  "name": "Lettie Bartels",
  "date": "2026-11-04",
  "rating": 5,
  "title": "",
  "body": "Easy tracking. Fast delivery for the method used. Eilik is adorable. Smaller than I expected but works better than I anticipated. I love him!",
  "verified": true,
  "photos": []
 },
 {
  "id": "r85",
  "name": "Brody Bianchini (Huge Fan)",
  "date": "2026-11-03",
  "rating": 5,
  "title": "Eilik",
  "body": "SO MUCH FUN! I love Eilik. It has brought me joy and entertainment over the years. Thank you energize lab!",
  "verified": false,
  "photos": []
 },
 {
  "id": "r90",
  "name": "Alina Sairanov",
  "date": "2026-09-21",
  "rating": 5,
  "title": "",
  "body": "A charming and funny robot. The AI ​​adds a feature that allows you to talk to the robot",
  "verified": true,
  "photos": []
 },
 {
  "id": "r93",
  "name": "Double D.",
  "date": "2026-09-05",
  "rating": 5,
  "title": "Great Product When you want an interactive buddy when you're on your computer!",
  "body": "I was looking online for something that will help me when I feel empty on my computer desk. I grew to love the litte guy on my desk while I scroll through youtube or reading something online. It hels that you can do your own thing and they are still entertaining in the background.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r99",
  "name": "ElikFan",
  "date": "2026-07-15",
  "rating": 5,
  "title": "One Year with Elik – Still Loving It!",
  "body": "Hello Energize Lab, I have owned the Elik robot for almost a year, and I can tell you that I am not disappointed, on the contrary! I love your little robot: it's funny, easy to use and starts every day without any problem. I still encountered a small manufacturing defect, but Energize Lab very quickly took the necessary steps to solve the problem. Your after-sales service is truly exceptional, keep it up! I am very happy to be a customer with you. If you are looking for a functional robot, reliable on a daily basis and a team always there to help you in case of problems, then I recommend Energize Lab without hesitation. Thank you to the whole team who works every day so that Elik always works as well. Congratulations on your work and thank you for this beautiful experience!",
  "verified": true,
  "photos": []
 },
 {
  "id": "r108",
  "name": "WLR",
  "date": "2026-05-23",
  "rating": 5,
  "title": "Great companion",
  "body": "Elik is really cute and nice. He sits on the desk and helps with mapping out time for work. His timer helps keep me on task, and all of his other features make work more fun.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r112",
  "name": "Lynn Spaulding",
  "date": "2026-02-18",
  "rating": 5,
  "title": "DelightfulI’m",
  "body": "He’s very spontaneous and funny as heck. I am really enjoying him. I may order another as a companion for him.!",
  "verified": true,
  "photos": []
 },
 {
  "id": "r118",
  "name": "Yuliia Suslova",
  "date": "2026-01-11",
  "rating": 5,
  "title": "great gift",
  "body": "I gave it to my younger sister and she was absolutely delighted. ✌🏻",
  "verified": true,
  "photos": []
 },
 {
  "id": "r122",
  "name": "Haris Shaukat",
  "date": "2025-12-30",
  "rating": 4,
  "title": "Pretty goofy and fun",
  "body": "Nice robot, its features are pretty cool and it’s quite emotive",
  "verified": true,
  "photos": []
 },
 {
  "id": "r129",
  "name": "Christine Burns",
  "date": "2025-12-11",
  "rating": 5,
  "title": "One was not enough!",
  "body": "What is better than having one of these adorable mischevious cuties? Two. I bought one for my other Eilik to play with since she was getting lonely. They have been funny fun frienemies since. I'm saying this as they are boxing next to me.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r133",
  "name": "Eliud Benet",
  "date": "2025-11-10",
  "rating": 5,
  "title": "Beautiful",
  "body": "It's a very lovely and interactive robot. My son loves it.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r140",
  "name": "Allen Antonio",
  "date": "2025-09-26",
  "rating": 5,
  "title": "Very Fast Shipping",
  "body": "They ship your order as soon as possible and surprisingly using a proper courier rather than going through the post office.",
  "verified": true,
  "photos": []
 },
 {
  "id": "r143",
  "name": "Shuichi Akiyama",
  "date": "2025-08-18",
  "rating": 4,
  "title": "It would be amazing if the performance improved even more when connecting three or more Eiliks!",
  "body": "I already purchased two blue Eiliks through crowdfunding, and this time I bought one pink Eilik in addition. The reason was that I wanted to enjoy the performance with three or more connected Eiliks. After getting the pink Eilik, I tried out the performance with all three connected, and it was really fun. However, compared to the performance with just two connected, it didn’t have as much variety, which was a little disappointing. I know that Eilik has continued to evolve through updates and gained many fun performances over time. That’s why I’m looking forward to seeing even more performances when three or more are connected in the future!",
  "verified": true,
  "photos": []
 },
 {
  "id": "r145",
  "name": "Toshimi Fukumoto",
  "date": "2025-08-08",
  "rating": 5,
  "title": "So much fun",
  "body": "The back-and-forth between the two of them is so much fun.",
  "verified": true,
  "photos": [],
  "note": "Translated from Japanese"
 },
 {
  "id": "r150",
  "name": "Lee Vang",
  "date": "2025-07-07",
  "rating": 5,
  "title": "Cute and fun for kids",
  "body": "The kids really like the emotions of the robot.",
  "verified": true,
  "photos": []
 }
];

export const EILIK_REVIEWS: EilikReview[] = RAW.map((r) => ({ ...r, photos: r.photos.map(photo).filter((u): u is string => Boolean(u)) }));
