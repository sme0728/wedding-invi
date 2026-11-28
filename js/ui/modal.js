import { h } from './dom.js';

/** content 요소를 모달로 띄웁니다. 배경 탭·ESC·닫기 버튼으로 닫힘. */
export function openModal(content, { title = '' } = {}) {
  const prevOverflow = document.body.style.overflow;
  const close = () => {
    backdrop.classList.remove('is-open');
    document.body.style.overflow = prevOverflow;
    document.removeEventListener('keydown', onKey);
    setTimeout(() => backdrop.remove(), 200);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };

  const dialog = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '팝업' },
    h('button', { type: 'button', class: 'modal__close', 'aria-label': '닫기', onclick: close }, '×'),
    title ? h('h3', { class: 'modal__title' }, title) : null,
    content);
  const backdrop = h('div', { class: 'modal-backdrop', onclick: (e) => { if (e.target === backdrop) close(); } }, dialog);

  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKey);
  requestAnimationFrame(() => backdrop.classList.add('is-open'));
  return { close, el: dialog };
}
