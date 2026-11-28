let el;
let timer;

export function toast(message) {
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('is-shown');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-shown'), 2400);
}
