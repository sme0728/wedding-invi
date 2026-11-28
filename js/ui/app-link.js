/**
 * 앱 스킴으로 이동을 시도하고, timeoutMs 안에 화면이 가려지지 않으면(=앱이 안 열림) fallbackUrl로 이동.
 */
export function openAppOrFallback(appUrl, fallbackUrl, timeoutMs = 1500) {
  let left = false;
  const onHide = () => { if (document.hidden) left = true; };
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', onHide);
  const timer = setTimeout(() => {
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', onHide);
    if (!left && !document.hidden) window.location.href = fallbackUrl;
  }, timeoutMs);
  window.addEventListener('blur', () => { left = true; }, { once: true });
  try {
    window.location.href = appUrl;
  } catch (e) {
    clearTimeout(timer);
    window.location.href = fallbackUrl;
  }
}
