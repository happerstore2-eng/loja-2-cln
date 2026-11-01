import { describe, expect, it } from 'vitest';
import { FLYBALL_OFFER } from '@/lib/flyballOffer';

describe('Flyball Christmas offer', () => {
  it('includes three flying balls in the offer', () => {
    expect(FLYBALL_OFFER.quantity).toBe(3);
  });
  it('prices the whole pack at 79 USD', () => {
    expect(FLYBALL_OFFER.price).toBe(79);
  });
  it('compares the pack with 199 USD', () => {
    expect(FLYBALL_OFFER.compareAt).toBe(199);
  });
});