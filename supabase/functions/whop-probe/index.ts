Deno.serve(async () => {
  const key = Deno.env.get("WHOP_API_KEY")!;
  const out: Record<string, unknown> = {};
  for (const url of [
    "https://api.whop.com/api/v2/payments?per=3&page=1",
    "https://api.whop.com/api/v5/company/payments?per=3",
  ]) {
    try {
      const r = await fetch(url, { headers: { Authorization: `Bearer ${key}` } });
      const t = await r.text();
      out[url] = { status: r.status, body: t.slice(0, 3000) };
    } catch (e) {
      out[url] = { error: String(e) };
    }
  }
  return new Response(JSON.stringify(out, null, 2), { headers: { "Content-Type": "application/json" } });
});
