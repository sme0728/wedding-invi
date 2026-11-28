import { test } from 'node:test';
import assert from 'node:assert/strict';
import { naverRoute, kakaoRoute, tmapRoute, googleCalendarUrl, kakaoOpenExternal, buildIcs } from '../js/lib/links.js';

const venue = { name: '메리비아포레', lat: 36.35, lng: 127.38 };
const cfg = {
  groom: { name: '송완범' }, bride: { name: '김성은' },
  date: { year: 2027, month: 5, day: 29, hour: 12, minute: 30 },
  venue: { ...venue, address: '대전' }, siteUrl: 'https://x.github.io/w/'
};

test('kakaoRoute', () => {
  assert.equal(kakaoRoute(venue), 'https://map.kakao.com/link/to/%EB%A9%94%EB%A6%AC%EB%B9%84%EC%95%84%ED%8F%AC%EB%A0%88,36.35,127.38');
  assert.equal(kakaoRoute({ name: '메리비아포레', lat: null, lng: null }), 'https://map.kakao.com/?q=%EB%A9%94%EB%A6%AC%EB%B9%84%EC%95%84%ED%8F%AC%EB%A0%88');
});

test('naverRoute', () => {
  const r = naverRoute(venue, 'https://x.github.io/w/');
  assert.ok(r.app.startsWith('nmap://route/car?'));
  assert.ok(r.app.includes('dlat=36.35&dlng=127.38'));
  assert.ok(r.app.includes('appname='));
  assert.ok(r.web.startsWith('https://map.naver.com/'));
});

test('tmapRoute', () => {
  const r = tmapRoute(venue);
  assert.ok(r.app.startsWith('tmap://route?'));
  assert.ok(r.app.includes('goalx=127.38&goaly=36.35'));
  assert.ok(r.ios.startsWith('https://apps.apple.com/'));
  assert.ok(r.android.startsWith('https://play.google.com/'));
});

test('googleCalendarUrl', () => {
  const u = googleCalendarUrl(cfg);
  assert.ok(u.startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE'));
  assert.ok(u.includes('dates=20270529T033000Z%2F20270529T053000Z'));
});

test('kakaoOpenExternal', () => {
  assert.equal(kakaoOpenExternal('https://a.b/c'), 'kakaotalk://web/openExternal?url=https%3A%2F%2Fa.b%2Fc');
});

test('buildIcs', () => {
  const ics = buildIcs(cfg);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.includes('DTSTART:20270529T033000Z\r\n'));
  assert.ok(ics.includes('DTEND:20270529T053000Z\r\n'));
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
});

test('externalIfKakao wraps only inside KakaoTalk', async () => {
  const { externalIfKakao } = await import('../js/lib/links.js');
  assert.equal(externalIfKakao('https://calendar.google.com/x', { kakao: true }), 'kakaotalk://web/openExternal?url=https%3A%2F%2Fcalendar.google.com%2Fx');
  assert.equal(externalIfKakao('https://calendar.google.com/x', { kakao: false }), 'https://calendar.google.com/x');
});
