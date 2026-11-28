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

/** 약도: 누르면 크게 보기(확대 가능) + 경로 범례(images/map-routes.json) */
function routeMap(v, place) {
  const size = { width: 987, height: 630 };
  const legend = h('ol', { class: 'route-legend' });
  const open = () => openPhotoViewer([{ src: v.mapImage, ...size, alt: `${place} 오시는 길 약도` }]);
  const fig = h('figure', { class: 'venue__map' },
    h('button', { type: 'button', class: 'venue__map-btn', onclick: open, 'aria-label': '약도 크게 보기' },
      h('img', { src: v.mapImage, alt: `${place} 오시는 길 약도`, loading: 'lazy', width: size.width, height: size.height }),
      h('span', { class: 'venue__map-zoom', 'aria-hidden': 'true' }, '눌러서 크게 보기')),
    legend);
  if (!isBlank(v.mapRoutes)) {
    fetch(v.mapRoutes).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((data) => {
      if (!data || !Array.isArray(data.routes)) return legend.remove();
      size.width = data.width || size.width;
      size.height = data.height || size.height;
      legend.append(...data.routes.map((r) => h('li', { class: 'route-legend__item' },
        h('span', { class: 'route-legend__num', style: `background:${r.color}` }, r.id),
        h('span', { class: 'route-legend__label' }, r.label),
        isBlank(r.note) ? null : h('span', { class: 'route-legend__note' }, r.note))));
    });
  } else {
    legend.remove();
  }
  return fig;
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
