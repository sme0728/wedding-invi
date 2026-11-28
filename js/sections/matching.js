import { h, put, secTitle, isBlank } from '../ui/dom.js';

const STEPS = [
  ['📝', '신청하기', '아래 버튼으로 간단한 신청서를 작성해 주세요.'],
  ['💞', '신랑·신부의 매칭', '두 사람이 정성껏 살펴보고 잘 어울릴 것 같은 분들을 이어드려요.'],
  ['📞', '연락처 전달', '결혼식 2주 전쯤, 신랑·신부가 직접 연락드려 상대방 연락처를 알려드려요.'],
  ['☕', '결혼식 날 대전에서', '남성분이 먼저 연락해 결혼식 날 대전에서 만날 약속을 잡아 주세요.']
];

function deadlineText(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dow = ['일', '월', '화', '수', '목', '금', '토'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `신청 마감 ${m}월 ${d}일(${dow})`;
}

export function render(root, cfg, ctx) {
  const m = cfg.matching;
  const ready = !isBlank(m.formUrl);
  const open = ready && ctx.phase.matchingOpen;
  const label = !ctx.phase.matchingOpen ? '신청이 마감되었어요' : ready ? '신청하기' : '신청서 준비 중이에요';

  put(root,
    secTitle('New connection', '결혼식에서 새로운 인연 찾기'),
    h('p', { class: 'matching__intro', 'data-reveal': '' },
      '저희의 소중한 지인분들 중 좋은 인연을 기다리는 분이 계신가요?\n두 사람이 오작교가 되어 드릴게요 💌'),
    h('ol', { class: 'steps' }, STEPS.map(([icon, title, desc], i) =>
      h('li', { class: 'step', 'data-reveal': '' },
        h('span', { class: 'step__icon', 'aria-hidden': 'true' }, icon),
        h('div', null,
          h('p', { class: 'step__title' }, `${i + 1}. ${title}`),
          h('p', { class: 'step__desc' }, desc))))),
    h('p', { class: 'matching__note muted', 'data-reveal': '' },
      '모든 분이 매칭되지는 않을 수 있어요.\n너그러운 마음으로 신청해 주세요 :)'),
    h('p', { class: 'matching__deadline', 'data-reveal': '' }, deadlineText(m.deadline)),
    open
      ? h('a', { class: 'btn btn--primary btn--block', href: m.formUrl, target: '_blank', rel: 'noopener' }, label)
      : h('button', { type: 'button', class: 'btn btn--primary btn--block', disabled: true }, label));
}
