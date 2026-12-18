import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWhatsAppPhone, createGeneralWhatsAppLink } from '../src/lib/whatsapp.ts';
import { catalogState } from '../src/lib/catalogState.ts';
import { handoffReceiptAccess, takeReceiptAccess } from '../src/lib/receiptAccess.ts';

test('WhatsApp store and recipient links use international format, not 08 or +', () => {
  for (const input of ['0856-4020-3069', '+62 (856) 4020-3069', '006285640203069', '62085640203069']) {
    assert.equal(normalizeWhatsAppPhone(input), '6285640203069');
  }
  assert.equal(normalizeWhatsAppPhone('abc'), null);
  assert.equal(normalizeWhatsAppPhone('123'), null);
  const original = process.env.NEXT_PUBLIC_WA_PHONE;
  try {
    process.env.NEXT_PUBLIC_WA_PHONE = '0856-4020-3069';
    assert.equal(new URL(createGeneralWhatsAppLink()).pathname, '/6285640203069');
  } finally {
    if (original === undefined) delete process.env.NEXT_PUBLIC_WA_PHONE;
    else process.env.NEXT_PUBLIC_WA_PHONE = original;
  }
});

test('empty catalog, no filter match, loading, results, and outage are separate states', () => {
  assert.equal(catalogState(false, false, 0, false), 'empty');
  assert.equal(catalogState(false, false, 0, true), 'no-match');
  assert.equal(catalogState(false, true, 0, true), 'error');
  assert.equal(catalogState(true, false, 0, false), 'loading');
  assert.equal(catalogState(false, false, 1, false), 'ready');
});

test('receipt access travels via one-time reference-bound memory and expires', t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] });
  handoffReceiptAccess('TEST-01', 'synthetic-code');
  assert.equal(takeReceiptAccess('TEST-01'), 'synthetic-code');
  assert.equal(takeReceiptAccess('TEST-01'), null);
  handoffReceiptAccess('TEST-02', 'synthetic-code');
  assert.equal(takeReceiptAccess('OTHER'), null);
  assert.equal(takeReceiptAccess('TEST-02'), null);
  handoffReceiptAccess('TEST-03', 'synthetic-code');
  t.mock.timers.tick(60_001);
  assert.equal(takeReceiptAccess('TEST-03'), null);
});
