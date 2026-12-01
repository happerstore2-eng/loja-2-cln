import { handleFunction } from "./_lib/handlers.js";

export const config = { api: { bodyParser: false } };

async function rawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks).toString("utf8");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });
  const raw = await rawBody(req);
  const result = await handleFunction("shopify-webhook", { headers: req.headers || {}, rawBody: raw, body: {} });
  return res.status(result.status).json(result.body);
}
