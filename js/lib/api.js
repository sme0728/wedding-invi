// 구글 Apps Script 웹앱 클라이언트
export class ApiUnavailableError extends Error {
  constructor() { super('unavailable'); this.name = 'ApiUnavailableError'; }
}
export class ApiError extends Error {
  constructor(message, code) { super(message); this.name = 'ApiError'; this.code = code || message; }
}

async function readJson(res) {
  let body;
  try { body = await res.json(); } catch (e) { throw new ApiError('network', 'network'); }
  if (!body || body.ok !== true) throw new ApiError(body?.error || 'unknown', body?.error || 'unknown');
  return body;
}

export function createApi(baseUrl, fetchImpl = (...a) => fetch(...a)) {
  const available = typeof baseUrl === 'string' && baseUrl.trim() !== '';
  const send = async (url, init) => {
    if (!available) throw new ApiUnavailableError();
    let res;
    try { res = await fetchImpl(url, init); } catch (e) { throw new ApiError('network', 'network'); }
    return readJson(res);
  };
  return {
    available,
    get(action, params = {}) {
      const q = new URLSearchParams({ action, ...params }).toString();
      return send(`${baseUrl}?${q}`, { method: 'GET' });
    },
    post(action, payload = {}) {
      // text/plain 이어야 브라우저가 CORS 사전 요청(preflight)을 보내지 않습니다.
      return send(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, ...payload })
      });
    }
  };
}

/** 같은 요청을 다시 보내도 서버가 한 번만 처리하도록 붙이는 요청 ID */
export function newReqId() {
  if (globalThis.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
}

const defaultSleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 네트워크·일시 오류만 1s, 2s, 4s… 간격으로 재시도. 입력 오류(invalid 등)는 바로 실패. */
export async function withRetry(fn, { retries = 3, baseDelayMs = 1000, sleep = defaultSleep } = {}) {
  const RETRYABLE = new Set(['network', 'busy', 'unknown']);
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      const retryable = e instanceof ApiError && RETRYABLE.has(e.code);
      if (!retryable || attempt >= retries) throw e;
      await sleep(baseDelayMs * 2 ** attempt);
    }
  }
}
