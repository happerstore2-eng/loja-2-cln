import { handleFunction } from "../_lib/handlers.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type, authorization, x-admin-password");
  if (req.method === "OPTIONS") return res.status(204).end();
  const name = String(req.query?.name || "");
  const result = await handleFunction(name, req);
  res.setHeader("Cache-Control", "no-store");
  return res.status(result.status).json(result.body);
}
