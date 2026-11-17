/**
 * Owner-supplied rodent repellent testimonials, text and locations kept exactly as the owner wrote them.
 * The total and the average are the owner-reported figures for the store; only a selection is listed.
 */
export type RodentReview = { name: string; location: string; title: string; body: string };

export const RODENT_REVIEWS: RodentReview[] = [
  {
    "name": "Emily Carter",
    "location": "Austin, Texas",
    "title": "Great for My Garage",
    "body": "I was looking for a simple way to keep mice away from my garage without using traps everywhere. This has been a convenient addition to my pest prevention routine."
  },
  {
    "name": "Jennifer Wilson",
    "location": "Orlando, Florida",
    "title": "So Easy to Use",
    "body": "I love how simple this product is. No complicated setup, no messy sprays, and no need to constantly check traps."
  },
  {
    "name": "Sarah Mitchell",
    "location": "Phoenix, Arizona",
    "title": "Perfect for the Kitchen",
    "body": "We wanted something discreet for our kitchen area. I really like the compact design and how easily it fits into our home."
  },
  {
    "name": "Amanda Thompson",
    "location": "Columbus, Ohio",
    "title": "A Convenient Alternative",
    "body": "I've never liked dealing with traditional mousetraps. This seemed like a much more convenient option for my home."
  },
  {
    "name": "Jessica Anderson",
    "location": "Dallas, Texas",
    "title": "Wish I Had Tried It Sooner",
    "body": "After looking at several pest control products, I decided to try this one. The setup was incredibly simple."
  },
  {
    "name": "Michelle Roberts",
    "location": "Tampa, Florida",
    "title": "Great Little Pouches",
    "body": "It's compact, easy to position, and doesn't take up much space. I like that it blends in with the room."
  },
  {
    "name": "Ashley Bennett",
    "location": "Charlotte, North Carolina",
    "title": "Exactly What I Wanted",
    "body": "I wanted something straightforward for my home pest prevention routine. This product was easy to get started with."
  },
  {
    "name": "Rebecca Collins",
    "location": "Denver, Colorado",
    "title": "No More Messy Sprays",
    "body": "One thing I really appreciate is not having to spray products around the areas where I use these pouches."
  },
  {
    "name": "Nicole Parker",
    "location": "Nashville, Tennessee",
    "title": "Nice for the Basement",
    "body": "Our basement has always been an area where we worry about rodents. I like having another prevention tool in place."
  },
  {
    "name": "Laura Peterson",
    "location": "Seattle, Washington",
    "title": "Simple and Practical",
    "body": "Sometimes the simplest products are the most convenient. I appreciate how little setup this requires."
  },
  {
    "name": "Rachel Morgan",
    "location": "Atlanta, Georgia",
    "title": "A Good Addition to Our Home",
    "body": "We're always looking for practical ways to maintain our home. These pouches were easy to set up."
  },
  {
    "name": "Stephanie Brooks",
    "location": "San Diego, California",
    "title": "Better Than Handling Traps",
    "body": "I really dislike handling mousetraps, so I was interested in trying something different. The convenience appeals to me."
  },
  {
    "name": "Megan Foster",
    "location": "Portland, Oregon",
    "title": "Great for Small Spaces",
    "body": "I needed something that wouldn't take up much room. The compact size makes this a convenient option."
  },
  {
    "name": "Brittany Hayes",
    "location": "Indianapolis, Indiana",
    "title": "Very User-Friendly",
    "body": "I'm not particularly good with pest control products, but this was straightforward to get started with."
  },
  {
    "name": "Kimberly Reed",
    "location": "Jacksonville, Florida",
    "title": "A Thoughtful Purchase",
    "body": "I've been trying to be more proactive about pest prevention. This seemed like a useful addition to our routine."
  },
  {
    "name": "Christina Bailey",
    "location": "Houston, Texas",
    "title": "Love the Low-Maintenance Design",
    "body": "My favorite thing is the convenience. I don't want another household product that requires constant attention."
  },
  {
    "name": "Danielle Cooper",
    "location": "Raleigh, North Carolina",
    "title": "Useful for My Storage Area",
    "body": "We keep seasonal decorations and boxes in storage, so rodent prevention is always on our minds."
  },
  {
    "name": "Melissa Richardson",
    "location": "Las Vegas, Nevada",
    "title": "A Cleaner Approach",
    "body": "I was interested in an alternative to leaving bait or traps around the house. This product offers a different approach."
  },
  {
    "name": "Heather Simmons",
    "location": "Sacramento, California",
    "title": "Easy to Add to My Routine",
    "body": "I already take precautions like sealing gaps and storing food properly. This was an easy additional step."
  },
  {
    "name": "Patricia Edwards",
    "location": "Chicago, Illinois",
    "title": "Convenient Household Product",
    "body": "The simple design and straightforward setup are what stand out to me. I would consider this type of product for other rooms."
  }
];

/** Owner-reported number of reviews (only a selection is listed on the page). */
export const RODENT_REVIEW_TOTAL = 4394;

/** Owner-reported average star rating across all reviews. */
export const RODENT_REVIEW_AVERAGE = 4.9;
