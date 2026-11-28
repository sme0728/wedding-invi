// 날짜 계산 — 기기 시간대와 상관없이 항상 한국 시간(KST, UTC+9) 기준.
const KST_OFFSET = 9 * 3600e3;
const DAY = 86400e3;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** {year,month,day,hour,minute} (KST) → 실제 순간(Date) */
export function weddingInstant(d) {
  return new Date(Date.UTC(d.year, d.month - 1, d.day, d.hour || 0, d.minute || 0) - KST_OFFSET);
}

/** KST 달력 기준 일 번호 (1970-01-01 KST = 0) */
export function kstDayNumber(date) {
  return Math.floor((date.getTime() + KST_OFFSET) / DAY);
}

/** 오늘(KST)부터 그날까지 남은 일수. 당일 0, 지나면 음수. */
export function daysUntil(now, d) {
  return Math.floor(Date.UTC(d.year, d.month - 1, d.day) / DAY) - kstDayNumber(now);
}

export function ddayLabel(n) {
  if (n === 0) return 'D-DAY';
  return n > 0 ? `D-${n}` : `D+${-n}`;
}

/** 'YYYY-MM-DD' → 그날 23:59:59.999 KST */
export function endOfDayKST(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1) - KST_OFFSET - 1);
}

export function weekdayKo(d) {
  return WEEKDAYS[new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()];
}

/** '2027년 5월 29일 토요일 낮 12시 30분' */
export function formatKoreanDate(d) {
  const h = d.hour;
  const time = h === 12 ? '낮 12시' : h < 12 ? `오전 ${h}시` : `오후 ${h - 12}시`;
  const min = d.minute ? ` ${d.minute}분` : '';
  return `${d.year}년 ${d.month}월 ${d.day}일 ${weekdayKo(d)}요일 ${time}${min}`;
}

/** Date → 'YYYY.MM.DD' (KST) */
export function formatDotDate(date) {
  const k = new Date(date.getTime() + KST_OFFSET);
  const p = (n) => String(n).padStart(2, '0');
  return `${k.getUTCFullYear()}.${p(k.getUTCMonth() + 1)}.${p(k.getUTCDate())}`;
}
