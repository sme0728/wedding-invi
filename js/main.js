// 청첩장 진입점: 공통 ctx를 만들고 섹션을 순서대로 그립니다.
import { getPhase } from './lib/phase.js';
import { detectEnv } from './lib/env.js';
import { createApi } from './lib/api.js';
import { toast } from './ui/toast.js';
import { copyText } from './ui/clipboard.js';
import { openModal } from './ui/modal.js';
import { observeReveal } from './ui/reveal.js';
import * as cover from './sections/cover.js';
import * as greeting from './sections/greeting.js';
import * as story from './sections/story.js';
import * as gallery from './sections/gallery.js';
import * as accounts from './sections/accounts.js';
import * as location_ from './sections/location.js';
import * as rsvp from './sections/rsvp.js';
import * as daejeon from './sections/daejeon.js';
import * as matching from './sections/matching.js';
import * as guestbook from './sections/guestbook.js';
import * as upload_ from './sections/upload.js';
import * as share from './sections/share.js';
import * as nav from './sections/nav.js';

const cfg = window.WEDDING;
const params = new URLSearchParams(location.search);

// 개발용: ?now=2027-05-29T10:00:00%2B09:00 으로 날짜를 바꿔 확인할 수 있습니다.
const nowParam = params.get('now');
const now = nowParam && !isNaN(new Date(nowParam)) ? new Date(nowParam) : new Date();

const ctx = {
  now,
  params,
  phase: getPhase(now, cfg, { previewUpload: params.get('preview') === 'upload' }),
  env: detectEnv(navigator.userAgent, navigator.maxTouchPoints || 0),
  api: createApi(cfg.appsScriptUrl),
  toast,
  copy: copyText,
  openModal
};
if (params.has('debug')) window.__ctx = ctx;

const SECTIONS = [
  ['cover', cover],
  ['greeting', greeting],
  ['story', story],
  ['gallery', gallery],
  ['accounts', accounts],
  ['location', location_],
  ['location', rsvp],
  ['daejeon', daejeon],
  ['matching', matching],
  ['guestbook', guestbook],
  ['upload', upload_],
  ['share', share]
];

async function boot() {
  // 개발·미리보기용: ?mockapi 를 붙이면 가짜 API로 방명록·참석·사진 올리기를 시험해 볼 수 있습니다.
  if (params.has('mockapi')) {
    const { createMockApi } = await import('./lib/mock-api.js');
    ctx.api = createMockApi({ failUploadCall: Number(params.get('failupload')) || 0 });
  }

  for (const [id, mod] of SECTIONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    try {
      mod.render(el, cfg, ctx);
    } catch (err) {
      console.error(`[${id}]`, err);
      el.hidden = true;
    }
  }

  // 결혼식 이후에는 "사진 올리기"를 커버 바로 아래로 올립니다.
  const upload = document.getElementById('upload');
  if (ctx.phase.afterWedding && ctx.phase.uploadOpen && upload && !upload.hidden && upload.childElementCount) {
    document.getElementById('nav').after(upload);
  }

  for (const el of document.querySelectorAll('main > section')) {
    if (!el.childElementCount) el.hidden = true;
  }

  try { nav.render(document.getElementById('nav'), cfg, ctx); } catch (err) { console.error('[nav]', err); }
  observeReveal(document);
}

boot();
