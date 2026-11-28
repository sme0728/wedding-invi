# 모바일 청첩장 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 송완범 ♥ 김성은 모바일 청첩장을 GitHub Pages용 정적 사이트로 만든다. 테마 4종, 구글 Apps Script로 참석 여부·방명록·하객 사진 업로드를 지원한다.

**Architecture:** 빌드 없는 정적 사이트다. `config.js`(일반 스크립트)가 `window.WEDDING`에 모든 내용을 담는다. `js/main.js`(ES module)는 `index.html`의 빈 섹션 컨테이너에 그 내용을 그려 넣는다. DOM과 무관한 로직은 `js/lib/*.js` 순수 모듈로 분리해 Node 내장 테스트 러너로 TDD한다. DOM 섹션은 브라우저 미리보기로 검증한다. 하객 입력은 `apps-script/Code.gs` 웹앱 하나가 구글 시트/드라이브에 저장한다.

**Tech Stack:** HTML/CSS/vanilla JS (ES2019 수준, ES modules), Node 24 (`node --test`, 개발용만), `sharp`(이미지 최적화 스크립트, devDependency), PhotoSwipe 5.4.4(jsDelivr ESM, 갤러리 뷰어), Kakao JS SDK(선택), Google Apps Script.

**Spec:** `docs/superpowers/specs/2026-11-28-wedding-invitation-design.md` — 각 task 구현자는 해당 spec 절을 함께 읽는다.

## Global Constraints

- 배포물에는 빌드 단계가 없다. 저장소 루트를 그대로 GitHub Pages가 서빙한다. `node_modules/`, `originals/`는 `.gitignore`.
- 내용(텍스트·계좌·장소·일정·데이터)은 전부 `config.js`에 둔다. 유일한 예외는 `index.html` `<head>`의 OG 태그(spec §15)다.
- 결혼식: 2027-05-29 12:30 KST. 모든 날짜 계산은 기기 시간대와 무관하게 KST(UTC+9) 기준이다. 날짜 문자열은 `new Date('YYYY-MM-DD HH:mm')`로 파싱하지 않는다.
- 마감 규칙: `'YYYY-MM-DD'` 형식의 마감일은 그날 23:59:59 KST까지 열린다. RSVP 2027-05-15, 인연 찾기 2027-05-08. 업로드는 `2027-05-29T00:00:00+09:00`부터 열리고, `upload.closeAt`이 비어 있으면 닫지 않는다.
- 하객 기능은 로그인을 요구하지 않는다. 구글 폼은 인연 찾기에만 쓴다.
- 대상 브라우저는 카카오톡 인앱(iOS·Android), iOS Safari 15+, Android Chrome, 삼성 인터넷, 네이버 인앱이다. `:has`, 컨테이너 쿼리, `100dvh` 단독 사용 금지. 높이는 `100vh` 다음 줄에 `100svh`로 쓴다.
- 사용자 입력 텍스트는 항상 `textContent`로 출력한다. `innerHTML`에는 config의 신뢰된 값만 쓴다.
- 이미지는 JPEG만 쓴다(WebP 금지). EXIF는 제거하고 회전은 픽셀에 반영한다. 파일명은 소문자다.
- `<meta name="robots" content="noindex, nofollow">`.
- UI 문구는 한국어 존댓말이며 다정한 톤("~해 주세요", "~이에요")으로 쓴다.
- 테마 ID는 `forest | chalk | minimal | pastel`이다. 기본값은 `forest`.

## Review Focus

1. **기기 시간대가 KST가 아님** (해외 하객, 혹은 UTC로 설정된 기기): D-day, 마감, 업로드 오픈이 KST 기준으로 판정돼야 한다. → Task 3 테스트가 UTC 날짜로 고정.
2. **클립보드 API가 없거나 거부됨** (카톡 인앱 일부): 계좌·주소 복사는 `execCommand` 폴백으로 성공하고 "복사되었어요" 토스트가 떠야 한다. 둘 다 실패하면 "길게 눌러 복사해 주세요"를 안내한다. → Task 5 브라우저 검증에서 `navigator.clipboard`를 지운 상태로 확인.
3. **`appsScriptUrl`이 비어 있거나 네트워크가 실패함**: 페이지가 깨지지 않고 버튼은 "준비 중"이 된다. 실패 시 입력값은 보존되고 오류 토스트를 띄운다. 느린 네트워크에서 두 번 눌러도 한 번만 제출된다. → Task 9 `api.js` 테스트, Task 10·11 검증.
4. **방명록에 `<script>`/HTML이 들어옴**: 글자 그대로 보여야 한다. 서버 쪽에서는 길이 제한 초과를 거부해야 한다. → Task 9 `validateGuestbook` 테스트, Task 11 검증.
5. **20MB·6000px 사진, HEIC, 이미지가 아닌 파일, 여러 장 중 한 장 실패**: 큰 사진은 리사이즈해서 올린다. HEIC·비이미지 파일은 친절한 오류로 그 파일만 건너뛴다. 실패한 파일만 재시도하고 나머지는 계속 올라간다. → Task 3 `resizeTarget`, Task 12 테스트·검증.

---

## File Structure

```
index.html                  섹션 컨테이너, OG/robots 메타, 스크립트 로드
config.js                   window.WEDDING (모든 내용)
css/base.css                레이아웃·공통 컴포넌트 (CSS 변수 사용)
css/themes/{forest,chalk,minimal,pastel}.css   변수·글꼴·장식
js/theme-boot.js            (classic) <head>에서 테마 CSS 즉시 적용 + 전환 버튼
js/main.js                  진입점: ctx 생성, 섹션 render 호출 순서
js/lib/date.js              KST 날짜·D-day·마감
js/lib/phase.js             현재 단계(열림/닫힘) 계산
js/lib/env.js               UA 판별
js/lib/links.js             지도·캘린더·카톡 외부열기 URL, ICS 생성
js/lib/upload-plan.js       리사이즈 판단·업로드 파일명
js/lib/api.js               Apps Script 클라이언트 + 재시도
js/lib/hash.js              SHA-256 hex
js/ui/{toast,clipboard,modal,reveal}.js        공통 UI
js/sections/{cover,greeting,story,gallery,accounts,location,daejeon,matching,rsvp,guestbook,upload,share,nav}.js
apps-script/Code.gs         웹앱 (doGet/doPost + 순수 검증 함수)
tools/optimize-images.mjs   원본 → images/ 변환
tools/images.config.json    OG 크롭 초점 등
images/                     최적화 결과 (cover.jpg, og.jpg, story-*.jpg, gallery/…, map.jpg)
assets/wedding.ics          생성된 캘린더 파일
tests/*.test.js             node --test
docs/SETUP.md, docs/TEST-CHECKLIST.md
.claude/launch.json         미리보기 서버
```

공통 섹션 인터페이스는 다음과 같다(Task 4에서 정의하고 이후 모든 섹션이 따른다).
`export function render(root: HTMLElement, cfg: object, ctx: Ctx): void`
`Ctx = { now: Date, phase: Phase, env: Env, api: Api, toast: (msg: string) => void, copy: (text: string) => Promise<boolean>, openModal: (el: HTMLElement) => { close(): void } }`

---

### Task 1: 프로젝트 골격, 설정 파일, 테스트 환경

**Files:**
- Create: `.gitignore`, `package.json`, `config.js`, `.claude/launch.json`, `tests/config.test.js`, `tests/helpers/load-classic.js`
- Move: `home_picture.jpg`, `before_picture.jpg`, `after_picture.JPG` → `originals/`

**Interfaces:**
- Produces: `window.WEDDING` with exactly the shape in spec §7, plus `upload.closeAt: ''`, `venue.mapImage: ''`, `daejeon.{sungsimdang,food,tour}: Array<{name, desc, distance, hours, closed, lat, lng}>`, `accounts.{groom,bride}: Array<{role,name,bank,number,kakaopay}>`, `transport.{train,bus,booking,seoulBus,shuttle}: string`. 빈 값은 `''` 또는 `null`.
- Produces: `loadClassic(path: string, globals?: object) -> object` (vm 컨텍스트에서 classic 스크립트를 실행하고 그 컨텍스트를 반환. 이후 Task 2·9의 테스트가 사용).

- [ ] **Step 1:** `git init`, `.gitignore` 작성 (`node_modules/`, `originals/`, `.DS_Store`, `Thumbs.db`). 사진 3장을 `originals/`로 이동.
- [ ] **Step 2:** `package.json`: `"type": "module"`, `"private": true`, scripts `test: "node --test tests/"`, `images: "node tools/optimize-images.mjs"`, devDependencies `sharp`. `npm install`.
- [ ] **Step 3: Write the failing test** `tests/config.test.js`:
  - `config defines couple and date`: `WEDDING.groom.name === '송완범'`, `WEDDING.bride.name === '김성은'`, `WEDDING.date` deep-equals `{year:2027,month:5,day:29,hour:12,minute:30}`.
  - `config theme is valid`: `['forest','chalk','minimal','pastel'].includes(WEDDING.theme)`.
  - `config deadlines`: `rsvp.deadline === '2027-05-15'`, `matching.deadline === '2027-05-08'`, `upload.openAt === '2027-05-29T00:00:00+09:00'`, `upload.closeAt === ''`.
  - `accounts have required keys`: 모든 계좌 항목이 `role,name,bank,number` 키를 가진다.
- [ ] **Step 4:** `npm test` → FAIL (config.js 없음).
- [ ] **Step 5:** `config.js` 작성. 알려진 값은 채우고 나머지는 빈 값으로 둔다. `greeting`·`story` 초안 문구를 작성한다(spec §5.2·5.3, "3000일" 포함). `transport.train/bus` 문구는 spec §5.6 그대로 쓴다. 각 필드 위에 한국어 주석으로 무엇을 넣는지 적는다.
- [ ] **Step 6:** `npm test` → PASS.
- [ ] **Step 7:** `.claude/launch.json`: name `site`, `python -m http.server 8080`, port 8080.
- [ ] **Step 8: Commit** `chore: scaffold project, config and test setup`

### Task 2: 이미지 최적화 스크립트

**Files:**
- Create: `tools/optimize-images.mjs`, `tools/images.config.json`, `tests/optimize-images.test.js`
- Output: `images/cover.jpg`, `images/og.jpg`, `images/story-before.jpg`, `images/story-after.jpg`, `images/gallery/NN.jpg`, `images/gallery/thumb/NN.jpg`, `images/gallery/manifest.json`

**Interfaces:**
- Produces: `export async function optimizeAll({ srcDir, outDir, options }) -> { written: string[] }` and CLI (`npm run images`).
- Produces: `images/gallery/manifest.json` = `Array<{ full: string, thumb: string, w: number, h: number }>`. 경로는 사이트 루트 기준 상대경로, 파일명 순 정렬. Task 6이 읽는다.
- 입력 규칙: `originals/home_picture.jpg` → cover(장변 1600, q82) + og(1200×630, `options.og.focusY` 기본 0.62 세로 초점 cover 크롭, 300KB 이하가 될 때까지 q를 82에서 5씩 낮춤). `before_picture.jpg`/`after_picture.*`(대소문자 무시) → story(장변 1400). `originals/gallery/*.{jpg,jpeg,png}` → 01부터 2자리 번호, full 장변 1600, thumb 400×400 `attention` 크롭. 모든 출력은 `.rotate()` 후 메타데이터 제거.

- [ ] **Step 1: Write the failing test** (sharp로 임시 폴더에 fixture를 생성한다):
  - `rotates by EXIF`: 600×300 이미지에 `withMetadata({orientation: 6})`를 붙여 `after_picture.JPG`로 저장 → 출력 `story-after.jpg`는 width 300, height 600, `metadata().orientation`은 undefined 또는 1, `exif`는 undefined.
  - `og is 1200x630`: 출력 `og.jpg`는 1200×630이고 파일 크기 ≤ 300*1024.
  - `gallery manifest`: gallery에 `b.jpg`, `a.png` → manifest 길이 2, `[0].full === 'images/gallery/01.jpg'`(a), thumb는 400×400, w/h는 full의 실제 크기.
  - `long edge cap`: 5000×3000 cover → 1600×960.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** `optimizeAll` 구현. CLI는 `originals/` → `./`(images/ 하위)로 실행하고, 끝에 생성 파일 목록과 갤러리 장수를 출력한다.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** 미리보기용으로 원본 3장을 `originals/gallery/`에 복사한다(나중에 실제 30장으로 교체). `npm run images` 실행 → `images/` 생성 확인. 생성된 `story-after.jpg`를 열어 세로인지, `og.jpg`에 두 사람이 들어오는지 눈으로 확인한다. 안 들어오면 `focusY`를 조정한다.
- [ ] **Step 6: Commit** `feat: image optimization pipeline` (images/ 포함)

### Task 3: 순수 로직 — 날짜, 단계, 환경, 링크, 업로드 계획

**Files:**
- Create: `js/lib/date.js`, `js/lib/phase.js`, `js/lib/env.js`, `js/lib/links.js`, `js/lib/upload-plan.js`, `tests/date.test.js`, `tests/phase.test.js`, `tests/env.test.js`, `tests/links.test.js`, `tests/upload-plan.test.js`

**Interfaces (Produces):**
- `date.js`: `weddingInstant(d: {year,month,day,hour,minute}) -> Date` (KST→UTC 순간); `kstDayNumber(date: Date) -> number` (KST 달력 기준 일 번호); `daysUntil(now: Date, d) -> number` (오늘=0, 지나면 음수); `ddayLabel(n: number) -> string` (`'D-182'`, `'D-DAY'`, `'D+3'`); `endOfDayKST(ymd: string) -> Date`; `formatKoreanDate(d) -> string` (`'2027년 5월 29일 토요일 낮 12시 30분'`).
- `phase.js`: `getPhase(now: Date, cfg, opts?: {previewUpload?: boolean}) -> { afterWedding: boolean, rsvpOpen: boolean, matchingOpen: boolean, uploadOpen: boolean }`. `afterWedding`은 결혼식 당일 다음날 00:00 KST부터 true.
- `env.js`: `isKakaoInApp(ua) / isIOS(ua) / isAndroid(ua) -> boolean`; `detectEnv(ua) -> Env = {kakao, ios, android}`.
- `links.js`: `naverRoute(venue, appName) -> {app, web}`; `kakaoRoute(venue) -> string`; `tmapRoute(venue) -> {app, ios, android}`; `googleCalendarUrl(cfg) -> string`; `kakaoOpenExternal(url) -> string`; `buildIcs(cfg) -> string`. `venue = {name, lat, lng}`.
- `upload-plan.js`: `MAX_EDGE = 4000`, `MAX_BYTES = 15*1024*1024`; `resizeTarget(w, h, bytes) -> null | {width, height}`; `uploadFilename(uploader: string, takenAt: Date, index: number, ext: string) -> string`; `isSupportedImage(file: {type, name}) -> 'ok' | 'heic' | 'not-image'`.

- [ ] **Step 1: Write failing tests** (핵심 assertion만 적는다):
  - date: `daysUntil(new Date('2026-11-28T00:00:00Z'), W) === 182`; `daysUntil(new Date('2027-05-28T15:30:00Z'), W) === 0` (KST 5/29 00:30); `daysUntil(new Date('2027-05-28T14:59:00Z'), W) === 1`; `ddayLabel(0) === 'D-DAY'`; `ddayLabel(-3) === 'D+3'`; `weddingInstant(W).toISOString() === '2027-05-29T03:30:00.000Z'`; `endOfDayKST('2027-05-15').toISOString() === '2027-05-15T14:59:59.999Z'`; `formatKoreanDate(W) === '2027년 5월 29일 토요일 낮 12시 30분'`.
  - phase: `2027-05-15T14:59:00Z` → `rsvpOpen` true, `2027-05-15T15:00:00Z` → false; matching은 5/8 같은 경계로 확인; `2027-05-28T14:59:59Z` → `uploadOpen` false, `2027-05-28T15:00:00Z` → true; `previewUpload:true`면 언제든 true; `closeAt:'2027-06-30'`이면 `2027-06-30T15:00:00Z`에 false; `afterWedding`은 `2027-05-29T14:59:59Z` false, `2027-05-29T15:00:00Z` true.
  - env: 카톡 UA(`KAKAOTALK` 포함) true, iPhone Safari UA false; iOS/Android 판별.
  - links: `kakaoRoute({name:'메리비아포레',lat:36.35,lng:127.38}) === 'https://map.kakao.com/link/to/%EB%A9%94%EB%A6%AC%EB%B9%84%EC%95%84%ED%8F%AC%EB%A0%88,36.35,127.38'`; `naverRoute(...).app`은 `nmap://route/car?`로 시작하고 `dlat=36.35&dlng=127.38`, `appname=` 포함; `tmapRoute(...).app`에 `goalx=127.38&goaly=36.35`; `googleCalendarUrl`에 `dates=20270529T033000Z%2F20270529T053000Z` 포함; `kakaoOpenExternal('https://a.b/c') === 'kakaotalk://web/openExternal?url=https%3A%2F%2Fa.b%2Fc'`; `buildIcs`는 `DTSTART:20270529T033000Z`, `DTEND:20270529T053000Z`, `\r\n` 줄바꿈, `BEGIN:VCALENDAR`/`END:VCALENDAR` 포함. lat가 null이면 `kakaoRoute`는 `https://map.kakao.com/?q=<이름>` 검색 URL을 반환한다.
  - upload-plan: `resizeTarget(3000,2000,5e6) === null`; `resizeTarget(6000,4000,8e6)` → `{width:4000,height:2667}`; `resizeTarget(4000,3000,20e6)` → `{width:4000,height:3000}`(재인코딩만); `uploadFilename('홍길동', new Date('2027-05-29T03:30:45Z'), 1, 'jpg') === '홍길동_20270529_123045_01.jpg'`; 이름이 비면 `'하객_…'`; 파일명 금지문자(`/\:*?"<>|`)는 `_`로 바꾼다; `isSupportedImage({type:'image/heic',name:'a.HEIC'}) === 'heic'`, `{type:'application/pdf'}` → `'not-image'`, `{type:'',name:'x.jpg'}` → `'ok'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** 다섯 모듈 구현. KST 계산은 `getTime() + 9*3600e3` 후 UTC getter로 한다(`Intl` 시간대에 의존하지 않음). Google 캘린더 기간은 2시간이다.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `assets/wedding.ics`를 `buildIcs(WEDDING)`로 생성하는 한 줄 스크립트를 `package.json` scripts `ics`에 추가하고 실행한다. **Commit** `feat: date, phase, env, link and upload helpers`

### Task 4: 페이지 뼈대, 공통 UI, 커버·인사말·D-day·스토리

**Files:**
- Create: `index.html`, `css/base.css`, `css/themes/forest.css`(Task 13 전까지는 변수만 둔 최소본), `js/theme-boot.js`, `js/main.js`, `js/ui/toast.js`, `js/ui/clipboard.js`, `js/ui/modal.js`, `js/ui/reveal.js`, `js/sections/cover.js`, `js/sections/greeting.js`, `js/sections/story.js`, `js/sections/nav.js`, `tests/theme-boot.test.js`

**Interfaces:**
- Consumes: Task 3 전부.
- Produces: 섹션 계약(File Structure 참조). `index.html`에는 `<section id="cover|greeting|story|gallery|accounts|location|daejeon|matching|guestbook|upload">` 와 `<footer id="share">`를 둔다. `main.js`는 각 섹션 모듈을 try/catch로 감싸 하나가 실패해도 나머지는 그린다. 그리고 `ctx.phase.afterWedding`이면 `#upload`를 `#cover` 바로 뒤로 옮긴다.
- Produces: `toast(msg)`, `copyText(text) -> Promise<boolean>`(clipboard → execCommand 폴백 → false), `openModal(el) -> {close}`(배경 스크롤 잠금, ESC·배경 탭으로 닫기), `observeReveal(root)`(`prefers-reduced-motion`이면 효과 없음).
- Produces (theme-boot, classic): `window.resolveTheme(search: string, configTheme: string) -> string`. `<head>`에서 `config.js` 다음에 동기 로드하고, `<link id="theme-css">`의 href를 `css/themes/<id>.css`로 설정한다. `showThemeSwitcher`면 DOMContentLoaded 후 우하단에 4개 테마 버튼을 만들고, 누르면 `?theme=` 쿼리를 바꿔 새로고침한다.
- CSS 변수 계약(모든 테마 파일이 정의): `--bg, --bg-alt, --text, --text-muted, --accent, --accent-contrast, --line, --font-title, --font-body, --font-accent, --radius, --shadow`.

- [ ] **Step 1: Write the failing test** `tests/theme-boot.test.js` (`loadClassic` 사용, `document`/`window` 최소 stub): `resolveTheme('?theme=chalk','forest') === 'chalk'`; `resolveTheme('?theme=evil','minimal') === 'minimal'`; `resolveTheme('','nope') === 'forest'`.
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** `theme-boot.js` 구현 → PASS.
- [ ] **Step 4:** `index.html` 작성.
  - `<head>`: `lang="ko"`, viewport `width=device-width, initial-scale=1, viewport-fit=cover`(확대는 막지 않음), robots noindex, OG 메타(spec §10 문구, `og:image`/`og:url`은 `https://USERNAME.github.io/REPO/…` 자리표시자와 `<!-- SETUP.md 3단계 참고 -->` 주석), `<title>송완범 ♥ 김성은 결혼합니다</title>`, favicon.
  - 그다음 `config.js`, `theme-boot.js`, base.css, theme link, 그리고 `<script type="module" src="js/main.js">`.
- [ ] **Step 5:** 공통 UI 4개와 섹션 4개를 구현한다.
  - cover: 커버 사진, 이름, `2027. 05. 29. SAT 12:30 PM`, 장소.
  - greeting: 인사말, 혼주 줄(값 있을 때만), 5월 달력(29일 강조), `ddayLabel`, 그리고 "완범 ♥ 성은의 결혼식이 N일 남았어요". `afterWedding`이면 대신 감사 문구.
  - story: "기다리고 있었어" 제목, before 사진+글, after 사진+글을 세로로 배치한다.
  - nav: 섹션 바로가기 칩 가로 스크롤 바(스크롤 시 상단 고정).
  - base.css는 모바일 우선, 최대 폭 480px 가운데 정렬, `-webkit-text-size-adjust:100%`.
- [ ] **Step 6: Verify:** `preview_start site` → 375×812에서 커버·인사말·스토리가 보이고 D-day가 표시된다. 콘솔 에러는 0. `?theme=chalk`로 열면 link href가 `css/themes/chalk.css`로 바뀐다(파일이 없어도 404 외 에러 없음).
- [ ] **Step 7: Commit** `feat: page skeleton, common UI, cover/greeting/story`

### Task 5: 마음 전하실 곳(계좌)

**Files:** Create `js/sections/accounts.js`

**Interfaces:** Consumes `ctx.copy`, `ctx.toast`. 계좌 번호가 빈 항목은 "준비 중"으로 표시하고 복사 버튼을 숨긴다.

- [ ] **Step 1:** 신랑측/신부측 아코디언(`<details>`/`<summary>`, 기본 접힘)을 구현한다. 각 행에는 관계, 이름, `은행 번호`, [복사]가 있다. 복사 문자열은 `"{bank} {number} {name}"`이다. `kakaopay` 값이 있으면 [카카오페이] 링크를 보여준다.
- [ ] **Step 2: Verify:** config에 테스트 계좌를 임시로 넣고 미리보기를 연다. 복사 시 토스트 "계좌번호가 복사되었어요"가 뜨는지 확인한다. 이어 `javascript_tool`로 `delete navigator.clipboard` 또는 `writeText`를 reject하게 바꾼 뒤 다시 복사해서 폴백 성공을 확인한다(Review Focus 2). `document.execCommand`도 false를 반환하게 바꾸면 "길게 눌러 복사해 주세요" 토스트가 뜨는지 확인한다. 확인 후 테스트 계좌를 되돌린다.
- [ ] **Step 3: Commit** `feat: accounts section with copy fallback`

### Task 6: 갤러리

**Files:** Create `js/sections/gallery.js`

**Interfaces:** Consumes `images/gallery/manifest.json`(Task 2). PhotoSwipe는 `https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js` 동적 import와 해당 CSS를 쓴다.

- [ ] **Step 1:** manifest를 fetch해서 3열 정사각 썸네일 격자(`loading="lazy"`, 처음 9장)와 [더보기]를 만든다. 탭하면 PhotoSwipe로 해당 인덱스부터 연다(`dataSource`에 w/h 사용). manifest가 없거나 비었으면 섹션을 숨긴다. PhotoSwipe import가 실패하면 원본 이미지를 새 탭으로 여는 링크로 폴백한다.
- [ ] **Step 2: Verify:** 미리보기 375px에서 썸네일 3장이 보이는지, 탭하면 뷰어가 열리는지, 좌우 넘김과 닫기가 되는지 확인한다. 네트워크 탭에서 full 이미지는 탭했을 때만 로드되는지도 본다.
- [ ] **Step 3: Commit** `feat: gallery with photoswipe viewer`

### Task 7: 오시는 길 + 캘린더

**Files:** Create `js/sections/location.js`, `js/ui/app-link.js`

**Interfaces:**
- Consumes: `links.js`, `ctx.env`, `ctx.copy`.
- Produces: `openAppOrFallback(appUrl: string, fallbackUrl: string, timeoutMs = 1500): void`. 앱 스킴으로 이동한 뒤 `timeoutMs` 안에 `visibilitychange(hidden)`가 없으면 fallback으로 이동한다.

- [ ] **Step 1:** 장소 블록을 만든다. 이름+홀, 주소[복사], 전화(`tel:` 링크), 주차 안내, `venue.mapImage`가 있으면 지도 이미지를 넣는다. 지도 버튼은 세 개다.
  - 네이버: `openAppOrFallback(app, web)`
  - 카카오: 일반 링크
  - 티맵: iOS/Android 스토어 폴백
  - 좌표가 null이면 세 버튼 모두 장소명 검색 웹 URL로 연다.
- [ ] **Step 2:** 교통 블록을 만든다: 🚄 기차, 🚌 시외버스, ⏰ 예매 안내, 🚌 서울 대절버스, 🚐 대전역 셔틀. 값이 빈 항목은 "자세한 안내는 곧 올려드릴게요"로 표시한다.
- [ ] **Step 3:** [구글 캘린더에 추가], [다른 캘린더에 추가(.ics)] 버튼을 만든다. 카톡 인앱에서는 .ics 링크를 `kakaoOpenExternal(절대URL)`로 바꾼다. [참석 여부 전하기] 버튼은 Task 10이 연결할 수 있도록 `id="rsvp-open"`으로만 둔다.
- [ ] **Step 4: Research & content:**
  - 코레일·SRT 공식 예매 오픈 규정과 대전청사(둔산) 시외버스 예매 오픈 시점을 웹에서 확인한다. 그 결과로 `config.transport.booking` 문구를 확정하고, 출처 URL은 config 주석에 남긴다.
  - 규정이 "1개월 전 07:00"이 아니면 spec 문구가 아니라 확인한 규정을 따른다.
- [ ] **Step 5: Verify:** 데스크톱 미리보기에서 카카오·구글 캘린더 링크가 올바른 URL로 열리는지 확인한다(새 탭 URL 확인). 375px 레이아웃이 깨지지 않는지도 본다.
- [ ] **Step 6: Commit** `feat: location, transport and calendar`

### Task 8: 대전 즐기기 + 인연 찾기

**Files:** Create `js/sections/daejeon.js`, `js/sections/matching.js`; Modify `config.js` (daejeon 초안 데이터)

**Interfaces:** Consumes `links.kakaoRoute`, `ctx.phase.matchingOpen`.

- [ ] **Step 1: Research & content:** 성심당 지점(본점·대전역점·DCC점 및 현재 운영 지점)과 관광지(한밭수목원, 엑스포과학공원/한빛탑 + 식장 근처 2~3곳)를 조사한다. 각 항목에 이름, 한 줄 소개, 영업시간, 휴무, 좌표를 적는다. 거리 계산에 식장 좌표가 필요한데 아직 없으면 `distance`는 비워 둔다. 맛집은 `{name:'(예시) 두 분의 단골집', …}` 1개만 둔다. 조사한 정보는 config 주석에 "2026-11 기준, 방문 전 확인" 표시를 남긴다.
- [ ] **Step 2:** daejeon 섹션을 만든다. 탭 3개(성심당/맛집/관광)이고, 탭마다 가로 스냅 스크롤 카드(`scroll-snap-type: x mandatory`)를 둔다. 카드의 [지도]는 `kakaoRoute`로 연다. 배열이 빈 탭은 숨긴다. 식장 좌표가 있으면 성심당은 식장과의 직선거리 순으로 정렬한다(거리 계산은 이 파일 안 하버사인 함수).
- [ ] **Step 3:** matching 섹션을 만든다. 제목 "결혼식에서 새로운 인연 찾기"에 spec §5.10의 4단계를 그림 카드로 넣고, 문구 "모든 분이 매칭되지는 않을 수 있어요. 너그러운 마음으로 신청해 주세요 :)", 마감일 표시, [신청하기](새 창 `formUrl`)를 둔다. `formUrl`이 비었거나 `!matchingOpen`이면 버튼을 비활성화하고 "준비 중"/"신청이 마감되었어요"로 바꾼다.
- [ ] **Step 4: Verify:** 375px에서 탭 전환과 카드 스와이프가 되는지 확인한다. 날짜를 바꿔 볼 수 있도록 `main.js`는 `?now=2027-05-09T00:00:00%2B09:00` 쿼리가 있을 때 `ctx.now`를 그 값으로 쓴다(개발용, 다른 섹션 검증에도 사용). 그 값으로 마감 표시를 확인한다.
- [ ] **Step 5: Commit** `feat: daejeon guide and matching section`

### Task 9: Apps Script 백엔드 + 클라이언트 API

**Files:** Create `apps-script/Code.gs`, `js/lib/api.js`, `js/lib/hash.js`, `tests/api.test.js`, `tests/apps-script.test.js`

**Interfaces:**
- `api.js` Produces: `class ApiUnavailableError`, `class ApiError(message, code)`; `createApi(baseUrl: string, fetchImpl = fetch) -> { available: boolean, get(action: string, params?: object) -> Promise<object>, post(action: string, payload: object) -> Promise<object> }`. POST는 `body: JSON.stringify({action, ...payload})`, `headers: {'Content-Type': 'text/plain;charset=utf-8'}`이다. 응답 `{ok:true,...}`면 그대로 반환하고, `{ok:false,error}`면 `ApiError(error)`를 던진다. 네트워크 오류도 `ApiError('network')`다. `withRetry(fn, {retries = 3, baseDelayMs = 1000, sleep}) -> Promise` (지수 백오프 1s/2s/4s, `ApiError.code === 'invalid'`는 재시도하지 않음).
- `hash.js` Produces: `sha256Hex(text: string) -> Promise<string>` (`crypto.subtle`).
- `Code.gs` Produces (순수, 테스트 대상): `validateRsvp(p) -> {ok:true,value}|{ok:false,error:'invalid'}`, `validateGuestbook(p)`, `sanitizeFilename(name)`. 핸들러는 `doGet(e)`(`action=guestbook&page=n`, 페이지당 5, hidden 제외, 최신순, 반환 `{ok, items:[{id,name,message,createdAt}], total}`)과 `doPost(e)`(`rsvp | guestbook_add | guestbook_delete | upload`)다. 시트 쓰기는 `LockService`로 감싼다. ID는 스크립트 속성 `SHEET_ID`, `FOLDER_ID`. 같은 이름의 방명록은 60초 내 연속 작성을 `CacheService`로 막는다(`error:'too_fast'`). 허니팟 필드 `website`가 비어 있지 않으면 `{ok:true}`를 반환하되 저장하지 않는다. 삭제는 `hidden` 열을 `TRUE`로 설정한다(spec §15).
- 시트 열 — `RSVP`: `timestamp, name, side, attend, count, meal, bus, busCount, message`; `Guestbook`: `id, timestamp, name, message, pwHash, hidden`.
- 검증 규칙: rsvp `name` 1–20자, `side ∈ {groom,bride}`, `attend ∈ {yes,no}`, `count` 1–10 정수(attend=yes일 때), `meal ∈ {yes,no,undecided}`, `bus ∈ {yes,no}`, `busCount` 0–10, `message` ≤300자. guestbook `name` 1–20자, `message` 1–300자, `pwHash`는 64자 hex.

- [ ] **Step 1: Write failing tests:**
  - api: 빈 baseUrl → `available === false`, `post` reject `ApiUnavailableError`; mock fetch가 `{ok:true,id:'x'}` → 결과 반환, 요청 헤더 `text/plain;charset=utf-8`, body JSON에 `action` 포함; `{ok:false,error:'invalid'}` → `ApiError` code `invalid`; fetch throw → `ApiError` code `network`; `withRetry`는 network 2회 실패 후 성공하면 결과를 반환하고 sleep 호출 인자는 `[1000,2000]`; invalid면 1회만 호출.
  - hash: `sha256Hex('1234') === '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4'`.
  - apps-script (`loadClassic('apps-script/Code.gs')`): `validateRsvp({name:'홍길동',side:'groom',attend:'yes',count:2,meal:'yes',bus:'no'}).ok === true`; `side:'x'` → false; `validateGuestbook({name:'a',message:'x'.repeat(301),pwHash:'0'.repeat(64)}).ok === false`; `message:'<script>alert(1)</script>'`는 ok=true이고 value.message가 원문 그대로(이스케이프는 표시 측 책임); `sanitizeFilename('a/b:c?.jpg') === 'a_b_c_.jpg'`.
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** 구현. **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `main.js`에서 `ctx.api = createApi(cfg.appsScriptUrl)`로 연결한다. **Commit** `feat: apps script backend and api client`

### Task 10: 참석 여부(RSVP) 모달

**Files:** Create `js/sections/rsvp.js`

**Interfaces:** Consumes `ctx.api`, `withRetry`, `ctx.openModal`, `ctx.phase.rsvpOpen`. `#rsvp-open` 버튼에 연결된다(Task 7).

- [ ] **Step 1:** 모달 폼을 만든다. 항목은 spec §5.7의 7가지다. 불참을 고르면 4~6번을 숨긴다. 버스 "탑승 희망"이면 인원 입력을 보여준다. 필수값 검증은 Task 9 규칙과 같다. 제출 중에는 버튼을 `disabled`로 바꾸고 "보내는 중…"을 표시한다(중복 제출 방지).
  - 성공: 모달을 닫고 토스트 "소중한 마음 잘 전달되었어요 💌"
  - 실패: 모달과 입력값을 유지하고 토스트 "전송에 실패했어요. 잠시 후 다시 시도해 주세요"
  - `!api.available`: 버튼 "준비 중", `!rsvpOpen`: 버튼 "응답이 마감되었어요"(비활성)
- [ ] **Step 2: Verify:** 미리보기에서 `appsScriptUrl` 빈 상태로 "준비 중"을 확인한다. `javascript_tool`로 `ctx.api`를 지연 2초 후 성공하는 mock으로 바꾸고, 제출 버튼을 빠르게 두 번 눌러 호출이 1회인지 확인한다. 실패 mock에서는 입력값이 남는지 확인한다(Review Focus 3). `main.js`는 개발용으로 `window.__ctx`에 ctx를 노출한다(`?debug` 쿼리일 때만).
- [ ] **Step 3: Commit** `feat: rsvp modal`

### Task 11: 방명록

**Files:** Create `js/sections/guestbook.js`

**Interfaces:** Consumes `ctx.api`, `sha256Hex`, `ctx.openModal`.

- [ ] **Step 1:** 작성 폼(이름, 메시지 300자 카운터, 비밀번호 4자 이상, 숨은 `website` 허니팟)을 만든다. 목록은 5개씩이고 페이지 번호를 둔다. 각 글은 이름·날짜(`YYYY.MM.DD`)·메시지를 **`textContent`로** 출력하고 줄바꿈은 `white-space: pre-wrap`으로 살린다. [삭제]는 비밀번호 모달 → `guestbook_delete` → 목록 새로고침 순이다. `too_fast`는 "잠시 후 다시 작성해 주세요", 비밀번호 불일치는 "비밀번호가 맞지 않아요"로 안내한다. API를 쓸 수 없으면 폼을 비활성화하고 "방명록은 곧 열려요"를 표시한다.
- [ ] **Step 2: Verify:** mock api로 `<img src=x onerror=alert(1)>` 메시지를 가진 항목을 반환시켜 글자 그대로 보이는지 확인한다(Review Focus 4). 페이지 넘김, 삭제 흐름, 300자 제한도 확인한다.
- [ ] **Step 3: Commit** `feat: guestbook`

### Task 12: 결혼식 사진 올리기

**Files:** Create `js/sections/upload.js`, `js/lib/image-resize.js`

**Interfaces:**
- Consumes: `upload-plan.js`, `ctx.api`, `withRetry`, `ctx.phase.uploadOpen`.
- Produces: `resizeToJpeg(file: File, target: {width,height}, quality = 0.9) -> Promise<Blob>` (`createImageBitmap(file, {imageOrientation:'from-image'})`, 실패 시 `<img>`로 디코드 → canvas → `toBlob('image/jpeg', quality)`). `fileToBase64(blob) -> Promise<string>`.

- [ ] **Step 1:** 섹션을 만든다. `!uploadOpen`이면 "결혼식 당일부터 사진을 올려주세요 📸"만 표시한다(`?preview=upload`면 열림). 열려 있으면 다음을 둔다.
  - 이름(선택)
  - [사진 고르기] (`<input type="file" accept="image/*" multiple>`)
  - 선택 목록(파일명·상태)
  - [올리기]
  - 안내 "동영상은 올릴 수 없어요"
- [ ] **Step 2:** 업로드 루프는 파일 하나씩 순차로 처리한다.
  1. `isSupportedImage`: `'heic'`면 "HEIC 사진은 올릴 수 없어요. 사진 앱에서 '호환성 우선'으로 바꿔 주세요", `'not-image'`면 "사진 파일이 아니에요"로 표시하고 건너뛴다.
  2. 이미지 크기를 읽고 `resizeTarget`이 null이 아니면 `resizeToJpeg`를 쓴다.
  3. base64로 바꿔 `withRetry(() => api.post('upload', {uploader, filename: uploadFilename(...), mimeType, data}))`로 보낸다.
  4. 파일별 상태는 대기/올리는 중/완료/실패다. 실패 파일이 있으면 [실패한 사진 다시 올리기]가 실패분만 재시도한다.
  5. 모두 끝나면 "N장 올려주셔서 고마워요!"를 띄운다.
  - 업로드 중 페이지를 벗어나려 하면 `beforeunload` 경고를 띄운다.
- [ ] **Step 2b: Write test** `tests/upload-plan.test.js`에 추가한다. `uploadFilename`의 index가 2자리 0패딩인지(`_09`, `_10`) 확인한다.
- [ ] **Step 3: Verify:** `?preview=upload&debug`와 mock api(3번째 파일만 첫 시도 network 실패)로 테스트한다. 6000×4000 PNG 1장(캔버스로 생성), 일반 jpg 2장, `.pdf` 1장을 선택한다. 다음을 확인한다(Review Focus 5).
  - pdf는 건너뛴다.
  - 큰 사진의 업로드 payload 크기가 4000px 기준으로 줄었다.
  - 재시도 후 전부 완료된다.
- [ ] **Step 4: Commit** `feat: guest photo upload`

### Task 13: 테마 4종 + 공유 푸터

**Files:** Create/Modify `css/themes/forest.css`, `css/themes/chalk.css`, `css/themes/minimal.css`, `css/themes/pastel.css`, `assets/decor/*.svg`, `js/sections/share.js`

**Interfaces:** Consumes Task 4의 CSS 변수 계약. 테마 파일은 변수와 장식만 덮어쓰고 레이아웃은 바꾸지 않는다(필요하면 `[data-theme="chalk"] .story-title`처럼 범위를 좁혀 덮어쓴다). 글꼴은 각 테마 파일 상단 `@import`로 해당 테마 글꼴만 불러온다(Google Fonts / jsDelivr Pretendard).

- [ ] **Step 1:** 구현 전에 `frontend-design` 스킬을 로드한다. 테마 방향은 spec §6 표 그대로다. 각 테마는 고유 장식 1~2개를 가진다.
  - forest: 필름 그레인 오버레이, 잎 선화 구분선
  - chalk: 칠판 텍스처 배경 섹션, 분필 밑줄·별(2017 칠판의 별 모티프)
  - minimal: 큰 숫자 타이포, 얇은 괘선
  - pastel: 꽃 선화, 둥근 카드
- [ ] **Step 2:** share 푸터를 만든다. `kakaoJsKey`가 있으면 Kakao SDK(공식 `t1.kakaocdn.net` 최신 2.x, integrity 포함)를 동적 로드하고 `Kakao.Share.sendDefault` 피드형(이미지 `og.jpg`, 버튼 "청첩장 보기")으로 공유한다. 키가 없으면 [링크 복사]만 둔다. 마지막에 "함께해 주셔서 감사합니다"를 넣는다.
- [ ] **Step 3: Verify:** 4개 테마를 각각 375×812와 768px에서 전체 스크롤 스크린샷으로 확인한다. 확인 항목은 다음과 같다.
  - 대비가 충분하다(본문 4.5:1 이상).
  - 글꼴이 로드된다.
  - 가로 스크롤이 생기지 않는다(`document.documentElement.scrollWidth <= innerWidth`).
  - 테마 전환 버튼이 동작한다.
  - 개발자 도구 Lighthouse 모바일 성능에서 첫 화면 LCP가 3초 이하인지 Slow 4G 기준으로 확인한다.
- [ ] **Step 4: Commit** `feat: four themes and share footer`

### Task 14: 설정·점검 가이드와 최종 확인

**Files:** Create `docs/SETUP.md`, `docs/TEST-CHECKLIST.md`, `README.md`

- [ ] **Step 1:** `SETUP.md`(한국어, 비개발자도 따라 할 수 있게)에 단계별로 쓴다.
  1. 사진 넣기와 `npm run images`
  2. `config.js` 고치기(필드별 설명)
  3. GitHub 저장소 만들기와 Pages 켜기, 그리고 `index.html` OG 주소 바꾸기
  4. 구글 시트·드라이브 폴더 만들기, Apps Script 붙여넣기, 스크립트 속성 설정, 웹앱 배포, URL을 config에 넣기
  5. 인연 찾기 구글 폼 만들기(권장 문항, 로그인 불필요 설정, 개인정보 동의 문구 예시)
  6. (선택) Kakao Developers 앱 등록과 도메인 등록
  7. 카카오 공유 디버거 캐시 초기화
  8. 최종 테마 고르기: `theme` 설정, `showThemeSwitcher:false`
- [ ] **Step 2:** `TEST-CHECKLIST.md`를 쓴다. 아이폰 카톡, 안드로이드 카톡, 아이폰 Safari, 삼성 인터넷 각각에서 확인할 항목 체크표다.
  - 썸네일 노출
  - 계좌 복사
  - 지도 버튼 3종
  - 캘린더 2종
  - RSVP 제출 → 시트 확인
  - 방명록 작성·삭제
  - `?preview=upload`로 사진 2장 업로드 → 드라이브 확인
  - 갤러리 넘김
  - 테마 4종
- [ ] **Step 3: Verify:** `npm test` 전체 PASS를 확인한다. 미리보기에서 4개 테마 × `?now=` 3시점(오늘, `2027-05-29T10:00:00+09:00`, `2027-06-01T00:00:00+09:00`)을 열어 D-day/감사 문구, 마감, 업로드 섹션 위치가 spec §15대로인지 본다. 콘솔 에러 0을 확인한다.
- [ ] **Step 4: Commit** `docs: setup guide and device test checklist`

GitHub 저장소 생성·push·Pages 활성화는 외부에 공개하는 작업이다. 구현 완료 후 신랑·신부의 확인을 받고 진행하거나, SETUP.md를 보고 직접 하도록 안내한다.
