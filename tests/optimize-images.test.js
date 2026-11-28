import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { optimizeAll } from '../tools/optimize-images.mjs';

const solid = (w, h, color = '#4a7a3a') =>
  sharp({ create: { width: w, height: h, channels: 3, background: color } });

let src, out;

before(async () => {
  const base = mkdtempSync(path.join(tmpdir(), 'wedimg-'));
  src = path.join(base, 'src');
  out = path.join(base, 'out');
  mkdirSync(path.join(src, 'gallery'), { recursive: true });
  await solid(5000, 3000).jpeg().toFile(path.join(src, 'home_picture.jpg'));
  await solid(2048, 1367).jpeg().toFile(path.join(src, 'before_picture.jpg'));
  await solid(600, 300).jpeg().withMetadata({ orientation: 6 }).toFile(path.join(src, 'after_picture.JPG'));
  await solid(1200, 900, '#c88').jpeg().toFile(path.join(src, 'gallery', 'b.jpg'));
  await solid(800, 1000, '#88c').png().toFile(path.join(src, 'gallery', 'a.png'));
  await optimizeAll({ srcDir: src, outDir: out, options: {} });
});

test('rotates by EXIF', async () => {
  const m = await sharp(path.join(out, 'images', 'story-after.jpg')).metadata();
  assert.equal(m.width, 300);
  assert.equal(m.height, 600);
  assert.ok(m.orientation === undefined || m.orientation === 1);
  assert.equal(m.exif, undefined);
});

test('og is 1200x630', async () => {
  const p = path.join(out, 'images', 'og.jpg');
  const m = await sharp(p).metadata();
  assert.equal(m.width, 1200);
  assert.equal(m.height, 630);
  assert.ok(statSync(p).size <= 300 * 1024);
});

test('gallery manifest', async () => {
  const manifest = JSON.parse(readFileSync(path.join(out, 'images', 'gallery', 'manifest.json'), 'utf8'));
  assert.equal(manifest.length, 2);
  assert.equal(manifest[0].full, 'images/gallery/01.jpg');
  assert.equal(manifest[0].thumb, 'images/gallery/thumb/01.jpg');
  const full = await sharp(path.join(out, manifest[0].full)).metadata();
  assert.equal(manifest[0].w, full.width);
  assert.equal(manifest[0].h, full.height);
  assert.equal(full.width, 800); // a.png sorted first
  const thumb = await sharp(path.join(out, manifest[0].thumb)).metadata();
  assert.equal(thumb.width, 400);
  assert.equal(thumb.height, 400);
});

test('long edge cap', async () => {
  const m = await sharp(path.join(out, 'images', 'cover.jpg')).metadata();
  assert.equal(m.width, 1600);
  assert.equal(m.height, 960);
});
