import { h, put, secTitle } from '../ui/dom.js';
import { field } from '../ui/form.js';
import { resizeTarget, uploadFilename, isSupportedImage, uploadFailureKind } from '../lib/upload-plan.js';
import { imageSize, resizeToJpeg, fileToBase64 } from '../lib/image-resize.js';
import { withRetry, newReqId } from '../lib/api.js';

const STATUS = { wait: '대기', uploading: '올리는 중…', done: '완료 ✓', fail: '실패', skip: '건너뜀' };

const extOf = (file) => {
  const m = /\.([a-z0-9]+)$/i.exec(file.name || '');
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
  return (file.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
};

export function render(root, cfg, ctx) {
  if (!ctx.phase.uploadOpen) {
    put(root,
      secTitle('Your photos', '결혼식 사진 올리기'),
      h('p', { class: 'upload__closed', 'data-reveal': '' }, ctx.phase.uploadClosed
        ? '사진 올리기가 마감되었어요.\n보내주신 사진들 소중히 간직할게요. 고맙습니다!'
        : '결혼식 당일부터 사진을 올려주세요 📸\n하객분들의 시선으로 담은 저희 모습이 궁금해요!'));
    return;
  }

  const items = [];
  let busy = false;
  let seq = 0;
  const listEl = h('ul', { class: 'up-list' });
  const nameInput = h('input', { class: 'input', maxlength: '20', autocomplete: 'name', placeholder: '선택' });
  const fileInput = h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'up-file', onchange: onPick });
  const pickBtn = h('button', { type: 'button', class: 'btn btn--block', onclick: () => fileInput.click() }, '📷 사진 고르기');
  const goBtn = h('button', { type: 'button', class: 'btn btn--primary btn--block', onclick: start, disabled: true }, '올리기');
  const retryBtn = h('button', { type: 'button', class: 'btn btn--block', onclick: start, hidden: true }, '실패한 사진 다시 올리기');

  function onPick() {
    for (const file of fileInput.files) {
      const kind = isSupportedImage(file);
      items.push({
        file, status: kind === 'ok' ? 'wait' : 'skip',
        note: kind === 'heic' ? "HEIC 사진은 올릴 수 없어요. 사진 앱 설정에서 '호환성 우선'으로 바꿔 주세요"
          : kind === 'not-image' ? '사진 파일이 아니에요' : ''
      });
    }
    fileInput.value = '';
    draw();
  }

  function draw() {
    listEl.replaceChildren(...items.map((it) => h('li', { class: `up-item is-${it.status}` },
      h('span', { class: 'up-item__name' }, it.file.name || '사진'),
      h('span', { class: 'up-item__status' }, STATUS[it.status]),
      it.note ? h('span', { class: 'up-item__note' }, it.note) : null)));
    const pending = items.some((it) => it.status === 'wait');
    goBtn.disabled = busy || !pending || !ctx.api.available;
    retryBtn.hidden = busy || !items.some((it) => it.status === 'fail');
    pickBtn.disabled = busy;
  }

  /** 사진 읽기·줄이기. 이 기기에서 열 수 없는 사진(RAW, 손상, 메모리 부족)은 여기서 실패 */
  async function prepare(it, uploader) {
    const size = await imageSize(it.file);
    const target = resizeTarget(size.width, size.height, it.file.size);
    const blob = target ? await resizeToJpeg(it.file, target, 0.9) : it.file;
    const ext = target ? 'jpg' : extOf(it.file);
    it.filename = it.filename || uploadFilename(uploader, new Date(), ++seq, ext);
    it.reqId = it.reqId || newReqId(); // 다시 보내도 드라이브에는 한 번만 저장
    return { mimeType: target ? 'image/jpeg' : (it.file.type || 'image/jpeg'), data: await fileToBase64(blob) };
  }

  async function sendOne(it, uploader) {
    let prepared;
    try {
      prepared = await prepare(it, uploader);
    } catch (e) {
      throw Object.assign(new Error('unreadable'), { code: 'unreadable' });
    }
    // 예식 직후 몰릴 때를 대비해 간격을 넉넉히 (2s, 4s, 8s, 16s)
    await withRetry(() => ctx.api.post('upload', { uploader, filename: it.filename, reqId: it.reqId, ...prepared }),
      { retries: 4, baseDelayMs: 2000 });
  }

  const guard = (e) => { e.preventDefault(); e.returnValue = ''; };

  async function start() {
    if (busy) return;
    if (!ctx.api.available) return ctx.toast('사진 올리기는 곧 열려요');
    items.forEach((it) => { if (it.status === 'fail') { it.status = 'wait'; it.note = ''; } });
    busy = true;
    window.addEventListener('beforeunload', guard);
    draw();
    const uploader = nameInput.value.trim();
    let done = 0;
    for (const it of items) {
      if (it.status !== 'wait') continue;
      it.status = 'uploading';
      draw();
      try {
        await sendOne(it, uploader);
        it.status = 'done';
        done++;
      } catch (e) {
        const retry = uploadFailureKind(e) === 'retry';
        it.status = retry ? 'fail' : 'skip';
        it.note = retry ? '네트워크가 불안정해요' : '이 사진은 올릴 수 없어요';
      }
      draw();
    }
    busy = false;
    window.removeEventListener('beforeunload', guard);
    draw();
    const failed = items.filter((it) => it.status === 'fail').length;
    ctx.toast(failed ? `${failed}장을 올리지 못했어요. 다시 시도해 주세요`
      : done ? `${done}장 올려주셔서 고마워요! 💐` : '올릴 수 있는 사진이 없어요');
  }

  put(root,
    secTitle('Your photos', '결혼식 사진 올리기'),
    h('p', { class: 'upload__lead', 'data-reveal': '' }, '오늘 찍어주신 사진을 나눠 주세요.\n두 사람에게 가장 소중한 선물이 될 거예요.'),
    h('div', { class: 'card upload__box', 'data-reveal': '' },
      field('보내는 분', nameInput),
      fileInput,
      pickBtn,
      listEl,
      goBtn,
      retryBtn,
      h('p', { class: 'upload__note muted' }, ctx.api.available
        ? '여러 장을 한 번에 고를 수 있어요. 동영상은 올릴 수 없어요.'
        : '사진 올리기는 곧 열려요.')));
  draw();
}
