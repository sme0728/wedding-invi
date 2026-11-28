import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi, withRetry, ApiError, ApiUnavailableError } from '../js/lib/api.js';
import { sha256Hex } from '../js/lib/hash.js';

const jsonResponse = (body) => ({ ok: true, json: async () => body });

test('empty baseUrl is unavailable', async () => {
  const api = createApi('', async () => { throw new Error('should not fetch'); });
  assert.equal(api.available, false);
  await assert.rejects(api.post('rsvp', {}), ApiUnavailableError);
  await assert.rejects(api.get('guestbook'), ApiUnavailableError);
});

test('post sends text/plain JSON with action', async () => {
  let seen;
  const api = createApi('https://script.example/exec', async (url, init) => {
    seen = { url, init };
    return jsonResponse({ ok: true, id: 'x' });
  });
  const res = await api.post('guestbook_add', { name: '홍길동' });
  assert.equal(res.id, 'x');
  assert.equal(seen.url, 'https://script.example/exec');
  assert.equal(seen.init.method, 'POST');
  assert.equal(seen.init.headers['Content-Type'], 'text/plain;charset=utf-8');
  assert.deepEqual(JSON.parse(seen.init.body), { action: 'guestbook_add', name: '홍길동' });
});

test('get builds query string', async () => {
  let seenUrl;
  const api = createApi('https://script.example/exec', async (url) => { seenUrl = url; return jsonResponse({ ok: true, items: [] }); });
  await api.get('guestbook', { page: 2 });
  assert.equal(seenUrl, 'https://script.example/exec?action=guestbook&page=2');
});

test('server error becomes ApiError with code', async () => {
  const api = createApi('https://s/exec', async () => jsonResponse({ ok: false, error: 'invalid' }));
  await assert.rejects(api.post('rsvp', {}), (e) => e instanceof ApiError && e.code === 'invalid');
});

test('network failure becomes ApiError network', async () => {
  const api = createApi('https://s/exec', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(api.post('rsvp', {}), (e) => e instanceof ApiError && e.code === 'network');
});

test('non-JSON / HTTP error becomes ApiError network', async () => {
  const api = createApi('https://s/exec', async () => ({ ok: false, status: 500, json: async () => { throw new Error('x'); } }));
  await assert.rejects(api.post('rsvp', {}), (e) => e instanceof ApiError && e.code === 'network');
});

test('withRetry backs off on network errors then succeeds', async () => {
  const sleeps = [];
  let calls = 0;
  const result = await withRetry(async () => {
    calls++;
    if (calls < 3) throw new ApiError('network', 'network');
    return 'ok';
  }, { sleep: async (ms) => { sleeps.push(ms); } });
  assert.equal(result, 'ok');
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [1000, 2000]);
});

test('withRetry does not retry invalid', async () => {
  let calls = 0;
  await assert.rejects(withRetry(async () => { calls++; throw new ApiError('invalid', 'invalid'); }, { sleep: async () => {} }));
  assert.equal(calls, 1);
});

test('withRetry gives up after retries', async () => {
  let calls = 0;
  await assert.rejects(withRetry(async () => { calls++; throw new ApiError('network', 'network'); }, { retries: 3, sleep: async () => {} }));
  assert.equal(calls, 4);
});

test('sha256Hex', async () => {
  assert.equal(await sha256Hex('1234'), '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4');
});

test('newReqId is unique and url-safe', async () => {
  const { newReqId } = await import('../js/lib/api.js');
  const ids = new Set(Array.from({ length: 200 }, () => newReqId()));
  assert.equal(ids.size, 200);
  for (const id of ids) assert.match(id, /^[A-Za-z0-9-]{12,64}$/);
});
