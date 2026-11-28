import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadClassic } from './helpers/load-classic.js';

const W = loadClassic('config.js').window.WEDDING;

test('config defines couple and date', () => {
  assert.equal(W.groom.name, '송완범');
  assert.equal(W.bride.name, '김성은');
  assert.deepEqual({ ...W.date }, { year: 2027, month: 5, day: 29, hour: 12, minute: 30 });
});

test('config theme is valid', () => {
  assert.ok(['forest', 'chalk', 'minimal', 'pastel'].includes(W.theme));
});

test('config deadlines', () => {
  assert.equal(W.rsvp.deadline, '2027-05-15');
  assert.equal(W.matching.deadline, '2027-05-08');
  assert.equal(W.upload.openAt, '2027-05-29T00:00:00+09:00');
  assert.equal(W.upload.closeAt, '');
});

test('accounts have required keys', () => {
  for (const a of [...W.accounts.groom, ...W.accounts.bride]) {
    for (const k of ['role', 'name', 'bank', 'number']) assert.ok(k in a, `missing ${k}`);
  }
});
