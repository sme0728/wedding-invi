import { h, secTitle } from '../ui/dom.js';

const PSWP_JS = 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js';
const PSWP_CSS = 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.css';
const FIRST = 9;

let pswpModule;
function loadViewer() {
  if (!pswpModule) {
    document.head.appendChild(h('link', { rel: 'stylesheet', href: PSWP_CSS }));
    pswpModule = import(PSWP_JS).then((m) => m.default);
  }
  return pswpModule;
}

function hide(root) {
  root.hidden = true;
  document.querySelector('.nav__chip[href="#gallery"]')?.remove();
}

async function open(items, index) {
  try {
    const PhotoSwipe = await loadViewer();
    const pswp = new PhotoSwipe({
      dataSource: items.map((it, i) => ({ src: it.full, width: it.w, height: it.h, alt: `웨딩 사진 ${i + 1}` })),
      index,
      bgOpacity: 0.94,
      showHideAnimationType: 'fade',
      closeTitle: '닫기', arrowPrevTitle: '이전 사진', arrowNextTitle: '다음 사진', zoomTitle: '확대', errorMsg: '사진을 불러오지 못했어요'
    });
    pswp.init();
  } catch (e) {
    // 뷰어를 못 불러오면 원본 사진을 새 창으로
    window.open(items[index].full, '_blank', 'noopener');
  }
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
