import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weddingInstant, daysUntil, ddayLabel, endOfDayKST, formatKoreanDate, kstDayNumber } from '../js/lib/date.js';

const W = { year: 2027, month: 5, day: 29, hour: 12, minute: 30 };

test('daysUntil counts KST calendar days', () => {
  assert.equal(daysUntil(new Date('2026-11-28T00:00:00Z'), W), 182);
  assert.equal(daysUntil(new Date('2027-05-28T15:30:00Z'), W), 0); // KST 5/29 00:30
  assert.equal(daysUntil(new Date('2027-05-28T14:59:00Z'), W), 1); // KST 5/28 23:59
  assert.equal(daysUntil(new Date('2027-06-01T00:00:00Z'), W), -3);
});

test('kstDayNumber ignores device timezone', () => {
  assert.equal(kstDayNumber(new Date('2027-05-28T15:00:00Z')) - kstDayNumber(new Date('2027-05-28T14:59:59Z')), 1);
});

test('ddayLabel', () => {
  assert.equal(ddayLabel(182), 'D-182');
  assert.equal(ddayLabel(0), 'D-DAY');
  assert.equal(ddayLabel(-3), 'D+3');
});

test('weddingInstant is KST', () => {
  assert.equal(weddingInstant(W).toISOString(), '2027-05-29T03:30:00.000Z');
});

test('endOfDayKST', () => {
  assert.equal(endOfDayKST('2027-05-15').toISOString(), '2027-05-15T14:59:59.999Z');
});

test('formatKoreanDate', () => {
  assert.equal(formatKoreanDate(W), '2027년 5월 29일 토요일 낮 12시 30분');
  assert.equal(formatKoreanDate({ ...W, hour: 15, minute: 0 }), '2027년 5월 29일 토요일 오후 3시');
  assert.equal(formatKoreanDate({ ...W, hour: 11, minute: 0 }), '2027년 5월 29일 토요일 오전 11시');
});

test('formatDotDate uses KST', async () => {
  const { formatDotDate } = await import('../js/lib/date.js');
  assert.equal(formatDotDate(new Date('2027-05-28T15:30:00Z')), '2027.05.29');
  assert.equal(formatDotDate(new Date('2027-01-02T00:00:00Z')), '2027.01.02');
});
