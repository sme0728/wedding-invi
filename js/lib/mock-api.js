// 개발·미리보기 전용 가짜 API (?mockapi). 실제 저장은 하지 않습니다.
import { ApiError } from './api.js';

const SAMPLE = [
  ['이모', '완범아 성은아 결혼 진심으로 축하해! 예쁘게 잘 살아라 ❤️'],
  ['대학 동기', '<b>HTML</b>처럼 보이는 글도 글자 그대로 보여야 해요 <img src=x onerror=alert(1)>'],
  ['회사 선배', '두 사람 너무 잘 어울려요. 행복하세요!']
];

export function createMockApi({ delayMs = 600, seedGuestbook = SAMPLE.length, failUploadCall = 0 } = {}) {
  const wait = () => new Promise((r) => setTimeout(r, delayMs));
  let seq = 0;
  let uploadCalls = 0;
  const guestbook = SAMPLE.slice(0, seedGuestbook).map(([name, message], i) => ({
    id: `seed${i}`, name, message, pwHash: '0'.repeat(64), hidden: false, createdAt: new Date(Date.UTC(2027, 0, 10 + i)).toISOString()
  }));
  const uploads = [];
  const rsvps = [];

  async function get(action, params = {}) {
    await wait();
    if (action !== 'guestbook') return { ok: true };
    const visible = guestbook.filter((g) => !g.hidden).slice().reverse();
    const page = Number(params.page) || 1;
    const items = visible.slice((page - 1) * 5, page * 5).map(({ id, name, message, createdAt }) => ({ id, name, message, createdAt }));
    return { ok: true, items, total: visible.length, page, pageSize: 5 };
  }

  async function post(action, p = {}) {
    await wait();
    switch (action) {
      case 'rsvp': rsvps.push(p); return { ok: true };
      case 'guestbook_add': {
        const id = `m${++seq}`;
        guestbook.push({ id, name: p.name, message: p.message, pwHash: p.pwHash, hidden: false, createdAt: new Date().toISOString() });
        return { ok: true, id };
      }
      case 'guestbook_delete': {
        const g = guestbook.find((x) => x.id === p.id);
        if (!g) throw new ApiError('not_found', 'not_found');
        if (g.pwHash !== p.pwHash) throw new ApiError('wrong_password', 'wrong_password');
        g.hidden = true;
        return { ok: true };
      }
      case 'upload':
        uploadCalls++;
        if (uploadCalls === failUploadCall) throw new ApiError('network', 'network');
        uploads.push({ filename: p.filename, size: (p.data || '').length });
        return { ok: true, id: `f${uploads.length}` };
      default: throw new ApiError('invalid', 'invalid');
    }
  }

  return { available: true, get, post, uploads, rsvps, guestbook };
}
