import { h, put, secTitle } from '../ui/dom.js';
import { field, honeypot, lockButton } from '../ui/form.js';
import { sha256Hex } from '../lib/hash.js';
import { formatDotDate } from '../lib/date.js';

const MAX = 300;
const ERRORS = {
  too_fast: '잠시 후 다시 작성해 주세요',
  wrong_password: '비밀번호가 맞지 않아요',
  not_found: '이미 지워진 글이에요',
  invalid: '입력 내용을 다시 확인해 주세요'
};
const errorText = (e) => ERRORS[e && e.code] || '잠시 후 다시 시도해 주세요';

export function render(root, cfg, ctx) {
  const api = () => ctx.api;
  const list = h('ul', { class: 'gb-list', 'aria-live': 'polite' });
  const pager = h('div', { class: 'gb-pager' });
  let page = 1;

  async function load(n = page) {
    page = n;
    if (!api().available) {
      list.replaceChildren(h('li', { class: 'gb-empty muted' }, '방명록은 곧 열려요'));
      pager.replaceChildren();
      return;
    }
    list.setAttribute('aria-busy', 'true');
    try {
      const res = await api().get('guestbook', { page: n });
      list.replaceChildren(...(res.items.length
        ? res.items.map(item)
        : [h('li', { class: 'gb-empty muted' }, '첫 번째 축하 메시지를 남겨 주세요 💐')]));
      renderPager(Math.max(1, Math.ceil(res.total / (res.pageSize || 5))));
    } catch (e) {
      list.replaceChildren(h('li', { class: 'gb-empty muted' }, '방명록을 불러오지 못했어요 ',
        h('button', { type: 'button', class: 'btn btn--sm', onclick: () => load(n) }, '다시 시도')));
    } finally {
      list.removeAttribute('aria-busy');
    }
  }

  function renderPager(pages) {
    pager.replaceChildren();
    if (pages <= 1) return;
    for (let i = 1; i <= pages; i++) {
      pager.append(h('button', {
        type: 'button', class: 'gb-pager__btn', 'aria-current': i === page ? 'page' : null,
        'aria-label': `${i}페이지`, onclick: () => load(i)
      }, String(i)));
    }
  }

  function item(g) {
    return h('li', { class: 'gb-item' },
      h('div', { class: 'gb-item__head' },
        h('strong', { class: 'gb-item__name' }, g.name),
        h('time', { class: 'gb-item__date', datetime: g.createdAt }, formatDotDate(new Date(g.createdAt))),
        h('button', { type: 'button', class: 'gb-item__del', 'aria-label': `${g.name}님의 글 삭제`, onclick: () => askDelete(g) }, '삭제')),
      h('p', { class: 'gb-item__msg' }, g.message));
  }

  function askDelete(g) {
    let modal;
    const pw = h('input', { class: 'input', type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: '20' });
    const submit = h('button', { type: 'submit', class: 'btn btn--primary btn--block' }, '삭제하기');
    const form = h('form', { novalidate: true },
      field('작성할 때 정한 비밀번호', pw), submit);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!pw.value) return;
      const unlock = lockButton(submit, '삭제하는 중…');
      try {
        await api().post('guestbook_delete', { id: g.id, pwHash: await sha256Hex(pw.value) });
        modal.close();
        ctx.toast('글을 삭제했어요');
        load();
      } catch (ex) {
        ctx.toast(errorText(ex));
      } finally {
        unlock();
      }
    });
    modal = ctx.openModal(form, { title: '방명록 글 삭제' });
    pw.focus();
  }

  // 작성 폼
  const counter = h('span', { class: 'gb-form__count' }, `0 / ${MAX}`);
  const msg = h('textarea', { class: 'textarea', name: 'message', maxlength: String(MAX), rows: '4', placeholder: '두 사람에게 축하의 마음을 남겨 주세요',
    oninput: () => { counter.textContent = `${msg.value.length} / ${MAX}`; } });
  const submit = h('button', { type: 'submit', class: 'btn btn--primary btn--block' }, '남기기');
  const form = h('form', { class: 'gb-form card', novalidate: true, 'data-reveal': '' },
    h('div', { class: 'gb-form__row' },
      field('이름', h('input', { class: 'input', name: 'name', maxlength: '20', autocomplete: 'name' })),
      field('비밀번호', h('input', { class: 'input', name: 'pw', type: 'password', maxlength: '20', autocomplete: 'new-password' }), '(삭제용)')),
    field('메시지', msg),
    counter,
    honeypot(),
    submit);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    if (!api().available) return ctx.toast('방명록은 곧 열려요');
    const name = form.elements.namedItem('name').value.trim();
    const message = msg.value.trim();
    const pw = form.elements.namedItem('pw').value;
    if (!name) return ctx.toast('이름을 적어 주세요');
    if (!message) return ctx.toast('메시지를 적어 주세요');
    if (pw.length < 4) return ctx.toast('비밀번호는 4자 이상으로 정해 주세요');
    const unlock = lockButton(submit, '남기는 중…');
    try {
      await api().post('guestbook_add', { name, message, pwHash: await sha256Hex(pw), website: form.elements.namedItem('website').value });
      msg.value = '';
      form.elements.namedItem('pw').value = '';
      counter.textContent = `0 / ${MAX}`;
      ctx.toast('따뜻한 마음 고마워요 💕');
      load(1);
    } catch (ex) {
      ctx.toast(errorText(ex));
    } finally {
      unlock();
    }
  });

  put(root,
    secTitle('Guestbook', '방명록'),
    form,
    list,
    pager);
  load(1);
}
