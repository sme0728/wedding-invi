import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

let execResult;
let execCalls;
let writeCalls;

beforeEach(() => {
  execCalls = 0;
  writeCalls = 0;
  globalThis.window = globalThis;
  globalThis.isSecureContext = true;
  globalThis.document = {
    body: { appendChild() {} },
    createElement: () => ({ value: '', style: {}, setAttribute() {}, select() {}, setSelectionRange() {}, remove() {} }),
    execCommand: () => { execCalls++; return execResult; }
  };
  Object.defineProperty(globalThis, 'navigator', {
    value: { clipboard: { writeText: async () => { writeCalls++; } } },
    configurable: true
  });
});

test('copyText tries the synchronous execCommand first (keeps the tap gesture on iOS)', async () => {
  const { copyText } = await import('../js/ui/clipboard.js');
  execResult = true;
  assert.equal(await copyText('123'), true);
  assert.equal(execCalls, 1);
  assert.equal(writeCalls, 0);
});

test('copyText falls back to the Clipboard API when execCommand fails', async () => {
  const { copyText } = await import('../js/ui/clipboard.js');
  execResult = false;
  assert.equal(await copyText('123'), true);
  assert.equal(writeCalls, 1);
});
