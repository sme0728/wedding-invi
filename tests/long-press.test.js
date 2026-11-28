import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { onLongPress } from '../js/ui/long-press.js';

function fakeEl() {
  const el = new EventTarget();
  const set = new Set();
  el.classList = { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) };
  return el;
}
const ev = (type, extra = {}) => Object.assign(new Event(type, { cancelable: true }), { clientX: 0, clientY: 0, ...extra });

test('fires on release after holding long enough', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const el = fakeEl();
  let fired = 0;
  onLongPress(el, () => fired++, { delay: 500 });
  el.dispatchEvent(ev('pointerdown'));
  mock.timers.tick(499);
  el.dispatchEvent(ev('pointerup'));
  assert.equal(fired, 0, 'short tap does nothing');
  el.dispatchEvent(ev('pointerdown'));
  mock.timers.tick(500);
  assert.equal(el.classList.contains('is-armed'), true);
  assert.equal(fired, 0, 'waits for release (iOS needs a user gesture)');
  el.dispatchEvent(ev('pointerup'));
  assert.equal(fired, 1);
  assert.equal(el.classList.contains('is-armed'), false);
  mock.timers.reset();
});

test('moving the finger (scrolling) cancels', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const el = fakeEl();
  let fired = 0;
  onLongPress(el, () => fired++, { delay: 500 });
  el.dispatchEvent(ev('pointerdown', { clientX: 0, clientY: 0 }));
  el.dispatchEvent(ev('pointermove', { clientX: 0, clientY: 30 }));
  mock.timers.tick(600);
  el.dispatchEvent(ev('pointerup'));
  el.dispatchEvent(ev('pointerdown'));
  mock.timers.tick(600);
  el.dispatchEvent(ev('pointercancel'));
  el.dispatchEvent(ev('pointerup'));
  assert.equal(fired, 0);
  mock.timers.reset();
});

test('keyboard Enter fires and native context menu is suppressed', () => {
  const el = fakeEl();
  let fired = 0;
  onLongPress(el, () => fired++);
  el.dispatchEvent(Object.assign(ev('keydown'), { key: 'Enter' }));
  assert.equal(fired, 1);
  const cm = ev('contextmenu');
  el.dispatchEvent(cm);
  assert.equal(cm.defaultPrevented, true);
});
