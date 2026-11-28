// 브라우저 환경 판별
export const isKakaoInApp = (ua) => /KAKAOTALK/i.test(ua);

/** iPadOS는 데스크톱 Mac처럼 보고하므로 터치 지원 여부로 구분 */
export const isIOS = (ua, maxTouchPoints = 0) =>
  /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 1);

export const isAndroid = (ua) => /Android/i.test(ua);

export function detectEnv(ua, maxTouchPoints = 0) {
  return { kakao: isKakaoInApp(ua), ios: isIOS(ua, maxTouchPoints), android: isAndroid(ua) };
}
