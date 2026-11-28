import { h, put, isBlank } from '../ui/dom.js';
import { copyWithToast } from '../ui/clipboard.js';
import { formatKoreanDate } from '../lib/date.js';

const KAKAO_SDK = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';

function loadKakao(key) {
  return new Promise((resolve, reject) => {
    if (window.Kakao) return resolve(window.Kakao);
    const s = h('script', { src: KAKAO_SDK, crossorigin: 'anonymous' });
    s.onload = () => resolve(window.Kakao);
    s.onerror = reject;
    document.head.appendChild(s);
  }).then((Kakao) => {
    if (!Kakao.isInitialized()) Kakao.init(key);
    return Kakao;
  });
}

const pageUrl = (cfg) => cfg.siteUrl || location.href.split(/[?#]/)[0];

export function render(root, cfg, ctx) {
  const url = pageUrl(cfg);
  const title = `${cfg.groom.name} ♥ ${cfg.bride.name} 결혼합니다`;
  const buttons = [];

  if (!isBlank(cfg.kakaoJsKey)) {
    buttons.push(h('button', {
      type: 'button', class: 'btn btn--kakao',
      onclick: async () => {
        try {
          const Kakao = await loadKakao(cfg.kakaoJsKey);
          const link = { mobileWebUrl: url, webUrl: url };
          Kakao.Share.sendDefault({
            objectType: 'feed',
            content: { title, description: `${formatKoreanDate(cfg.date)}\n${cfg.venue.name}`, imageUrl: new URL('images/og.jpg', url).href, link },
            buttons: [{ title: '청첩장 보기', link }]
          });
        } catch (e) {
          copyWithToast(ctx, url, '카카오톡 공유가 안 되어 링크를 복사했어요');
        }
      }
    }, '카카오톡으로 공유하기'));
  }
  buttons.push(h('button', { type: 'button', class: 'btn', onclick: () => copyWithToast(ctx, url, '청첩장 주소가 복사되었어요') }, '링크 복사하기'));

  put(root,
    h('p', { class: 'share__thanks' }, '함께해 주셔서 감사합니다'),
    h('p', { class: 'share__names muted' }, `${cfg.groom.firstName} & ${cfg.bride.firstName}`),
    h('div', { class: 'btn-row share__btns' }, buttons));
}
