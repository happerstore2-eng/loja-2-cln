// Resolve o endereço de entrega de um pagamento Whop.
// A Whop devolve `shipping_address` vazio quando o endereço foi coletado
// no formulário do checkout — nesse caso ele fica em `metadata`
// (address_line1, city, state, zip, country) ou em `billing_address`.

const COUNTRY_ISO: Record<string, string> = {
  "united states": "US",
  "united states of america": "US",
  usa: "US",
  "estados unidos": "US",
  canada: "CA",
  "canadá": "CA",
  "united kingdom": "GB",
  "reino unido": "GB",
  germany: "DE",
  alemanha: "DE",
  france: "FR",
  franca: "FR",
  "frança": "FR",
  spain: "ES",
  espanha: "ES",
  italy: "IT",
  italia: "IT",
  "itália": "IT",
  portugal: "PT",
  brazil: "BR",
  brasil: "BR",
  australia: "AU",
  mexico: "MX",
  "méxico": "MX",
  singapore: "SG",
  netherlands: "NL",
  ireland: "IE",
  japan: "JP",
  switzerland: "CH",
  austria: "AT",
  belgium: "BE",
  sweden: "SE",
  norway: "NO",
  denmark: "DK",
  poland: "PL",
};

function iso2(value: unknown): string {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (raw.length === 2) return raw.toUpperCase();
  return COUNTRY_ISO[raw.toLowerCase()] || raw.toUpperCase().slice(0, 2);
}

export type ShippingAddress = {
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

function pick(...values: unknown[]): string {
  for (const v of values) {
    const s = String(v ?? "").trim();
    if (s) return s;
  }
  return "";
}

/** Devolve o endereço de entrega, ou null quando não há dados suficientes. */
export function resolveWhopAddress(p: Record<string, any>): ShippingAddress | null {
  const ship = (p.shipping_address || {}) as Record<string, unknown>;
  const bill = (p.billing_address || {}) as Record<string, unknown>;
  const meta = (p.metadata || p.membership_metadata || {}) as Record<string, unknown>;

  const address: ShippingAddress = {
    name: pick(
      ship.name,
      meta.customer_name,
      [p.billing_first_name, p.billing_last_name].filter(Boolean).join(" "),
      bill.name,
    ),
    line1: pick(ship.line1, meta.address_line1, meta.address, bill.line1),
    line2: pick(ship.line2, meta.address_line2, bill.line2),
    city: pick(ship.city, meta.city, bill.city),
    state: pick(ship.state, meta.state, bill.state),
    postal_code: pick(ship.postal_code, meta.zip, meta.postal_code, bill.postal_code),
    country: iso2(pick(ship.country, meta.country, bill.country)),
  };

  if (!address.line1 || !address.country) return null;
  return address;
}
