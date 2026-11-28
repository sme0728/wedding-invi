import { h, put, secTitle, isBlank } from '../ui/dom.js';
import { copyWithToast } from '../ui/clipboard.js';
import { openAppOrFallback } from '../ui/app-link.js';
import { onLongPress } from '../ui/long-press.js';
import { openPhotoViewer } from '../ui/photo-viewer.js';
import { naverRoute, kakaoRoute, tmapRoute, googleCalendarUrl, externalIfKakao } from '../lib/links.js';

const SOON = '자세한 안내는 곧 올려드릴게요.';

function mapButtons(cfg, ctx) {
  const v = cfg.venue;
  const naver = naverRoute(v, cfg.siteUrl || location.origin);
  const tmap = tmapRoute(v);
  const icon = (cls) => h('span', { class: `map-btn__icon ${cls}`, 'aria-hidden': 'true' });
  return h('div', { class: 'map-btns', 'data-reveal': '' },
    h('button', { type: 'button', class: 'btn map-btn', onclick: () => openAppOrFallback(naver.app, naver.web) }, icon('is-naver'), '네이버지도'),
    h('a', { class: 'btn map-btn', href: kakaoRoute(v), target: '_blank', rel: 'noopener' }, icon('is-kakao'), '카카오맵'),
    h('button', {
      type: 'button', class: 'btn map-btn',
      onclick: () => openAppOrFallback(tmap.app, ctx.env.ios ? tmap.ios : tmap.android)
    }, icon('is-tmap'), '티맵'));
}

/** 약도: 누르면 크게 보기(두 손가락 확대) + 경로 설명 */
function routeMap(v, place) {
  const alt = `${place} 오시는 길 약도`;
  const img = h('img', { src: v.mapImage, alt, loading: 'lazy', decoding: 'async' });
  const open = () => openPhotoViewer([{ src: v.mapImage, width: img.naturalWidth || 1600, height: img.naturalHeight || 1000, alt }]);
  const legend = Array.isArray(v.mapLegend) && v.mapLegend.length
    ? h('ul', { class: 'route-legend' }, v.mapLegend.map((r) => h('li', { class: 'route-legend__item' },
        h('span', { class: 'route-legend__swatch', style: `background:${r.color}`, 'aria-hidden': 'true' }),
        h('span', { class: 'route-legend__label' },
          r.kind ? `${r.kind} : ` : null,
          isBlank(r.url)
            ? (r.name || r.label)
            : h('a', { class: 'route-legend__link', href: r.url, target: '_blank', rel: 'noopener' }, r.name || r.label)),
        isBlank(r.note) ? null : h('span', { class: 'route-legend__note' }, r.note))))
    : null;
  return h('figure', { class: 'venue__map' },
    h('button', { type: 'button', class: 'venue__map-btn', onclick: open, 'aria-label': '약도 크게 보기' },
      img,
      h('span', { class: 'venue__map-zoom', 'aria-hidden': 'true' }, '눌러서 크게 보기')),
    legend);
}

/** 주소: 꾹 누르면(0.5초) 복사 */
function addressPress(address, ctx) {
  const el = h('span', { class: 'addr-press', role: 'button', tabindex: '0', 'aria-label': `${address}, 꾹 누르면 주소가 복사돼요` },
    h('span', { class: 'addr-press__text' }, address),
    h('span', { class: 'addr-press__hint', 'aria-hidden': 'true' }));
  onLongPress(el, () => copyWithToast(ctx, address, '주소가 복사되었어요'));
  return el;
}

function infoBlock(icon, title, text) {
  return h('div', { class: 'way', 'data-reveal': '' },
    h('h3', { class: 'way__title' }, h('span', { 'aria-hidden': 'true' }, icon), ` ${title}`),
    h('p', { class: `way__text${isBlank(text) ? ' muted' : ''}` }, isBlank(text) ? SOON : text));
}

function calendarButtons(cfg, ctx) {
  const icsAbs = new URL('assets/wedding.ics', location.href).href;
  const icsHref = ctx.env.kakao ? externalIfKakao(icsAbs, ctx.env) : 'assets/wedding.ics';
  return h('div', { class: 'btn-row cal-btns', 'data-reveal': '' },
    h('a', { class: 'btn', href: externalIfKakao(googleCalendarUrl(cfg), ctx.env), target: '_blank', rel: 'noopener' }, '구글 캘린더에 추가'),
    h('a', { class: 'btn', href: icsHref, download: ctx.env.kakao ? null : 'wedding.ics' }, '다른 캘린더에 추가'));
}

export function render(root, cfg, ctx) {
  const v = cfg.venue;
  const place = v.name;
  put(root,
    secTitle('Location', '오시는 길'),
    h('div', { class: 'venue', 'data-reveal': '' },
      h('p', { class: 'venue__name' }, place),
      isBlank(v.address)
        ? h('p', { class: 'venue__addr muted' }, '주소는 곧 올려드릴게요')
        : h('p', { class: 'venue__addr' }, addressPress(v.address, ctx)),
      isBlank(v.tel) ? null : h('a', { class: 'venue__tel', href: `tel:${v.tel.replace(/[^0-9+]/g, '')}` }, `☎ ${v.tel}`),
      Array.isArray(v.floors) && v.floors.length
        ? h('dl', { class: 'venue__floors' }, v.floors.map(([floor, desc]) => [h('dt', null, floor), h('dd', null, desc)]))
        : null),
    isBlank(v.mapImage) ? null : routeMap(v, place),
    mapButtons(cfg, ctx),
    h('p', { class: 'map-note muted' }, '버튼을 누르면 식장이 도착지로 설정돼요'),
    h('div', { class: 'ways' },
      infoBlock('🚄', '기차 (KTX · SRT)', cfg.transport.train),
      infoBlock('🚌', '시외버스', cfg.transport.bus),
      infoBlock('⏰', '미리 예매해 주세요', cfg.transport.booking),
      infoBlock('🚍', '서울 대절버스', cfg.transport.seoulBus),
      infoBlock('🚐', '대전역 셔틀', cfg.transport.shuttle),
      isBlank(v.parking) ? null : infoBlock('🅿️', '주차 안내', v.parking)),
    h('div', { class: 'loc-actions', 'data-reveal': '' },
      h('button', { type: 'button', id: 'rsvp-open', class: 'btn btn--primary btn--block' }, '참석 여부 전하기'),
      calendarButtons(cfg, ctx)));
}
