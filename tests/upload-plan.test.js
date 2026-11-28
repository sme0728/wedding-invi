import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resizeTarget, uploadFilename, isSupportedImage, MAX_EDGE, MAX_BYTES } from '../js/lib/upload-plan.js';

test('limits', () => {
  assert.equal(MAX_EDGE, 4000);
  assert.equal(MAX_BYTES, 15 * 1024 * 1024);
});

test('resizeTarget', () => {
  assert.equal(resizeTarget(3000, 2000, 5e6), null);
  assert.deepEqual(resizeTarget(6000, 4000, 8e6), { width: 4000, height: 2667 });
  assert.deepEqual(resizeTarget(3000, 6000, 8e6), { width: 2000, height: 4000 });
  assert.deepEqual(resizeTarget(4000, 3000, 20e6), { width: 4000, height: 3000 });
});

test('uploadFilename', () => {
  const t = new Date('2027-05-29T03:30:45Z');
  assert.equal(uploadFilename('홍길동', t, 1, 'jpg'), '홍길동_20270529_123045_01.jpg');
  assert.equal(uploadFilename('', t, 2, 'jpg'), '하객_20270529_123045_02.jpg');
  assert.equal(uploadFilename('a/b:c*?', t, 3, 'png'), 'a_b_c___20270529_123045_03.png');
  assert.ok(uploadFilename('x', t, 9, 'jpg').endsWith('_09.jpg'));
  assert.ok(uploadFilename('x', t, 10, 'jpg').endsWith('_10.jpg'));
});

test('isSupportedImage', () => {
  assert.equal(isSupportedImage({ type: 'image/heic', name: 'a.HEIC' }), 'heic');
  assert.equal(isSupportedImage({ type: '', name: 'b.heif' }), 'heic');
  assert.equal(isSupportedImage({ type: 'application/pdf', name: 'c.pdf' }), 'not-image');
  assert.equal(isSupportedImage({ type: '', name: 'x.jpg' }), 'ok');
  assert.equal(isSupportedImage({ type: 'image/jpeg', name: 'x' }), 'ok');
});

test('uploadFailureKind: retry only transient API errors', async () => {
  const { uploadFailureKind } = await import('../js/lib/upload-plan.js');
  assert.equal(uploadFailureKind({ code: 'network' }), 'retry');
  assert.equal(uploadFailureKind({ code: 'busy' }), 'retry');
  assert.equal(uploadFailureKind({ code: 'invalid' }), 'skip');
  assert.equal(uploadFailureKind(new Error('decode failed')), 'skip');
  assert.equal(uploadFailureKind(undefined), 'skip');
});
