import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/** Portal customer — tanpa penjagaan sesi admin/kasir. */
function buildCsp(isDev: boolean): string {
  const connectSrc = "'self'"
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ')
}

export function proxy(request: NextRequest) {
  const isDev = process.env.NODE_ENV === 'development'
  const response = NextResponse.next()
  response.headers.set('Content-Security-Policy', buildCsp(isDev))
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  const sensitive = /^\/(api|admin|pos|nota|cek-servis|perangkat)(?:\/|$)/.test(request.nextUrl.pathname)
  response.headers.set('Referrer-Policy', sensitive ? 'no-referrer' : 'strict-origin-when-cross-origin')
  if (sensitive) {
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  }
  if (!isDev) response.headers.set('Strict-Transport-Security', 'max-age=31536000')
  response.headers.set('X-XSS-Protection', '0')
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}