function normalize(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const code = raw.trim().toUpperCase() === 'UK' ? 'GB' : raw.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

export default function handler(req, res) {
  const query = typeof req.query?.country === 'string' ? req.query.country : null;
  const header = req.headers['x-vercel-ip-country'];
  const headerValue = Array.isArray(header) ? header[0] : header;
  const country = normalize(query) || normalize(headerValue) || 'US';
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ country });
}
