import { h } from '../ui/dom.js';
import { field, choiceGroup, numberSelect, honeypot, lockButton } from '../ui/form.js';
import { withRetry, newReqId } from '../lib/api.js';

function buildForm(cfg, ctx, close) {
  const err = h('p', { class: 'form-error', role: 'alert' });
  const busCountField = field('탑승 인원', numberSelect('busCount', 1, 10));
  busCountField.hidden = true;
  const details = h('div', { class: 'rsvp__details' },
    field('참석 인원', numberSelect('count', 1, 10), '(본인 포함)'),
    field('식사', choiceGroup('meal', [['yes', '할게요'], ['no', '안 해요'], ['undecided', '미정']])),
    field('서울 대절버스', choiceGroup('bus', [['yes', '탈게요'], ['no', '안 타요']], {
      onchange: (e) => { busCountField.hidden = e.target.value !== 'yes'; }
    })),
    busCountField);
  const submit = h('button', { type: 'submit', class: 'btn btn--primary btn--block' }, '마음 전하기');

  const form = h('form', { class: 'rsvp', novalidate: true },
    h('p', { class: 'rsvp__lead muted' }, '원활한 준비를 위해 참석 여부를 알려주세요.'),
    field('이름', h('input', { class: 'input', name: 'name', maxlength: '20', autocomplete: 'name', required: true })),
    field('어느 쪽 하객이신가요?', choiceGroup('side', [['groom', '신랑측'], ['bride', '신부측']])),
    field('참석 여부', choiceGroup('attend', [['yes', '참석할게요'], ['no', '어려워요']], {
      onchange: (e) => { details.hidden = e.target.value !== 'yes'; }
    })),
    details,
    field('전하실 말', h('textarea', { class: 'textarea', name: 'message', maxlength: '300', rows: '3' }), '(선택)'),
    honeypot(),
    err,
    submit);

  let sending = false;
  const reqId = newReqId(); // 이 신청서를 다시 보내도 한 번만 저장
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    const f = new FormData(form);
    const payload = {
      name: String(f.get('name') || '').trim(), side: f.get('side'), attend: f.get('attend'),
      count: Number(f.get('count')), meal: f.get('meal'), bus: f.get('bus'),
      busCount: f.get('bus') === 'yes' ? Number(f.get('busCount')) : 0,
      message: String(f.get('message') || '').trim(), website: f.get('website') || '', reqId
    };
    const missing = !payload.name ? '이름을 적어 주세요'
      : !payload.side ? '신랑측/신부측을 골라 주세요'
      : !payload.attend ? '참석 여부를 골라 주세요'
      : payload.attend === 'yes' && !payload.meal ? '식사 여부를 골라 주세요'
      : payload.attend === 'yes' && !payload.bus ? '대절버스 이용 여부를 골라 주세요' : '';
    err.textContent = missing;
    if (missing) return;

    sending = true;
    const unlock = lockButton(submit, '보내는 중…');
    try {
      await withRetry(() => ctx.api.post('rsvp', payload));
      close();
      ctx.toast('소중한 마음 잘 전달되었어요 💌');
    } catch (ex) {
      ctx.toast(ex && ex.code === 'invalid' ? '입력 내용을 다시 확인해 주세요' : '전송에 실패했어요. 잠시 후 다시 시도해 주세요');
    } finally {
      sending = false;
      unlock();
    }
  });
  details.hidden = true;
  return form;
}

export function render(root, cfg, ctx) {
  const btn = root.querySelector('#rsvp-open');
  if (!btn) return;
  if (!ctx.phase.rsvpOpen) {
    btn.disabled = true;
    btn.textContent = '응답이 마감되었어요';
    return;
  }
  if (!ctx.api.available) btn.textContent = '참석 여부 전하기 (준비 중)';
  btn.addEventListener('click', () => {
    if (!ctx.api.available) return ctx.toast('참석 여부 응답은 곧 열려요');
    let modal;
    const form = buildForm(cfg, ctx, () => modal.close());
    modal = ctx.openModal(form, { title: '참석 여부 전하기' });
  });
}
