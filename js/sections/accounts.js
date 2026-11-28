import { h, put, secTitle, isBlank } from '../ui/dom.js';
import { copyWithToast } from '../ui/clipboard.js';

function row(a, ctx) {
  const ready = !isBlank(a.number);
  return h('li', { class: 'acct' },
    h('div', { class: 'acct__who' },
      h('span', { class: 'acct__role' }, a.role),
      h('span', { class: 'acct__name' }, a.name)),
    h('div', { class: 'acct__num' }, ready ? `${a.bank} ${a.number}` : '계좌 정보 준비 중이에요'),
    ready ? h('div', { class: 'acct__btns' },
      h('button', {
        type: 'button', class: 'btn btn--sm',
        onclick: () => copyWithToast(ctx, `${a.bank} ${a.number} ${a.name}`, '계좌번호가 복사되었어요')
      }, '복사'),
      isBlank(a.kakaopay) ? null : h('a', { class: 'btn btn--sm btn--kakaopay', href: a.kakaopay, target: '_blank', rel: 'noopener' }, '카카오페이')
    ) : null);
}

function group(title, list, ctx) {
  return h('details', { class: 'acct-group', 'data-reveal': '' },
    h('summary', { class: 'acct-group__head' }, h('span', null, title), h('span', { class: 'acct-group__icon', 'aria-hidden': 'true' })),
    h('ul', { class: 'acct-group__list' }, list.map((a) => row(a, ctx))));
}

export function render(root, cfg, ctx) {
  put(root,
    secTitle('With heart', '마음 전하실 곳'),
    h('p', { class: 'accounts__note muted', 'data-reveal': '' },
      '참석이 어려우신 분들을 위해 계좌번호를 함께 적어 두었어요.\n너그러운 마음으로 양해 부탁드립니다.'),
    group('신랑측 계좌번호', cfg.accounts.groom, ctx),
    group('신부측 계좌번호', cfg.accounts.bride, ctx));
}
