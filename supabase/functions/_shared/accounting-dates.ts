export function storeDayKey(value: string | Date, timeZone = "America/Sao_Paulo"): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(value));
  return ["year", "month", "day"].map((type) => parts.find((p) => p.type === type)?.value || "").join("-");
}

export function accountingDate(value: string, timeZone?: string): string {
  return `${storeDayKey(value, timeZone)}T12:00:00Z`;
}