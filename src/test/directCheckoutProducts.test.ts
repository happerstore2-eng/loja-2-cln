import { describe, expect, it } from "vitest";
import { isDirectCheckoutHandle } from "@/lib/directCheckoutProducts";

describe("direct checkout products", () => {
  it("sends the LV Alma BB straight to checkout", () => {
    expect(isDirectCheckoutHandle("louis-vuitton-alma-bb-bag")).toBe(true);
  });
  it("keeps other bags on the cart", () => {
    expect(isDirectCheckoutHandle("lv-neverfull-gm")).toBe(false);
  });
});
