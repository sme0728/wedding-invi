/** 클립보드 복사. 최신 API → 구형 execCommand 폴백 (카톡 인앱 대응). 성공 여부 반환. */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* 폴백으로 진행 */ }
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

/** 복사 후 결과를 토스트로 알려줍니다. */
export async function copyWithToast(ctx, text, okMessage) {
  const ok = await ctx.copy(text);
  ctx.toast(ok ? okMessage : '복사가 안 되었어요. 길게 눌러 복사해 주세요');
  return ok;
}
