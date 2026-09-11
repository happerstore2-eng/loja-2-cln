// Temporary maintenance function: inspects/updates Whop plan CTA text.
Deno.serve(async (req) => {
  const key = Deno.env.get("WHOP_API_KEY") || "";
  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const url = String(body.url || "");
  const method = String(body.method || "GET");
  const payload = body.payload;
  const r = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(body.apiKeyHeader ? { "x-api-key": key } : {}),
      ...((body.headers || {}) as Record<string, string>),
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await r.text();
  return new Response(JSON.stringify({ status: r.status, body: text.slice(0, 4000) }), {
    headers: { "Content-Type": "application/json" },
  });
});
