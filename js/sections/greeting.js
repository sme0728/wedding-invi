import { h, put, secTitle } from '../ui/dom.js';
import { daysUntil, ddayLabel, formatKoreanDate } from '../lib/date.js';

function parentsLine(p) {
  const parents = [p.father, p.mother].filter(Boolean).join(' · ');
  if (!parents) return null;
  return h('p', { class: 'parents__row' },
    h('span', { class: 'parents__names' }, parents),
    h('span', { class: 'parents__rel' }, `의 ${p.order}`),
    h('strong', null, p.firstName));
}

function calendar(d) {
  const first = new Date(Date.UTC(d.year, d.month - 1, 1)).getUTCDay();
  const last = new Date(Date.UTC(d.year, d.month, 0)).getUTCDate();
  const cells = [];
  ['일', '월', '화', '수', '목', '금', '토'].forEach((w, i) =>
    cells.push(h('span', { class: `cal__w${i === 0 ? ' is-sun' : ''}` }, w)));
  for (let i = 0; i < first; i++) cells.push(h('span'));
  for (let day = 1; day <= last; day++) {
    const dow = (first + day - 1) % 7;
    const cls = ['cal__d', dow === 0 && 'is-sun', day === d.day && 'is-day'].filter(Boolean).join(' ');
    cells.push(h('span', { class: cls, 'aria-current': day === d.day ? 'date' : null }, String(day)));
  }
  return h('div', { class: 'cal', 'data-reveal': '' },
    h('p', { class: 'cal__month' }, `${d.year}. ${String(d.month).padStart(2, '0')}`),
    h('div', { class: 'cal__grid' }, cells));
}

function dday(cfg, ctx) {
  if (ctx.phase.afterWedding) {
    return h('div', { class: 'dday dday--after', 'data-reveal': '' },
      h('p', { class: 'dday__text' }, '함께해 주셔서 진심으로 감사합니다.'),
      h('p', { class: 'dday__sub' }, '보내주신 축복 잊지 않고 예쁘게 잘 살겠습니다.'));
  }
  const n = daysUntil(ctx.now, cfg.date);
  const names = `${cfg.groom.firstName} ♥ ${cfg.bride.firstName}`;
  return h('div', { class: 'dday', 'data-reveal': '' },
    h('p', { class: 'dday__label' }, ddayLabel(n)),
    h('p', { class: 'dday__text' },
      n === 0 ? `오늘, ${names} 결혼합니다!` : [`${names}의 결혼식이 `, h('b', null, `${n}일`), ' 남았어요']));
}

export function render(root, cfg, ctx) {
  put(root,
    secTitle('Invitation', '초대합니다'),
    h('p', { class: 'greeting__text', 'data-reveal': '' }, cfg.greeting),
    h('div', { class: 'parents', 'data-reveal': '' }, parentsLine(cfg.groom), parentsLine(cfg.bride)),
    h('p', { class: 'greeting__when', 'data-reveal': '' }, formatKoreanDate(cfg.date),
      h('br'), `${cfg.venue.name}${cfg.venue.hall ? ' ' + cfg.venue.hall : ''}`,
      cfg.venue.route ? [h('br'), h('span', { class: 'venue-route' }, cfg.venue.route)] : null),
    calendar(cfg.date),
    dday(cfg, ctx));
}
