import { describe, expect, it, vi } from "vitest";
import { buildOrderMessage, latestStoreOrder, orderUsd } from "../../supabase/functions/_shared/pushcut-order";

describe("Pushcut real order data", () => {
  it("uses summed quantities and the actual USD order total, not a preset", async () => {
    const message = await buildOrderMessage({ line_items: [{ quantity: 2 }, { quantity: 4 }], total_price: "287.63", currency: "USD" }, "Minha loja");
    expect(message.text).toContain("6 itens totalizando $287.63 de Minha loja");
  });

  it("fetches only the most recent order from the selected store", async () => {
    const order = { name: "#1009", line_items: [{ quantity: 1 }], total_price: "99", currency: "USD" };
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ orders: [order] })));
    expect(await latestStoreOrder("example.myshopify.com", "test-token", request)).toEqual(order);
    const url = new URL(request.mock.calls[0][0]);
    expect(url.hostname).toBe("example.myshopify.com");
    expect(url.searchParams.get("limit")).toBe("1");
    expect(url.searchParams.get("order")).toBe("created_at desc");
  });

  it("does not invent a test order when the store has no orders", async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ orders: [] })));
    await expect(latestStoreOrder("example.myshopify.com", "test-token", request)).rejects.toThrow("ainda não tem pedidos");
  });

  it("uses the order's USD presentment total when available", async () => {
    expect(await orderUsd({ total_price_set: { shop_money: { amount: "220", currency_code: "GBP" }, presentment_money: { amount: "289", currency_code: "USD" } } })).toBe(289);
  });

  it("converts foreign order totals to USD", async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ rates: { GBP: 0.8 } })));
    expect(await orderUsd({ total_price: "160", currency: "GBP" }, request)).toBe(200);
  });
});