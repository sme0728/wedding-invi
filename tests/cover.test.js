import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coverDateText } from '../js/sections/cover.js';

test('coverDateText', () => {
  assert.equal(coverDateText({ year: 2027, month: 5, day: 29, hour: 12, minute: 30 }), '2027. 05. 29. SAT 12:30 PM');
  assert.equal(coverDateText({ year: 2027, month: 5, day: 29, hour: 11, minute: 0 }), '2027. 05. 29. SAT 11:00 AM');
  assert.equal(coverDateText({ year: 2027, month: 5, day: 29, hour: 0, minute: 5 }), '2027. 05. 29. SAT 12:05 AM');
});
