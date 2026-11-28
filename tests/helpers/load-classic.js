import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Run a classic (non-module) script in a fresh vm context and return the context. */
export function loadClassic(relPath, globals = {}) {
  const ctx = { console, ...globals };
  ctx.window = ctx.window || ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(path.join(root, relPath), 'utf8'), ctx, { filename: relPath });
  return ctx;
}
