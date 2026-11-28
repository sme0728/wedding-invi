import { h, put, secTitle } from '../ui/dom.js';

function chapter(year, src, alt, text, mod) {
  return h('figure', { class: `story__chapter story__chapter--${mod}`, 'data-reveal': '' },
    h('span', { class: 'story__year' }, year),
    h('div', { class: 'story__photo' }, h('img', { src, alt, loading: 'lazy', decoding: 'async' })),
    h('figcaption', { class: 'story__text' }, text));
}

export function render(root, cfg) {
  const s = cfg.story;
  put(root,
    secTitle('Our story', `“${s.title}”`),
    chapter(s.beforeLabel, 'images/story-before.jpg', `${s.beforeLabel}년의 두 사람`, s.before, 'before'),
    h('div', { class: 'story__bridge', 'aria-hidden': 'true' }, h('span')),
    chapter(s.afterLabel, 'images/story-after.jpg', `${s.afterLabel}년의 두 사람`, s.after, 'after'));
}
