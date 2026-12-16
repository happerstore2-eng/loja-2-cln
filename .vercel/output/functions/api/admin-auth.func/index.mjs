// Login do /admin próprio desta loja (sem depender de outra loja).
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-password");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const provided = String(req.headers["x-admin-password"] || "");
  const expected = String(process.env.ADMIN_PASSWORD || "");
  if (!expected) return res.status(500).json({ error: "ADMIN_PASSWORD not configured" });
  if (provided !== expected) return res.status(401).json({ error: "Senha incorreta" });
  return res.status(200).json({ ok: true });
}
