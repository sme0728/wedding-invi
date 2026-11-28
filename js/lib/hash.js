/** SHA-256 해시를 16진수 문자열로 (방명록 비밀번호는 해시만 전송·저장) */
export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
