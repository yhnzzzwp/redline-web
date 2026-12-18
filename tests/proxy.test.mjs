import test from 'node:test';
import assert from 'node:assert/strict';
import { publicRoute } from '../src/lib/server/Backend.ts';

test('Customer proxy explicitly allows only catalog, status and scoped lookups', () => {
  for (const path of ['health', 'katalog', 'katalog/12', 'kategori', 'promo']) {
    assert.ok(publicRoute('GET', path.split('/')));
  }
  for (const path of ['service/cek', 'nota/cek']) {
    assert.ok(publicRoute('POST', path.split('/')));
    assert.ok(!publicRoute('GET', path.split('/')));
  }
  for (const path of ['admin/pegawai', 'auth/login', 'pos/items', 'perangkat/123', 'nota/123', 'katalog/../admin', 'katalog/12/extra']) {
    for (const method of ['GET', 'POST', 'DELETE']) assert.ok(!publicRoute(method, path.split('/')));
  }
});

test('Only a server-generated API key and client identifier cross the proxy', async () => {
  const { upstreamHeaders, backendBaseUrl } = await import('../src/lib/server/Backend.ts');
  process.env.REDLINE_API_KEY = 'c3'.repeat(32);
  process.env.VERCEL = '1';
  const sent = upstreamHeaders(new Headers({
    'x-api-key': 'user-input', 'x-redline-client': 'user-input', cookie: 'session=private',
    authorization: 'Bearer private', 'x-vercel-forwarded-for': '192.0.2.5',
  }));
  assert.equal(sent['X-API-Key'], process.env.REDLINE_API_KEY);
  assert.match(sent['X-Redline-Client'], /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(sent), /private|192\.0\.2|user-input/);
  process.env.API_BASE_URL = 'http://example.test/api/v1';
  assert.throws(backendBaseUrl);
  process.env.API_BASE_URL = 'https://example.test/api/v1';
  assert.equal(backendBaseUrl(), process.env.API_BASE_URL);
  delete process.env.REDLINE_API_KEY;
  assert.throws(() => upstreamHeaders(new Headers()));
});
