/**
 * 모바일 청첩장 — 구글 Apps Script 웹앱
 * 참석 여부(RSVP)·방명록은 구글 시트에, 하객 사진은 구글 드라이브 폴더에 저장합니다.
 *
 * 설정 방법은 docs/SETUP.md 4단계를 보세요. 요약:
 *  1) 프로젝트 설정 → 스크립트 속성에 SHEET_ID, FOLDER_ID 추가
 *  2) 편집기에서 setup 함수를 한 번 실행 (시트 탭·머리글 생성, 권한 승인)
 *  3) 배포 → 새 배포 → 웹 앱 / 실행: 나 / 액세스: 모든 사용자
 */

var RSVP_HEADERS = ['timestamp', 'name', 'side', 'attend', 'count', 'meal', 'bus', 'busCount', 'message'];
var GB_HEADERS = ['id', 'timestamp', 'name', 'message', 'pwHash', 'hidden'];
var GB_PAGE_SIZE = 5;
var MAX_UPLOAD_BASE64 = 30 * 1024 * 1024; // 약 22MB 원본

// ───────── 순수 함수 (테스트 대상) ─────────

function str_(v) { return v == null ? '' : String(v).trim(); }
function oneOf_(v, list) { return list.indexOf(v) >= 0; }
function intIn_(v, min, max) {
  var n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

function validateRsvp(p) {
  p = p || {};
  var name = str_(p.name);
  var message = str_(p.message);
  if (name.length < 1 || name.length > 20) return { ok: false, error: 'invalid' };
  if (!oneOf_(p.side, ['groom', 'bride'])) return { ok: false, error: 'invalid' };
  if (!oneOf_(p.attend, ['yes', 'no'])) return { ok: false, error: 'invalid' };
  if (message.length > 300) return { ok: false, error: 'invalid' };
  var v = { name: name, side: p.side, attend: p.attend, count: 0, meal: '', bus: '', busCount: 0, message: message };
  if (p.attend === 'yes') {
    v.count = intIn_(p.count, 1, 10);
    if (v.count === null) return { ok: false, error: 'invalid' };
    if (!oneOf_(p.meal, ['yes', 'no', 'undecided'])) return { ok: false, error: 'invalid' };
    if (!oneOf_(p.bus, ['yes', 'no'])) return { ok: false, error: 'invalid' };
    v.meal = p.meal;
    v.bus = p.bus;
    if (p.bus === 'yes') {
      v.busCount = intIn_(p.busCount, 1, 10);
      if (v.busCount === null) return { ok: false, error: 'invalid' };
    }
  }
  return { ok: true, value: v };
}

function validateGuestbook(p) {
  p = p || {};
  var name = str_(p.name);
  var message = str_(p.message);
  var pwHash = str_(p.pwHash).toLowerCase();
  if (name.length < 1 || name.length > 20) return { ok: false, error: 'invalid' };
  if (message.length < 1 || message.length > 300) return { ok: false, error: 'invalid' };
  if (!/^[0-9a-f]{64}$/.test(pwHash)) return { ok: false, error: 'invalid' };
  return { ok: true, value: { name: name, message: message, pwHash: pwHash } };
}

function sanitizeFilename(name) {
  var s = str_(name).replace(/[\/\\:*?"<>|]/g, '_').slice(0, 120);
  return s || 'photo.jpg';
}

/** 시트 수식으로 해석되지 않도록 (=, +, -, @ 로 시작하면 앞에 ' 추가) */
function safeCell(v) {
  var s = v == null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/** 같은 reqId가 6시간 안에 다시 오면 true (응답만 유실돼 재전송된 경우 중복 저장 방지) */
function isDuplicateRequest(reqId) {
  var id = str_(reqId);
  if (!id) return false;
  var cache = CacheService.getScriptCache();
  var key = 'req:' + id.slice(0, 64);
  if (cache.get(key)) return true;
  cache.put(key, '1', 21600);
  return false;
}

// ───────── 구글 서비스 연결 ─────────

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function prop_(key) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  if (!v) throw new Error('스크립트 속성 ' + key + ' 이(가) 없습니다');
  return v;
}

function sheet_(name, headers) {
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID'));
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: 'busy' };
  try { return fn(); } finally { lock.releaseLock(); }
}

/** 처음 한 번 편집기에서 실행: 시트 탭 만들기 + 권한 승인 */
function setup() {
  sheet_('RSVP', RSVP_HEADERS);
  sheet_('Guestbook', GB_HEADERS);
  DriveApp.getFolderById(prop_('FOLDER_ID')).getName();
}

// ───────── 웹앱 진입점 ─────────

function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    if (p.action === 'guestbook') return json_(listGuestbook_(Number(p.page) || 1));
    return json_({ ok: true, service: 'wedding' });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doPost(e) {
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (str_(p.website)) return json_({ ok: true }); // 봇이 채우는 숨은 칸
    if ((p.action === 'rsvp' || p.action === 'upload') && isDuplicateRequest(p.reqId)) return json_({ ok: true, duplicate: true });
    switch (p.action) {
      case 'rsvp': return json_(addRsvp_(p));
      case 'guestbook_add': return json_(addGuestbook_(p));
      case 'guestbook_delete': return json_(deleteGuestbook_(p));
      case 'upload': return json_(upload_(p));
      default: return json_({ ok: false, error: 'invalid' });
    }
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function addRsvp_(p) {
  var r = validateRsvp(p);
  if (!r.ok) return r;
  var v = r.value;
  return withLock_(function () {
    sheet_('RSVP', RSVP_HEADERS).appendRow([new Date(), safeCell(v.name), v.side, v.attend, v.count, v.meal, v.bus, v.busCount, safeCell(v.message)]);
    return { ok: true };
  });
}

function listGuestbook_(page) {
  var sh = sheet_('Guestbook', GB_HEADERS);
  var rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, GB_HEADERS.length).getValues() : [];
  var visible = rows.filter(function (r) { return r[0] && r[5] !== true && String(r[5]).toUpperCase() !== 'TRUE'; }).reverse();
  var start = (Math.max(1, page) - 1) * GB_PAGE_SIZE;
  var items = visible.slice(start, start + GB_PAGE_SIZE).map(function (r) {
    return { id: String(r[0]), createdAt: new Date(r[1]).toISOString(), name: String(r[2]), message: String(r[3]) };
  });
  return { ok: true, items: items, total: visible.length, page: page, pageSize: GB_PAGE_SIZE };
}

function addGuestbook_(p) {
  var r = validateGuestbook(p);
  if (!r.ok) return r;
  var v = r.value;
  var cache = CacheService.getScriptCache();
  var key = 'gb:' + v.name;
  if (cache.get(key)) return { ok: false, error: 'too_fast' };
  return withLock_(function () {
    var id = Utilities.getUuid();
    sheet_('Guestbook', GB_HEADERS).appendRow([id, new Date(), safeCell(v.name), safeCell(v.message), v.pwHash, false]);
    cache.put(key, '1', 60);
    return { ok: true, id: id };
  });
}

function deleteGuestbook_(p) {
  var id = str_(p.id);
  var pwHash = str_(p.pwHash).toLowerCase();
  if (!id || !/^[0-9a-f]{64}$/.test(pwHash)) return { ok: false, error: 'invalid' };
  return withLock_(function () {
    var sh = sheet_('Guestbook', GB_HEADERS);
    var last = sh.getLastRow();
    if (last < 2) return { ok: false, error: 'not_found' };
    var rows = sh.getRange(2, 1, last - 1, GB_HEADERS.length).getValues();
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]) !== id) continue;
      if (String(rows[i][4]) !== pwHash) return { ok: false, error: 'wrong_password' };
      sh.getRange(i + 2, 6).setValue(true); // 숨김 처리 (기록은 남김)
      return { ok: true };
    }
    return { ok: false, error: 'not_found' };
  });
}

function upload_(p) {
  var mime = str_(p.mimeType).toLowerCase();
  var data = str_(p.data);
  if (mime.indexOf('image/') !== 0 || !data || data.length > MAX_UPLOAD_BASE64) return { ok: false, error: 'invalid' };
  var blob = Utilities.newBlob(Utilities.base64Decode(data), mime, sanitizeFilename(p.filename));
  var file = DriveApp.getFolderById(prop_('FOLDER_ID')).createFile(blob);
  return { ok: true, id: file.getId() };
}
