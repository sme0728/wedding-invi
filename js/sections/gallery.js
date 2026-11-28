import { h, secTitle } from '../ui/dom.js';
import { openPhotoViewer } from '../ui/photo-viewer.js';

const FIRST = 9;

function hide(root) {
  root.hidden = true;
  document.querySelector('.nav__chip[href="#gallery"]')?.remove();
}

function open(items, index) {
  openPhotoViewer(items.map((it, i) => ({ src: it.full, width: it.w, height: it.h, alt: `웨딩 사진 ${i + 1}` })), index);
}

export function render(root) {
  const grid = h('div', { class: 'gallery__grid', 'data-reveal': '' });
  const more = h('button', { type: 'button', class: 'btn gallery__more', hidden: true }, '사진 더보기');
  root.append(secTitle('Gallery', '우리의 순간들'), grid, more);

  fetch('images/gallery/manifest.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => [])
    .then((items) => {
      if (!Array.isArray(items) || !items.length) return hide(root);
      items.forEach((it, i) => {
        grid.append(h('button', {
          type: 'button', class: 'gallery__item', hidden: i >= FIRST,
          'aria-label': `사진 ${i + 1} 크게 보기`, onclick: () => open(items, i)
        }, h('img', { src: it.thumb, alt: '', loading: 'lazy', decoding: 'async', width: 400, height: 400 })));
      });
      if (items.length > FIRST) {
        more.hidden = false;
        more.addEventListener('click', () => {
          grid.querySelectorAll('.gallery__item[hidden]').forEach((b) => { b.hidden = false; });
          more.remove();
        });
      }
    });
}
