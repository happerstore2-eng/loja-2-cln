export type PushcutOrder = {
  name?: string;
  created_at?: string;
  line_items?: { quantity?: number }[];
  total_price?: string | number;
  currency?: string;
  current_total_price_set?: MoneySet;
  total_price_set?: MoneySet;
};
type MoneySet = {
  shop_money?: { amount: string; currency_code: string };
  presentment_money?: { amount: string; currency_code: string };
};

let ratesCache: { at: number; rates: Record<string, number> } | null = null;

export async function orderUsd(order: PushcutOrder, request: typeof fetch = fetch): Promise<number> {
  const shop = order.current_total_price_set?.shop_money || order.total_price_set?.shop_money;
  const presentment = order.current_total_price_set?.presentment_money || order.total_price_set?.presentment_money;
  if (shop?.currency_code === "USD") return Number(shop.amount);
  if (presentment?.currency_code === "USD") return Number(presentment.amount);
  const amount = Number(shop?.amount ?? order.total_price ?? 0);
  const currency = shop?.currency_code || order.currency;
  if (currency === "USD") return amount;
  if (!currency) throw new Error("O pedido não informa a moeda.");
  if (!ratesCache || Date.now() - ratesCache.at > 3600_000) {
    const response = await request("https://open.er-api.com/v6/latest/USD");
    if (!response.ok) throw new Error("Não foi possível converter o pedido para dólar.");
    const data = await response.json();
    if (data?.rates) ratesCache = { at: Date.now(), rates: data.rates };
  }
  const rate = ratesCache?.rates[currency];
  if (!rate || rate <= 0) throw new Error("Cotação indisponível para a moeda do pedido.");
  return amount / rate;
}

export function buildMessage(items: number, usd: number, name: string) {
  if (!Number.isFinite(usd)) throw new Error("Valor do pedido inválido.");
  return {
    title: "Nova Venda",
    text: `Você tem um novo pedido de ${items} ${items === 1 ? "item" : "itens"} totalizando $${usd.toFixed(2)} de ${name}.`,
  };
}

export async function buildOrderMessage(order: PushcutOrder, name: string, request: typeof fetch = fetch) {
  const items = (order.line_items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  return buildMessage(items, await orderUsd(order, request), name);
}

export async function latestStoreOrder(domain: string, token: string, request: typeof fetch = fetch): Promise<PushcutOrder> {
  const params = new URLSearchParams({ status: "any", limit: "1", order: "created_at desc", fields: "name,created_at,line_items,total_price,currency,total_price_set,current_total_price_set" });
  const response = await request(`https://${domain}/admin/api/2024-10/orders.json?${params}`, {
    headers: { "X-Shopify-Access-Token": token },
  });
  if (!response.ok) throw new Error(`Não foi possível consultar o último pedido (HTTP ${response.status}).`);
  const data = await response.json();
  const order = data?.orders?.[0];
  if (!order) throw new Error("Esta loja ainda não tem pedidos para testar a notificação.");
  return order;
}