import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPhase } from '../js/lib/phase.js';

const cfg = {
  date: { year: 2027, month: 5, day: 29, hour: 12, minute: 30 },
  rsvp: { deadline: '2027-05-15' },
  matching: { deadline: '2027-05-08' },
  upload: { openAt: '2027-05-29T00:00:00+09:00', closeAt: '' }
};
const at = (iso, c = cfg, o) => getPhase(new Date(iso), c, o);

test('rsvp closes after deadline day KST', () => {
  assert.equal(at('2027-05-15T14:59:00Z').rsvpOpen, true);
  assert.equal(at('2027-05-15T15:00:00Z').rsvpOpen, false);
});

test('matching closes after deadline day KST', () => {
  assert.equal(at('2027-05-08T14:59:00Z').matchingOpen, true);
  assert.equal(at('2027-05-08T15:00:00Z').matchingOpen, false);
});

test('upload opens at openAt', () => {
  assert.equal(at('2027-05-28T14:59:59Z').uploadOpen, false);
  assert.equal(at('2027-05-28T15:00:00Z').uploadOpen, true);
  assert.equal(at('2027-12-31T00:00:00Z').uploadOpen, true);
});

test('previewUpload forces open', () => {
  assert.equal(at('2026-11-28T00:00:00Z', cfg, { previewUpload: true }).uploadOpen, true);
});

test('upload closeAt', () => {
  const c = { ...cfg, upload: { ...cfg.upload, closeAt: '2027-06-30' } };
  assert.equal(at('2027-06-30T14:59:00Z', c).uploadOpen, true);
  assert.equal(at('2027-06-30T15:00:00Z', c).uploadOpen, false);
});

test('afterWedding starts next KST day', () => {
  assert.equal(at('2027-05-29T14:59:59Z').afterWedding, false);
  assert.equal(at('2027-05-29T15:00:00Z').afterWedding, true);
});

test('uploadClosed after closeAt', () => {
  const c = { ...cfg, upload: { ...cfg.upload, closeAt: '2027-06-30' } };
  assert.equal(at('2027-06-30T14:59:00Z', c).uploadClosed, false);
  assert.equal(at('2027-06-30T15:00:00Z', c).uploadClosed, true);
  assert.equal(at('2028-01-01T00:00:00Z').uploadClosed, false);
});
