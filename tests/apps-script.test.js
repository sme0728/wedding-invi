import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadClassic } from './helpers/load-classic.js';

const gs = loadClassic('apps-script/Code.gs');
const HASH = '0'.repeat(64);

test('validateRsvp accepts a full attending reply', () => {
  const r = gs.validateRsvp({ name: '홍길동', side: 'groom', attend: 'yes', count: 2, meal: 'yes', bus: 'yes', busCount: 2, message: '축하해!' });
  assert.equal(r.ok, true);
  assert.equal(r.value.count, 2);
  assert.equal(r.value.busCount, 2);
});

test('validateRsvp accepts a non-attending reply without details', () => {
  const r = gs.validateRsvp({ name: '홍길동', side: 'bride', attend: 'no' });
  assert.equal(r.ok, true);
  assert.equal(r.value.count, 0);
});

test('validateRsvp rejects bad values', () => {
  const base = { name: '홍길동', side: 'groom', attend: 'yes', count: 2, meal: 'yes', bus: 'no' };
  assert.equal(gs.validateRsvp({ ...base, side: 'x' }).ok, false);
  assert.equal(gs.validateRsvp({ ...base, name: '' }).ok, false);
  assert.equal(gs.validateRsvp({ ...base, name: 'a'.repeat(21) }).ok, false);
  assert.equal(gs.validateRsvp({ ...base, count: 11 }).ok, false);
  assert.equal(gs.validateRsvp({ ...base, count: 1.5 }).ok, false);
  assert.equal(gs.validateRsvp({ ...base, meal: 'maybe' }).ok, false);
  assert.equal(gs.validateRsvp({ ...base, message: 'x'.repeat(301) }).ok, false);
});

test('validateGuestbook', () => {
  assert.equal(gs.validateGuestbook({ name: 'a', message: 'x'.repeat(301), pwHash: HASH }).ok, false);
  assert.equal(gs.validateGuestbook({ name: 'a', message: '', pwHash: HASH }).ok, false);
  assert.equal(gs.validateGuestbook({ name: 'a', message: 'hi', pwHash: 'nothex' }).ok, false);
  const r = gs.validateGuestbook({ name: ' a ', message: '<script>alert(1)</script>', pwHash: HASH });
  assert.equal(r.ok, true);
  assert.equal(r.value.message, '<script>alert(1)</script>');
  assert.equal(r.value.name, 'a');
});

test('sanitizeFilename', () => {
  assert.equal(gs.sanitizeFilename('a/b:c?.jpg'), 'a_b_c_.jpg');
  assert.equal(gs.sanitizeFilename(''), 'photo.jpg');
});

test('spreadsheet formula injection is neutralised', () => {
  assert.equal(gs.safeCell('=HYPERLINK("x")'), "'=HYPERLINK(\"x\")");
  assert.equal(gs.safeCell('+1'), "'+1");
  assert.equal(gs.safeCell('안녕'), '안녕');
});

test('isDuplicateRequest remembers reqId', () => {
  const store = {};
  const ctx = loadClassic('apps-script/Code.gs', {
    CacheService: { getScriptCache: () => ({ get: (k) => store[k] ?? null, put: (k, v) => { store[k] = v; } }) }
  });
  assert.equal(ctx.isDuplicateRequest('abc123abc123'), false);
  assert.equal(ctx.isDuplicateRequest('abc123abc123'), true);
  assert.equal(ctx.isDuplicateRequest(''), false);
  assert.equal(ctx.isDuplicateRequest(''), false);
});
