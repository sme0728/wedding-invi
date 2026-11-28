// 두 지점 사이 직선거리 (하버사인)
const R = 6371;
const rad = (d) => (d * Math.PI) / 180;
const hasCoords = (p) => p && typeof p.lat === 'number' && typeof p.lng === 'number';

export function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** 기준점 좌표가 있으면 가까운 순으로, 없으면 원래 순서 그대로 (새 배열). */
export function sortByDistance(items, origin) {
  if (!hasCoords(origin)) return items.slice();
  const d = (it) => (hasCoords(it) ? distanceKm(origin, it) : Infinity);
  return items.slice().sort((x, y) => d(x) - d(y));
}

export function formatDistance(km) {
  return km < 1 ? `식장에서 ${Math.round(km * 1000)}m` : `식장에서 ${km.toFixed(1)}km`;
}

export { hasCoords };
