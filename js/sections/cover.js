import { h } from '../ui/dom.js';

const EN_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const pad = (n) => String(n).padStart(2, '0');

export function coverDateText(d) {
  const day = EN_DAYS[new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()];
  const h12 = d.hour % 12 === 0 ? 12 : d.hour % 12;
  return `${d.year}. ${pad(d.month)}. ${pad(d.day)}. ${day} ${h12}:${pad(d.minute)} ${d.hour < 12 ? 'AM' : 'PM'}`;
}

export function render(root, cfg) {
  root.append(
    h('div', { class: 'cover__photo' },
      h('img', { src: 'images/cover.jpg', alt: `${cfg.groom.name}, ${cfg.bride.name} 웨딩 사진`, fetchpriority: 'high', decoding: 'async' }),
      h('span', { class: 'cover__stamp', 'aria-hidden': 'true' }, `'${String(cfg.date.year).slice(2)} ${cfg.date.month} ${cfg.date.day}`)),
    h('div', { class: 'cover__text' },
      h('p', { class: 'cover__eyebrow' }, 'Wedding invitation'),
      h('p', { class: 'cover__big', 'aria-hidden': 'true' }, `${pad(cfg.date.month)}.${pad(cfg.date.day)}`),
      h('h1', { class: 'cover__names' },
        h('span', null, cfg.groom.name),
        h('span', { class: 'cover__amp', 'aria-label': '그리고' }, '&'),
        h('span', null, cfg.bride.name)),
      h('p', { class: 'cover__date' }, coverDateText(cfg.date)),
      h('p', { class: 'cover__venue' }, `${cfg.venue.name}${cfg.venue.hall ? ' ' + cfg.venue.hall : ''}`),
      cfg.venue.route ? h('p', { class: 'cover__route' }, cfg.venue.route) : null),
    h('div', { class: 'cover__scroll', 'aria-hidden': 'true' }, h('span')));
}
