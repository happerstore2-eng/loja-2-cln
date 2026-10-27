import { describe, expect, it } from "vitest";
import { productDispatchDate } from "@/lib/productDispatch";

describe("product dispatch", () => {
  it("ships two calendar days after purchase", () => {
    const purchase = new Date(2026, 9, 26, 20, 57);
    const dispatch = productDispatchDate(purchase);
    expect([dispatch.getFullYear(), dispatch.getMonth(), dispatch.getDate()]).toEqual([2026, 9, 28]);
    expect(purchase.getDate()).toBe(26);
  });
  it("keeps the two-day rule across a month and year boundary", () => {
    const dispatch = productDispatchDate(new Date(2026, 11, 31, 23, 57));
    expect([dispatch.getFullYear(), dispatch.getMonth(), dispatch.getDate()]).toEqual([2027, 0, 2]);
  });
});