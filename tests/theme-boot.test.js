import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadClassic } from './helpers/load-classic.js';

function boot(search = '', theme = 'forest') {
  const link = { href: '' };
  const html = { dataset: {} };
  const ctx = loadClassic('js/theme-boot.js', {
    WEDDING: { theme, showThemeSwitcher: false },
    location: { search },
    document: {
      documentElement: html,
      getElementById: (id) => (id === 'theme-css' ? link : null),
      addEventListener() {}
    }
  });
  return { ctx, link, html };
}

test('resolveTheme', () => {
  const { ctx } = boot();
  assert.equal(ctx.resolveTheme('?theme=chalk', 'forest'), 'chalk');
  assert.equal(ctx.resolveTheme('?theme=evil', 'minimal'), 'minimal');
  assert.equal(ctx.resolveTheme('', 'nope'), 'forest');
  assert.equal(ctx.resolveTheme('?a=1&theme=pastel', 'forest'), 'pastel');
});

test('applies theme stylesheet and data attribute on load', () => {
  const { link, html } = boot('?theme=minimal', 'forest');
  assert.equal(link.href, 'css/themes/minimal.css');
  assert.equal(html.dataset.theme, 'minimal');
});
