// 원본 사진(originals/)을 웹용 사진(images/)으로 변환합니다.
// 사용법: npm run images
import { readdirSync, mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const COVER_EDGE = 1600;
const STORY_EDGE = 1400;
const GALLERY_EDGE = 1600;
const THUMB = 400;
const OG_W = 1200;
const OG_H = 630;
const OG_MAX_BYTES = 300 * 1024;

const findFile = (dir, base) =>
  readdirSync(dir).find((f) => /\.(jpe?g|png)$/i.test(f) && f.replace(/\.[^.]+$/, '').toLowerCase() === base);

const jpeg = (img, quality = 82) => img.jpeg({ quality, mozjpeg: true });

// .rotate() applies EXIF orientation to pixels; sharp drops metadata unless asked to keep it.
const capped = (file, edge) =>
  sharp(file).rotate().resize({ width: edge, height: edge, fit: 'inside', withoutEnlargement: true });

async function writeOg(file, outFile, focusY) {
  const { data, info } = await sharp(file).rotate().toBuffer({ resolveWithObject: true });
  const scale = Math.max(OG_W / info.width, OG_H / info.height);
  const w = Math.round(info.width * scale);
  const h = Math.round(info.height * scale);
  const left = Math.max(0, Math.round((w - OG_W) / 2));
  const top = Math.min(Math.max(0, Math.round(focusY * h - OG_H / 2)), h - OG_H);
  for (let q = 82; q >= 40; q -= 5) {
    const buf = await sharp(data)
      .resize(w, h)
      .extract({ left, top, width: OG_W, height: OG_H })
      .jpeg({ quality: q, mozjpeg: true })
      .toBuffer();
    if (buf.length <= OG_MAX_BYTES || q - 5 < 40) {
      writeFileSync(outFile, buf);
      return;
    }
  }
}

export async function optimizeAll({ srcDir, outDir, options = {} }) {
  const focusY = options.og?.focusY ?? 0.62;
  const imgDir = path.join(outDir, 'images');
  const galDir = path.join(imgDir, 'gallery');
  mkdirSync(imgDir, { recursive: true });
  const written = [];
  const out = (rel) => (written.push(rel), path.join(outDir, rel));

  const home = findFile(srcDir, 'home_picture');
  if (home) {
    const f = path.join(srcDir, home);
    await jpeg(capped(f, COVER_EDGE)).toFile(out('images/cover.jpg'));
    await writeOg(f, out('images/og.jpg'), focusY);
  }
  for (const [base, name] of [['before_picture', 'story-before'], ['after_picture', 'story-after']]) {
    const found = findFile(srcDir, base);
    if (found) await jpeg(capped(path.join(srcDir, found), STORY_EDGE)).toFile(out(`images/${name}.jpg`));
  }

  // Gallery: rebuild from scratch so removed photos disappear too.
  rmSync(galDir, { recursive: true, force: true });
  mkdirSync(path.join(galDir, 'thumb'), { recursive: true });
  const gSrc = path.join(srcDir, 'gallery');
  const files = existsSync(gSrc)
    ? readdirSync(gSrc).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    : [];
  const manifest = [];
  for (const [i, f] of files.entries()) {
    const nn = String(i + 1).padStart(2, '0');
    const full = `images/gallery/${nn}.jpg`;
    const thumb = `images/gallery/thumb/${nn}.jpg`;
    const info = await jpeg(capped(path.join(gSrc, f), GALLERY_EDGE)).toFile(out(full));
    await jpeg(
      sharp(path.join(gSrc, f)).rotate().resize(THUMB, THUMB, { fit: 'cover', position: sharp.strategy.attention }),
      78
    ).toFile(out(thumb));
    manifest.push({ full, thumb, w: info.width, h: info.height });
  }
  writeFileSync(out('images/gallery/manifest.json'), JSON.stringify(manifest, null, 2));
  return { written, galleryCount: manifest.length };
}

// CLI
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const cfgPath = path.join(root, 'tools', 'images.config.json');
  const options = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {};
  const { written, galleryCount } = await optimizeAll({ srcDir: path.join(root, 'originals'), outDir: root, options });
  console.log(written.filter((w) => !w.includes('/thumb/')).join('\n'));
  console.log(`\n✔ 완료: 갤러리 사진 ${galleryCount}장`);
}
