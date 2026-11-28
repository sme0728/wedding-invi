// 하객 사진 업로드 규칙
export const MAX_EDGE = 4000;
export const MAX_BYTES = 15 * 1024 * 1024;

/** 줄여야 하면 목표 크기, 아니면 null. 크기는 괜찮은데 용량만 크면 같은 크기로 재압축. */
export function resizeTarget(width, height, bytes) {
  const edge = Math.max(width, height);
  if (edge <= MAX_EDGE && bytes <= MAX_BYTES) return null;
  if (edge <= MAX_EDGE) return { width, height };
  const s = MAX_EDGE / edge;
  return { width: Math.round(width * s), height: Math.round(height * s) };
}

const pad = (n) => String(n).padStart(2, '0');

/** '홍길동_20270529_123045_01.jpg' (시각은 KST) */
export function uploadFilename(uploader, takenAt, index, ext) {
  const name = (uploader || '').trim().replace(/[\/\\:*?"<>|]/g, '_') || '하객';
  const k = new Date(takenAt.getTime() + 9 * 3600e3);
  const ymd = `${k.getUTCFullYear()}${pad(k.getUTCMonth() + 1)}${pad(k.getUTCDate())}`;
  const hms = `${pad(k.getUTCHours())}${pad(k.getUTCMinutes())}${pad(k.getUTCSeconds())}`;
  return `${name}_${ymd}_${hms}_${pad(index)}.${ext}`;
}

export function isSupportedImage(file) {
  const type = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  if (/heic|heif/.test(type) || /\.(heic|heif)$/.test(name)) return 'heic';
  if (type.startsWith('image/')) return 'ok';
  if (!type && /\.(jpe?g|png|gif|webp)$/.test(name)) return 'ok';
  return 'not-image';
}

/** 업로드 실패를 다시 시도할지(retry: 일시적 네트워크·서버 혼잡) 건너뛸지(skip: 읽을 수 없는 사진 등) */
export function uploadFailureKind(err) {
  return err && (err.code === 'network' || err.code === 'busy') ? 'retry' : 'skip';
}
