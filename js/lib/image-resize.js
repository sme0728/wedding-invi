// 브라우저 전용: 사진 크기 읽기·줄이기·base64 변환

async function decode(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) { /* <img> 로 폴백 */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

const dims = (src) => ({ width: src.naturalWidth || src.width, height: src.naturalHeight || src.height });

/** 사진의 가로·세로 픽셀 (회전 정보 반영) */
export async function imageSize(file) {
  const src = await decode(file);
  const d = dims(src);
  if (src.close) src.close();
  return d;
}

/** target 크기의 JPEG Blob으로 다시 저장 */
export async function resizeToJpeg(file, target, quality = 0.9) {
  const src = await decode(file);
  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(src, 0, 0, target.width, target.height);
  if (src.close) src.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  canvas.width = canvas.height = 0; // iOS 메모리 해제
  if (!blob) throw new Error('encode failed');
  return blob;
}

export function fileToBase64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
