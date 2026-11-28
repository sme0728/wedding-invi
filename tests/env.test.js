import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isKakaoInApp, isIOS, isAndroid, detectEnv } from '../js/lib/env.js';

const KAKAO_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.6.5';
const KAKAO_AND = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0 Mobile Safari/537.36;KAKAOTALK 2410650';
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
const IPAD_DESKTOP = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15';

test('kakao detection', () => {
  assert.equal(isKakaoInApp(KAKAO_IOS), true);
  assert.equal(isKakaoInApp(KAKAO_AND), true);
  assert.equal(isKakaoInApp(SAFARI), false);
});

test('platform detection', () => {
  assert.equal(isIOS(SAFARI), true);
  assert.equal(isIOS(KAKAO_AND), false);
  assert.equal(isAndroid(KAKAO_AND), true);
  assert.equal(isIOS(IPAD_DESKTOP, 5), true); // iPadOS reports Mac + touch points
  assert.equal(isIOS(IPAD_DESKTOP, 0), false);
  assert.deepEqual({ ...detectEnv(KAKAO_IOS) }, { kakao: true, ios: true, android: false });
});
