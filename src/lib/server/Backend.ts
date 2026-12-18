import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';

export function backendBaseUrl() {
  const value = process.env.API_BASE_URL || 'http://localhost:3000/api/v1';
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash || !/^\/api\/v1\/?$/.test(url.pathname) ||
      !['https:', 'http:'].includes(url.protocol) ||
      (url.protocol !== 'https:' && (process.env.VERCEL || !['localhost', '127.0.0.1'].includes(url.hostname)))) {
    throw new Error('Invalid staff API configuration');
  }
  return value.replace(/\/+$/, '');
}

export function publicRoute(method: string, path: string[]) {
  if (path.some(p => !/^[a-z0-9]+$/.test(p))) return false;
  const route = path.join('/');
  return method === 'GET'
    ? ['health', 'kategori', 'promo', 'katalog'].includes(route) || /^katalog\/[0-9]+$/.test(route)
    : method === 'POST' && ['service/cek', 'nota/cek'].includes(route);
}

// Only accept the platform's client IP, never a caller-supplied Redline header.
export function upstreamHeaders(incoming: Pick<Headers, 'get'>) {
  const key = process.env.REDLINE_API_KEY ?? '';
  if (!/^[a-f0-9]{64}$/i.test(key)) throw new Error('API key unavailable');
  const ip = process.env.VERCEL === '1' ? incoming.get('x-vercel-forwarded-for')?.trim() : undefined;
  const client = createHmac('sha256', key).update('public:' + (ip && isIP(ip) ? ip : 'local')).digest('hex');
  return { 'Content-Type': 'application/json', 'X-API-Key': key, 'X-Redline-Client': client };
}
