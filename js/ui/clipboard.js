/**
 * 클립보드 복사. 성공 여부 반환.
 * iOS·카톡 인앱에서는 탭한 순간(동기) 안에 복사해야 하므로 execCommand를 먼저 시도하고,
 * 안 되면 최신 Clipboard API로 시도합니다.
 */
function legacyCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

export async function copyText(text) {
  if (legacyCopy(text)) return true;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* 아래에서 실패 처리 */ }
  return false;
}

/** 복사 후 결과를 토스트로 알려줍니다. */
export async function copyWithToast(ctx, text, okMessage) {
  const ok = await ctx.copy(text);
  ctx.toast(ok ? okMessage : '복사가 안 되었어요. 길게 눌러 복사해 주세요');
  return ok;
}
