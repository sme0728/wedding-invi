// 지금 어떤 기능이 열려 있는지 계산합니다 (모두 한국 시간 기준).
import { endOfDayKST } from './date.js';

const pad = (n) => String(n).padStart(2, '0');

export function getPhase(now, cfg, opts = {}) {
  const t = now.getTime();
  const { year, month, day } = cfg.date;
  const weddingEnd = endOfDayKST(`${year}-${pad(month)}-${pad(day)}`).getTime();
  const openAt = new Date(cfg.upload.openAt).getTime();
  const closeAt = cfg.upload.closeAt ? endOfDayKST(cfg.upload.closeAt).getTime() : Infinity;
  return {
    afterWedding: t > weddingEnd,
    rsvpOpen: t <= endOfDayKST(cfg.rsvp.deadline).getTime(),
    matchingOpen: t <= endOfDayKST(cfg.matching.deadline).getTime(),
    uploadOpen: Boolean(opts.previewUpload) || (t >= openAt && t <= closeAt),
    uploadClosed: !opts.previewUpload && t > closeAt
  };
}
