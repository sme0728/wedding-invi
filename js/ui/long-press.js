/**
 * 꾹 누르기: delay 동안 누르고 있으면 'is-armed' 표시 → 손을 뗄 때 onFire 실행.
 * (iOS는 손을 떼는 순간이어야 복사가 허용되므로, 타이머가 아니라 pointerup에서 실행)
 * 손가락이 움직이면(스크롤) 취소. 키보드 Enter/Space도 지원.
 */
const MOVE_TOLERANCE = 10;

export function onLongPress(el, onFire, { delay = 500 } = {}) {
  let timer = null;
  let armed = false;
  let startX = 0;
  let startY = 0;

  const reset = () => {
    clearTimeout(timer);
    timer = null;
    armed = false;
    el.classList.remove('is-pressing');
    el.classList.remove('is-armed');
  };

  el.addEventListener('pointerdown', (e) => {
    reset();
    startX = e.clientX;
    startY = e.clientY;
    el.classList.add('is-pressing');
    timer = setTimeout(() => {
      armed = true;
      el.classList.add('is-armed');
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(15);
    }, delay);
  });
  el.addEventListener('pointermove', (e) => {
    if (timer && Math.hypot(e.clientX - startX, e.clientY - startY) > MOVE_TOLERANCE) reset();
  });
  el.addEventListener('pointerup', () => {
    const fire = armed;
    reset();
    if (fire) onFire();
  });
  el.addEventListener('pointercancel', reset);
  el.addEventListener('pointerleave', reset);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.preventDefault) e.preventDefault();
      onFire();
    }
  });
}
