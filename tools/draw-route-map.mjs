// 지도(map.jpg)를 흐리게 깔고 그 위에 도보 경로·출발 표시·식장 표시를 그립니다.
// 사용법: npm run map   (설정: tools/route-map.json)
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(path.join(root, 'tools', 'route-map.json'), 'utf8'));
const k = cfg.scale || 2;
const src = path.join(root, cfg.source);
const meta = await sharp(src).metadata();
const [cx, cy, cw, ch] = cfg.crop || [0, 0, meta.width, meta.height];
const W = cw * k;
const H = ch * k;
const S = (v) => v * k;
const FONT = "'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";

const pts = (p) => p.map(([x, y]) => `${S(x)},${S(y)}`).join(' ');

/** 경로를 따라 일정 간격으로 진행 방향 꺾쇠(›) */
function chevrons(points, every = 62) {
  const out = [];
  let carry = every * 0.6;
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    let d = carry;
    while (d < len - 10) {
      const x = x1 + (x2 - x1) * d / len;
      const y = y1 + (y2 - y1) * d / len;
      out.push(`<path d="M -3.2 -3.6 L 1.6 0 L -3.2 3.6" transform="translate(${S(x)} ${S(y)}) rotate(${a}) scale(${k})" fill="none" stroke="#fff" stroke-width="${1.6}" stroke-linecap="round" stroke-linejoin="round"/>`);
      d += every;
    }
    carry = d - len;
  }
  return out.join('');
}

function arrowHead(points, color) {
  const [x2, y2] = points[points.length - 1];
  const [x1, y1] = points[points.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return `<path d="M 4 0 L -9 7.5 L -9 -7.5 Z" transform="translate(${S(x2)} ${S(y2)}) rotate(${a}) scale(${k})" fill="${color}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`;
}

function tag([cx, cy], text, color) {
  const fs = 17;
  const w = text.length * fs * 0.95 + 24;
  const h = 30;
  return `<g transform="scale(${k})">
    <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${color}" stroke="#fff" stroke-width="2"/>
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${fs}" fill="#fff">${text}</text>
  </g>`;
}

function startDot([x, y], color) {
  return `<circle cx="${S(x)}" cy="${S(y)}" r="${S(6.5)}" fill="${color}" stroke="#fff" stroke-width="${S(2.5)}"/>`;
}

function venueMark() {
  const v = cfg.venue;
  const [px, py] = v.pin;
  const [bx, by, bw, bh] = v.box;
  const [l1, l2] = v.label;
  return `<g transform="scale(${k})">
    <circle cx="${px}" cy="${py}" r="31" fill="#E8473B" fill-opacity=".12"/>
    <circle cx="${px}" cy="${py}" r="31" fill="none" stroke="#E8473B" stroke-width="1.5" stroke-dasharray="3 3"/>
    <path d="M ${px} ${py + 27} C ${px - 5} ${py + 16} ${px - 17} ${py + 8} ${px - 17} ${py - 4} A 17 17 0 1 1 ${px + 17} ${py - 4} C ${px + 17} ${py + 8} ${px + 5} ${py + 16} ${px} ${py + 27} Z" fill="#E8473B" stroke="#fff" stroke-width="2.5"/>
    <path d="M ${px} ${py + 2} C ${px - 9} ${py - 4} ${px - 9} ${py - 13} ${px - 4} ${py - 13} C ${px - 1.5} ${py - 13} ${px} ${py - 11} ${px} ${py - 10} C ${px} ${py - 11} ${px + 1.5} ${py - 13} ${px + 4} ${py - 13} C ${px + 9} ${py - 13} ${px + 9} ${py - 4} ${px} ${py + 2} Z" fill="#fff"/>
    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="7" fill="#fff" stroke="#E8473B" stroke-width="2"/>
    <text x="${bx + bw / 2}" y="${by + 20}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="14.5" fill="#2B2B2B">${l1}</text>
    <text x="${bx + bw / 2}" y="${by + 39}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="14.5" fill="#2B2B2B">${l2}</text>
  </g>`;
}

const R = cfg.routes;
const casing = R.map((r) => `<polyline points="${pts(r.points)}" fill="none" stroke="#fff" stroke-width="${S(11)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const shadow = R.map((r) => `<polyline points="${pts(r.points)}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="${S(11)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 ${S(1.5)})"/>`).join('');
const lines = R.map((r) => `<polyline points="${pts(r.points)}" fill="none" stroke="${r.color}" stroke-width="${S(6.5)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const marks = R.map((r) => chevrons(r.points)).join('');
const heads = R.map((r) => arrowHead(r.points, r.color)).join('');
const starts = R.map((r) => startDot(r.points[0], r.color)).join('');
const tags = R.map((r) => tag(r.tagAt, r.tag, r.color)).join('');

const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#fff" fill-opacity=".28"/>
  <g transform="translate(${-cx * k} ${-cy * k})">${venueMark()}${shadow}${casing}${lines}${marks}${heads}${starts}${tags}</g>
</svg>`;

await sharp(src)
  .extract({ left: cx, top: cy, width: cw, height: ch })
  .resize(W, H, { kernel: 'lanczos3' })
  .modulate({ saturation: 0.45 })
  .composite([{ input: Buffer.from(overlay) }])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(path.join(root, cfg.output));
console.log(`✔ ${cfg.output} 생성 완료 (${W}×${H})`);
