// 지도 앱·캘린더·카톡 외부 브라우저 링크
import { weddingInstant } from './date.js';

const enc = encodeURIComponent;
const hasCoords = (v) => typeof v.lat === 'number' && typeof v.lng === 'number';
const DURATION_MS = 2 * 3600e3;

export function kakaoRoute(venue) {
  return hasCoords(venue)
    ? `https://map.kakao.com/link/to/${enc(venue.name)},${venue.lat},${venue.lng}`
    : `https://map.kakao.com/?q=${enc(venue.name)}`;
}

export function naverRoute(venue, appName) {
  const app = hasCoords(venue)
    ? `nmap://route/car?dlat=${venue.lat}&dlng=${venue.lng}&dname=${enc(venue.name)}&appname=${enc(appName || 'wedding')}`
    : `nmap://search?query=${enc(venue.name)}&appname=${enc(appName || 'wedding')}`;
  return { app, web: `https://map.naver.com/p/search/${enc(venue.name)}` };
}

export function tmapRoute(venue) {
  return {
    app: hasCoords(venue)
      ? `tmap://route?goalname=${enc(venue.name)}&goalx=${venue.lng}&goaly=${venue.lat}`
      : `tmap://search?name=${enc(venue.name)}`,
    ios: 'https://apps.apple.com/kr/app/id431589174',
    android: 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku'
  };
}

const icsStamp = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function eventInfo(cfg) {
  const start = weddingInstant(cfg.date);
  const end = new Date(start.getTime() + DURATION_MS);
  const title = `${cfg.groom.name} ♥ ${cfg.bride.name} 결혼식`;
  const location = [cfg.venue.name, cfg.venue.hall, cfg.venue.address].filter(Boolean).join(' ');
  return { start, end, title, location, details: cfg.siteUrl || '' };
}

export function googleCalendarUrl(cfg) {
  const e = eventInfo(cfg);
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${enc(e.title)}&dates=${enc(`${icsStamp(e.start)}/${icsStamp(e.end)}`)}` +
    `&location=${enc(e.location)}&details=${enc(e.details)}`;
}

export function kakaoOpenExternal(url) {
  return `kakaotalk://web/openExternal?url=${enc(url)}`;
}

/** 카톡 인앱에서는 기본 브라우저로 열기 (구글 로그인·파일 열기가 막히는 경우) */
export function externalIfKakao(url, env) {
  return env && env.kakao ? kakaoOpenExternal(url) : url;
}

const icsText = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');

export function buildIcs(cfg) {
  const e = eventInfo(cfg);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//wedding-invitation//KO',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:wedding-${icsStamp(e.start)}@invitation`,
    `DTSTAMP:${icsStamp(e.start)}`,
    `DTSTART:${icsStamp(e.start)}`,
    `DTEND:${icsStamp(e.end)}`,
    `SUMMARY:${icsText(e.title)}`,
    `LOCATION:${icsText(e.location)}`,
    `DESCRIPTION:${icsText(e.details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(e.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    ''
  ].join('\r\n');
}
