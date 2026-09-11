// Temporary admin utility: inspect/update Whop plan CTA text.
const KEY = Deno.env.get("WHOP_API_KEY")!;
const SYNC = Deno.env.get("WHOP_SYNC_KEY")!;

Deno.serve(async (req) => {
  if (req.headers.get("x-sync-key") !== SYNC) return new Response("no", { status: 401 });
  const { action, planIds, cta } = await req.json();
  const out: unknown[] = [];
  for (const id of planIds as string[]) {
    if (action === "get") {
      const r = await fetch(`https://api.whop.com/api/v2/plans/${id}`, {
        headers: { Authorization: `Bearer ${KEY}` },
      });
      out.push({ id, status: r.status, body: await r.json() });
    } else {
      const r = await fetch(`https://api.whop.com/api/v2/plans/${id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ custom_cta: cta }),
      });
      out.push({ id, status: r.status, body: await r.json() });
    }
  }
  return new Response(JSON.stringify(out, null, 2), {
    headers: { "Content-Type": "application/json" },
  });
});
