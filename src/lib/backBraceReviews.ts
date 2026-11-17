/**
 * Owner's back brace testimonials, text kept as written on the owner's store. The total is the
 * owner-reported review count shown on that store; only a selection is listed.
 */
export type BackBraceReview = { name: string; title: string; body: string };

export const BACK_BRACE_REVIEWS: BackBraceReview[] = [
  { name: 'Audrey moss', title: 'Most comfortable brace ever', body: "Normally i'm always adjusting my brace but with this one, I never have to!" },
  { name: 'Asher hampton', title: 'Fits perfectly', body: "It literally feels like this brace was molded for me! Can't express how comfy this is!" },
];

/** Owner-reported review total (from the owner's store). */
export const BACK_BRACE_REVIEW_TOTAL = 1123;
