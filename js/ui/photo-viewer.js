// 사진 크게 보기 (PhotoSwipe, 두 손가락 확대·넘기기). 갤러리와 약도가 함께 씁니다.
import { h } from './dom.js';

const PSWP_JS = 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js';
const PSWP_CSS = 'https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.css';

let pswpModule;
function loadViewer() {
  if (!pswpModule) {
    document.head.appendChild(h('link', { rel: 'stylesheet', href: PSWP_CSS }));
    pswpModule = import(PSWP_JS).then((m) => m.default);
  }
  return pswpModule;
}

/** items: [{ src, width, height, alt }] */
export async function openPhotoViewer(items, index = 0) {
  try {
    const PhotoSwipe = await loadViewer();
    new PhotoSwipe({
      dataSource: items,
      index,
      bgOpacity: 0.94,
      showHideAnimationType: 'fade',
      closeTitle: '닫기', arrowPrevTitle: '이전 사진', arrowNextTitle: '다음 사진', zoomTitle: '확대', errorMsg: '사진을 불러오지 못했어요'
    }).init();
  } catch (e) {
    // 뷰어를 못 불러오면 원본 사진을 새 창으로
    window.open(items[index].src, '_blank', 'noopener');
  }
}
