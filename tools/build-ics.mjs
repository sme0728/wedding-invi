// config.js 내용으로 assets/wedding.ics 를 만듭니다. 사용법: npm run ics
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { buildIcs } from '../js/lib/links.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {};
ctx.window = ctx;
vm.runInNewContext(readFileSync(path.join(root, 'config.js'), 'utf8'), ctx);
mkdirSync(path.join(root, 'assets'), { recursive: true });
writeFileSync(path.join(root, 'assets', 'wedding.ics'), buildIcs(ctx.WEDDING));
console.log('✔ assets/wedding.ics 생성 완료');
