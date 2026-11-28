import { h } from './dom.js';

let seq = 0;

/** 라벨 + 입력칸. 라벨을 입력칸(또는 라디오 묶음)과 연결해 화면낭독기·탭 이동에 대응 */
export function field(label, control, hint) {
  const id = `f${++seq}`;
  const isGroup = control.getAttribute('role') === 'radiogroup';
  if (isGroup) control.setAttribute('aria-labelledby', id);
  else control.id = id;
  return h('div', { class: 'field' },
    h(isGroup ? 'p' : 'label', { class: 'field__label', id: isGroup ? id : null, for: isGroup ? null : id },
      label, hint ? h('small', null, ` ${hint}`) : null),
    control);
}

/** 라디오 버튼 묶음. options: [[value, label], ...] */
export function choiceGroup(name, options, { onchange } = {}) {
  return h('div', { class: 'choices', role: 'radiogroup' }, options.map(([value, label]) =>
    h('label', { class: 'choice' },
      h('input', { type: 'radio', name, value, onchange }),
      h('span', null, label))));
}

export function numberSelect(name, min, max, suffix = '명') {
  const opts = [];
  for (let i = min; i <= max; i++) opts.push(h('option', { value: String(i) }, `${i}${suffix}`));
  return h('select', { class: 'input', name }, opts);
}

export function honeypot() {
  return h('div', { class: 'honeypot', 'aria-hidden': 'true' },
    h('label', null, '웹사이트', h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' })));
}

/** 제출 버튼을 잠그고 원래 글자를 돌려주는 함수를 반환 */
export function lockButton(btn, busyText) {
  const text = btn.textContent;
  btn.disabled = true;
  btn.textContent = busyText;
  return () => { btn.disabled = false; btn.textContent = text; };
}
