import { describe, expect, it } from "vitest";
import { accountingDate, storeDayKey } from "../../supabase/functions/_shared/accounting-dates";

describe("PANTHARI PAY 4 Shopify day boundaries", () => {
  const dates = [
    "2026-10-10T22:26:22-05:00", "2026-10-10T23:00:39-05:00",
    "2026-10-11T02:08:19-05:00", "2026-10-11T06:44:47-05:00",
    "2026-10-11T09:03:45-05:00", "2026-10-11T09:16:25-05:00",
  ];
  it("counts four orders today in the store timezone rather than six in Brazil", () => {
    expect(dates.filter((d) => storeDayKey(d, "America/Chicago") === "2026-10-11")).toHaveLength(4);
    expect(dates.filter((d) => storeDayKey(d, "America/Sao_Paulo") === "2026-10-11")).toHaveLength(6);
  });
  it("keeps the two late-night orders on yesterday for period aggregation", () => {
    expect(accountingDate(dates[0], "America/Chicago")).toBe("2026-10-10T12:00:00Z");
    expect(accountingDate(dates[1], "America/Chicago")).toBe("2026-10-10T12:00:00Z");
  });
});

describe("October 30 orders in GMT-3", () => {
  it("keeps the latest real order on October 30 rather than the UTC date October 31", () => {
    const timestamp = "2026-10-30T22:36:57-04:00";
    expect(storeDayKey(timestamp, "America/Argentina/Buenos_Aires")).toBe("2026-10-30");
    expect(accountingDate(timestamp, "America/Argentina/Buenos_Aires")).toBe("2026-10-30T12:00:00Z");
  });
  it("starts October 31 at 03:00 UTC for GMT-3 shops", () => {
    expect(storeDayKey("2026-10-31T02:59:59Z", "America/Montevideo")).toBe("2026-10-30");
    expect(storeDayKey("2026-10-31T03:00:00Z", "America/Montevideo")).toBe("2026-10-31");
  });
});