import { h } from '../ui/dom.js';

const ITEMS = [
  ['greeting', '초대'], ['story', '우리 이야기'], ['gallery', '갤러리'], ['accounts', '마음 전하기'],
  ['location', '오시는 길'], ['daejeon', '대전 즐기기'], ['matching', '인연 찾기'],
  ['guestbook', '방명록'], ['upload', '사진 올리기']
];

/** 다른 섹션이 모두 그려진 뒤 호출: 보이는 섹션만 바로가기로 만듭니다 (화면 순서대로). */
export function render(root) {
  const labels = new Map(ITEMS);
  const sections = [...document.querySelectorAll('main > section[id]')]
    .filter((s) => labels.has(s.id) && !s.hidden && s.childElementCount > 0);
  const links = new Map();
  const list = h('div', { class: 'nav__list' }, sections.map((s) => {
    const a = h('a', { href: `#${s.id}`, class: 'nav__chip' }, labels.get(s.id));
    links.set(s.id, a);
    return a;
  }));
  root.append(list);

  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.classList.remove('is-active'));
      const a = links.get(e.target.id);
      a.classList.add('is-active');
      list.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
}
