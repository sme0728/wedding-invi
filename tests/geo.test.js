import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanceKm, sortByDistance, formatDistance } from '../js/lib/geo.js';

test('distanceKm', () => {
  // 대전역 ↔ 정부청사역 대략 6~7km
  const d = distanceKm({ lat: 36.3324, lng: 127.4344 }, { lat: 36.3610, lng: 127.3790 });
  assert.ok(d > 5.5 && d < 6.5, String(d));
  assert.equal(distanceKm({ lat: 36, lng: 127 }, { lat: 36, lng: 127 }), 0);
});

test('sortByDistance keeps order without origin coords', () => {
  const items = [{ name: 'a', lat: 1, lng: 1 }, { name: 'b', lat: 0, lng: 0 }];
  assert.deepEqual(sortByDistance(items, { lat: null, lng: null }).map((x) => x.name), ['a', 'b']);
  assert.deepEqual(sortByDistance(items, { lat: 0, lng: 0 }).map((x) => x.name), ['b', 'a']);
});

test('formatDistance', () => {
  assert.equal(formatDistance(0.45), '식장에서 450m');
  assert.equal(formatDistance(2.34), '식장에서 2.3km');
});
