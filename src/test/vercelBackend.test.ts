import { describe, expect, it } from "vitest";
import { handleRpc } from "../../api/_lib/handlers.js";
import seed from "../../db/seed.json";

describe("LOJA 2 CLN checkout seed", () => {
  it("keeps SP 3 - SMITH on checkout.luxbagfinds.com", () => {
    expect(seed.checkout.name).toBe("SP 3 - SMITH");
    expect(seed.checkout.domain).toBe("checkout.luxbagfinds.com");
    expect(seed.checkout.is_active).toBe(true);
  });

  it("keeps the registered projector, bee, laser tag, and bird-watch variant ids", () => {
    expect(seed.checkout.variants).toMatchObject({
      "family-game-projector-gp-59-1x": "55063961338040",
      "family-game-projector-gp-59-2x": "55063961370808",
      "family-game-projector-gp-59-3x": "55063961403576",
      "toddler-bee-floor-projector-bp-69-1x": "55064104829112",
      "toddler-bee-floor-projector-bp-69-2x": "55064104861880",
      "toddler-bee-floor-projector-bp-69-mystery-box": "55064105255096",
      "kids-laser-tag-blaster-set": "55030919758008",
      "blue-halo-bird-watch-br-129": "55039149768888",
    });
  });
});

describe("public checkout rpc without a database", () => {
  it("returns the seeded active checkout", async () => {
    const rows = await handleRpc({ name: "get_active_checkout_config" }, {});
    expect(rows[0].domain).toBe("checkout.luxbagfinds.com");
    expect(rows[0].name).toBe("SP 3 - SMITH");
    expect(rows[0].variants["kids-laser-tag-blaster-set"]).toBe("55030919758008");
  });

  it("hides product cost from the public catalog", async () => {
    const rows = await handleRpc({ name: "list_public_admin_products" }, {});
    expect(rows.some((row: { handle: string }) => row.handle === "louis-vuitton-alma-bb-bag")).toBe(true);
    expect(rows.every((row: { cost?: number }) => row.cost == null)).toBe(true);
  });
});
