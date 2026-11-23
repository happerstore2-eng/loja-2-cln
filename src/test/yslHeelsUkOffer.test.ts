import { describe, expect, it } from "vitest";
import {
  YSL_HEELS_UK_CHECKOUT_KEYS,
  YSL_HEELS_UK_PRICE_GBP,
  YSL_HEELS_UK_SIZES,
  YSL_HEELS_UK_STOCK_UNITS,
  yslHeelsUkVariantKey,
} from "@/lib/yslHeelsUkOffer";

describe("YSL heels UK offer", () => {
  it("costs £129", () => {
    expect(YSL_HEELS_UK_PRICE_GBP).toBe(129);
  });
  it("sells UK sizes 3 to 8 only", () => {
    expect(YSL_HEELS_UK_SIZES).toEqual(["UK 3", "UK 4", "UK 5", "UK 6", "UK 7", "UK 8"]);
  });
  it("shows 15 units in stock", () => {
    expect(YSL_HEELS_UK_STOCK_UNITS).toBe(15);
  });
  it("gives every UK size its own Checkouts key", () => {
    expect(yslHeelsUkVariantKey("UK 3")).toBe("ysl-heels:UK3");
    expect(new Set(YSL_HEELS_UK_CHECKOUT_KEYS.map((k) => k.key)).size).toBe(6);
  });
});
