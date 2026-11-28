/**
 * 작은 DOM 헬퍼. 문자열 자식은 항상 텍스트 노드가 되므로 HTML이 해석되지 않습니다.
 * h('p', { class: 'x', onclick: fn }, '텍스트', h('b', null, '굵게'))
 */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** 섹션 제목: 영문 소제목 + 한글 제목 */
export function secTitle(eyebrow, title) {
  return h('header', { class: 'sec-title', 'data-reveal': '' },
    h('p', { class: 'sec-title__eyebrow' }, eyebrow),
    h('h2', { class: 'sec-title__main' }, title));
}

export const isBlank = (v) => v == null || String(v).trim() === '';

/** null/false를 건너뛰는 append (Element.append(null)은 "null" 글자를 붙입니다). */
export function put(root, ...children) {
  append(root, children);
  return root;
}
