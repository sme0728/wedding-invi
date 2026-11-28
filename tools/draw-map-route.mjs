// 지도(map.jpg) 위에 도보 경로를 그려 map-route.jpg 로 저장합니다. 사용법: npm run map
// 경로 좌표·색·범례는 images/map-routes.json 에서 고쳐요.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(path.join(root, 'images', 'map-routes.json'), 'utf8'));
const src = path.join(root, cfg.source);
const { width: W, height: H } = await sharp(src).metadata();

const pts = (p) => p.map(([x, y]) => `${x},${y}`).join(' ');

/** 마지막 구간 방향으로 화살촉 */
function arrowHead(points, color) {
  const [x2, y2] = points[points.length - 1];
  const [x1, y1] = points[points.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = 15, Wd = 9;
  const p = (dx, dy) => [x2 + dx * Math.cos(a) - dy * Math.sin(a), y2 + dx * Math.sin(a) + dy * Math.cos(a)];
  const tri = [p(6, 0), p(-L, Wd), p(-L, -Wd)].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return `<polygon points="${tri}" fill="${color}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
}

function badge([x, y], id, color) {
  return `<g>
    <circle cx="${x}" cy="${y}" r="17" fill="#fff"/>
    <circle cx="${x}" cy="${y}" r="14" fill="${color}"/>
    <text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="17" fill="#fff">${id}</text>
  </g>`;
}

const casing = cfg.routes.map((r) =>
  `<polyline points="${pts(r.points)}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const lines = cfg.routes.map((r) =>
  `<polyline points="${pts(r.points)}" fill="none" stroke="${r.color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const heads = cfg.routes.map((r) => arrowHead(r.points, r.color)).join('');
const badges = cfg.routes.map((r) => badge(r.badge || r.points[0], r.id, r.color)).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${casing}${lines}${heads}${badges}</svg>`;

await sharp(src)
  .composite([{ input: Buffer.from(svg) }])
  .jpeg({ quality: 90, mozjpeg: true })
  .toFile(path.join(root, cfg.output));
console.log(`✔ ${cfg.output} 생성 완료 (${W}×${H})`);
