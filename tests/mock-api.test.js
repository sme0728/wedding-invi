import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMockApi } from '../js/lib/mock-api.js';
import { ApiError } from '../js/lib/api.js';

const HASH = 'a'.repeat(64);

test('mock guestbook add, list newest first, delete hides', async () => {
  const api = createMockApi({ delayMs: 0, seedGuestbook: 0 });
  assert.equal(api.available, true);
  await api.post('guestbook_add', { name: 'A', message: '첫 글', pwHash: HASH });
  const { id } = await api.post('guestbook_add', { name: 'B', message: '둘째', pwHash: HASH });
  let list = await api.get('guestbook', { page: 1 });
  assert.equal(list.total, 2);
  assert.equal(list.items[0].name, 'B');
  await assert.rejects(api.post('guestbook_delete', { id, pwHash: 'b'.repeat(64) }), (e) => e instanceof ApiError && e.code === 'wrong_password');
  await api.post('guestbook_delete', { id, pwHash: HASH });
  list = await api.get('guestbook', { page: 1 });
  assert.equal(list.total, 1);
});

test('mock upload can fail the Nth call once with network', async () => {
  const api = createMockApi({ delayMs: 0, failUploadCall: 2 });
  await api.post('upload', { filename: 'a.jpg' });
  await assert.rejects(api.post('upload', { filename: 'b.jpg' }), (e) => e.code === 'network');
  await api.post('upload', { filename: 'b.jpg' });
  assert.deepEqual(api.uploads.map((u) => u.filename), ['a.jpg', 'b.jpg']);
});
