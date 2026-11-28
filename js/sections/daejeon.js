import { h, put, secTitle, isBlank } from '../ui/dom.js';
import { kakaoRoute } from '../lib/links.js';
import { distanceKm, sortByDistance, formatDistance, hasCoords } from '../lib/geo.js';

const TABS = [
  ['sungsimdang', '🍞 성심당'],
  ['food', '🍜 맛집'],
  ['tour', '🌳 관광']
];

function card(it, venue) {
  const dist = hasCoords(venue) && hasCoords(it) ? formatDistance(distanceKm(venue, it)) : null;
  return h('article', { class: 'spot' },
    h('h3', { class: 'spot__name' }, it.name),
    isBlank(it.desc) ? null : h('p', { class: 'spot__desc' }, it.desc),
    h('dl', { class: 'spot__meta' },
      dist ? [h('dt', null, '거리'), h('dd', null, dist)] : null,
      isBlank(it.hours) ? null : [h('dt', null, '영업'), h('dd', null, it.hours)],
      isBlank(it.closed) ? null : [h('dt', null, '휴무'), h('dd', null, it.closed)]),
    h('a', {
      class: 'btn btn--sm spot__map', target: '_blank', rel: 'noopener',
      href: kakaoRoute({ name: it.name, lat: it.lat, lng: it.lng })
    }, '지도 보기'));
}

export function render(root, cfg) {
  const data = cfg.daejeon;
  const tabs = TABS.filter(([key]) => Array.isArray(data[key]) && data[key].length);
  if (!tabs.length) return;

  const panels = {};
  const buttons = {};
  const select = (key) => {
    for (const [k] of tabs) {
      buttons[k].setAttribute('aria-selected', String(k === key));
      panels[k].hidden = k !== key;
    }
  };
  for (const [key] of tabs) {
    const items = key === 'sungsimdang' ? sortByDistance(data[key], cfg.venue) : data[key];
    panels[key] = h('div', { class: 'spots', role: 'tabpanel', id: `spots-${key}` }, items.map((it) => card(it, cfg.venue)));
  }

  put(root,
    secTitle('Enjoy Daejeon', '대전 즐기기'),
    h('p', { class: 'muted daejeon__note', 'data-reveal': '' }, '멀리서 와주시는 만큼 대전도 즐겁게 둘러보고 가세요!'),
    h('div', { class: 'tabs', role: 'tablist', 'data-reveal': '' }, tabs.map(([key, label]) => {
      buttons[key] = h('button', { type: 'button', class: 'tabs__btn', role: 'tab', 'aria-controls': `spots-${key}`, onclick: () => select(key) }, label);
      return buttons[key];
    })),
    h('div', { 'data-reveal': '' }, tabs.map(([key]) => panels[key])),
    h('p', { class: 'muted daejeon__foot' }, '영업시간·휴무는 바뀔 수 있으니 방문 전에 한 번 더 확인해 주세요.'));
  select(tabs[0][0]);
}
