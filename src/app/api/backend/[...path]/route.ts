import { backendBaseUrl, publicRoute, upstreamHeaders } from '@/lib/server/Backend';

const headers = { 'Cache-Control': 'private, no-store', 'Content-Type': 'application/json' };

// No staff cookies, bearer tokens, arbitrary paths or client headers cross this boundary.
async function run(request: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  if (!publicRoute(request.method, path)) {
    return Response.json({ status: 'error', message: 'Rute tidak tersedia.' }, { status: 404, headers });
  }
  try {
    const query = request.method === 'GET' ? new URL(request.url).search : '';
    const result = await fetch(backendBaseUrl() + '/' + path.join('/') + query, {
      method: request.method, headers: upstreamHeaders(request.headers),
      body: request.method === 'POST' ? await request.text() : undefined,
      cache: 'no-store', redirect: 'error',
    });
    if (!result.headers.get('content-type')?.includes('application/json')) throw new Error();
    const outgoing = new Headers(headers);
    if (result.status === 429) outgoing.set('Retry-After', result.headers.get('Retry-After') || '60');
    return new Response(result.body, { status: result.status, headers: outgoing });
  } catch {
    return Response.json({ status: 'error', message: 'Layanan belum tersedia.' }, { status: 502, headers });
  }
}

export const GET = run;
export const POST = run;
