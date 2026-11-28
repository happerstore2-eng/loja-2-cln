import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { cookieCountry, normalizeCountryCode, readGeoCountry } from '@/lib/geoCountry';

/** Detected country: `?country=` override, Vercel geo cookie, then `/api/geo`, then US. */
export function useGeoCountry(): string {
  const { search } = useLocation();
  const [country, setCountry] = useState(() => readGeoCountry(search, typeof document === 'undefined' ? '' : document.cookie));

  useEffect(() => {
    const override = normalizeCountryCode(new URLSearchParams(search).get('country'));
    if (override) {
      setCountry(override);
      return;
    }
    const fromCookie = cookieCountry(document.cookie);
    if (fromCookie) {
      setCountry(fromCookie);
      return;
    }
    if (import.meta.env.MODE === 'test') {
      setCountry('US');
      return;
    }
    let cancelled = false;
    fetch('/api/geo', { headers: { accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (cancelled) return;
        setCountry(normalizeCountryCode(typeof data?.country === 'string' ? data.country : null) ?? 'US');
      })
      .catch(() => {
        if (!cancelled) setCountry('US');
      });
    return () => {
      cancelled = true;
    };
  }, [search]);

  return country;
}
