import { handleAuth } from "../_lib/handlers.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });
  try {
    const data = await handleAuth(String(req.query?.action || ""), req.body || {});
    return res.status(200).json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.message || "request failed" });
  }
}
