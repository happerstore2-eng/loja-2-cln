import { next } from '@vercel/functions';

const COOKIE = 'panthari_geo';

function normalize(raw: string | null): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase() === 'UK' ? 'GB' : raw.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

/** Sets the geo cookie from `?country=` or Vercel's `x-vercel-ip-country` before the page loads. */
export default function proxy(request: Request) {
  const url = new URL(request.url);
  const country = normalize(url.searchParams.get('country'))
    ?? normalize(request.headers.get('x-vercel-ip-country'))
    ?? 'US';
  return next({
    headers: {
      'set-cookie': `${COOKIE}=${country}; Path=/; Max-Age=1800; SameSite=Lax`,
    },
  });
}
