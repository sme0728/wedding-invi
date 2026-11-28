# 모바일 청첩장 설정 가이드

처음부터 끝까지 순서대로 따라 하면 됩니다. 명령어는 이 폴더(`wedding-invi`)에서 터미널을 열고 실행하세요.

> 준비물: [Node.js](https://nodejs.org) (사진 변환용), Python (내 컴퓨터에서 미리보기용), Git, GitHub 계정, 구글 계정

---

## 1단계. 사진 넣기

1. 원본 사진을 `originals/` 폴더에 넣습니다. **파일명은 이대로** 맞춰 주세요.
   - `home_picture.jpg` — 대문 사진 (카톡 썸네일도 이 사진으로 만들어져요)
   - `before_picture.jpg` — 2017년 사진
   - `after_picture.jpg` — 2026년 사진 (칠판 "2027.05.29" 버전으로 교체할 때 같은 이름으로 덮어쓰기)
   - `gallery/` 폴더 안에 갤러리 사진 약 30장 (파일명 순서대로 보여요. `01.jpg`, `02.jpg` … 처럼 번호를 붙이면 편해요)
2. 처음 한 번만 실행: `npm install`
3. 사진 변환 실행: `npm run images`
   - `images/` 폴더에 웹용 사진이 만들어집니다 (회전 바로잡기, 용량 줄이기, 위치정보 삭제).
   - 원본(`originals/`)은 GitHub에 올라가지 않아요.
4. 카톡 썸네일(`images/og.jpg`)에서 두 사람이 잘렸다면 `tools/images.config.json`의 `focusY` 값을 바꿔 다시 실행하세요. (0 = 사진 맨 위, 1 = 맨 아래, 기본 0.62)

## 2단계. 내용 고치기 (`config.js`)

청첩장 내용은 거의 모두 `config.js` 한 파일에 있어요. 파일 안에 항목마다 설명이 적혀 있습니다.

| 항목 | 넣을 내용 |
|---|---|
| `theme` | 최종 테마: `forest`, `chalk`, `minimal`, `pastel`, `hanji`, `bluehour`, `postcard` 중 하나 |
| `groom` / `bride` | 혼주 성함을 넣으면 "○○○ · ○○○의 장남 완범" 줄이 생겨요 |
| `venue` | 홀 이름, 주소, 전화, 주차 안내, **위도/경도** (아래 팁 참고) |
| `greeting`, `story` | 초대 문구, 우리 이야기 문구 |
| `accounts` | 계좌 (여러 개 추가 가능, `kakaopay`에 송금 링크 선택) |
| `transport` | 서울 대절버스, 대전역 셔틀 안내 |
| `daejeon` | 성심당·맛집·관광지 (맛집은 두 분의 단골집으로!) |
| `matching.formUrl` | 인연 찾기 구글 폼 주소 (5단계) |
| `appsScriptUrl` | 구글 Apps Script 주소 (4단계) |

**위도/경도 찾기:** 구글 지도에서 식장을 길게 누르면 `36.xxxx, 127.xxxx`가 나와요. 앞 숫자가 `lat`, 뒤 숫자가 `lng`입니다. 이걸 넣으면 지도 앱 길찾기가 정확해지고, 대전 즐기기에 "식장에서 ○km"가 표시돼요.

**약도:** 네이버지도 캡처(`images/map.jpg`) 위에 경로를 그려 `images/route-map.jpg`를 만들어요. 경로 좌표·선 색·이름표 문구는 `tools/route-map.json`에서 고치고 `npm run map`을 실행하세요 (좌표는 map.jpg 픽셀 기준). 약도 아래 경로 설명·도보 시간·네이버지도 링크는 `config.js`의 `venue.mapLegend`에서 고쳐요. 선 색을 바꿨다면 두 곳을 똑같이 맞춰 주세요.

**캘린더 파일:** 날짜·장소를 바꿨다면 `npm run ics`를 실행해 `assets/wedding.ics`를 다시 만드세요.

### 내 컴퓨터에서 미리보기

```bash
python tools/devserver.py
```

브라우저에서 `http://localhost:8080` 을 열면 됩니다. 미리보기용 주소 옵션:

| 주소 뒤에 붙이기 | 하는 일 |
|---|---|
| `?theme=chalk` | 테마 바꿔 보기 |
| `?now=2027-05-29T10:00:00%2B09:00` | 그 날짜인 것처럼 보기 (D-day, 마감, 결혼식 이후 화면) |
| `?preview=upload` | 사진 올리기를 미리 열기 |
| `?mockapi` | 구글 연결 없이 방명록·참석·사진 올리기를 가짜로 시험 |

여러 개를 같이 쓸 때는 `&`로 이어요: `?theme=pastel&mockapi`

## 3단계. GitHub Pages에 올리기

1. GitHub에서 새 저장소를 만듭니다 (예: `wedding`). **Public**이어야 무료 Pages가 됩니다.
   - 공개 저장소라 계좌번호와 사진이 누구나 볼 수 있는 곳에 올라가요. 청첩장 자체가 공개되는 것이라 일반적으로 문제는 없지만 알고 계세요.
2. 이 폴더를 올립니다:
   ```bash
   git remote add origin https://github.com/아이디/wedding.git
   git push -u origin main
   ```
3. 저장소 → **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `/ (root)` → Save
4. 몇 분 뒤 `https://아이디.github.io/wedding/` 에서 열립니다.
5. **카톡 썸네일 주소 바꾸기 (중요):** `index.html` 위쪽의 `USERNAME`과 `REPO` 두 군데를 실제 주소로 바꿉니다.
   ```html
   <meta property="og:image" content="https://아이디.github.io/wedding/images/og.jpg">
   <meta property="og:url" content="https://아이디.github.io/wedding/">
   ```
   그리고 `config.js`의 `siteUrl`에도 같은 주소를 넣고 다시 push 하세요.

## 4단계. 구글 시트·드라이브 연결 (참석 여부·방명록·사진)

1. **구글 시트** 하나를 새로 만들고, 주소창의 `/d/` 와 `/edit` 사이 긴 글자(시트 ID)를 복사해 둡니다.
2. **구글 드라이브**에 하객 사진을 모을 폴더를 만들고, 폴더 주소의 `/folders/` 뒤 글자(폴더 ID)를 복사해 둡니다.
3. 시트에서 **확장 프로그램 → Apps Script**를 엽니다.
4. 기본 코드를 지우고 이 저장소의 `apps-script/Code.gs` 내용을 통째로 붙여넣고 저장합니다.
5. 왼쪽 톱니바퀴(**프로젝트 설정**) → 맨 아래 **스크립트 속성** → 속성 추가:
   - `SHEET_ID` = 1번에서 복사한 시트 ID
   - `FOLDER_ID` = 2번에서 복사한 폴더 ID
6. 편집기 위쪽 함수 선택에서 `setup`을 고르고 **실행** → 권한 승인 (구글이 "확인되지 않은 앱" 경고를 띄우면 고급 → 이동을 눌러 승인). 시트에 `RSVP`, `Guestbook` 탭이 생기면 성공.
7. **배포 → 새 배포** → 유형: **웹 앱** / 실행 사용자: **나** / 액세스 권한: **모든 사용자** → 배포
8. 나온 **웹 앱 URL**(`https://script.google.com/macros/s/…/exec`)을 `config.js`의 `appsScriptUrl`에 넣고 push.

- 코드를 고친 뒤에는 **배포 → 배포 관리 → 수정(연필) → 버전: 새 버전**으로 다시 배포해야 반영돼요. (새 배포를 만들면 주소가 바뀌어요)
- 방명록에 이상한 글이 올라오면 `Guestbook` 탭에서 그 줄의 `hidden` 칸을 `TRUE`로 바꾸거나 줄을 지우세요.
- 하객이 지운 방명록 글은 화면에서만 사라지고 시트에는 `hidden = TRUE`로 남아 있어요.

## 5단계. 인연 찾기 구글 폼 만들기

1. [구글 폼](https://forms.google.com)에서 새 폼을 만듭니다.
2. **설정**에서 꼭 확인할 것 (카톡 안에서 로그인 없이 제출되도록):
   - 이메일 주소 수집: **수집 안함**
   - 응답 횟수 1회로 제한: **끄기**
   - 파일 업로드 질문은 넣지 마세요 (로그인이 필요해져요)
3. 권장 질문: 이름, 성별, 출생연도, 연락처, 신랑측/신부측 지인 여부와 관계, 사는 지역, 직업(선택), 자기소개, 이상형, 동의 항목
4. 동의 항목 예시 (필수 체크박스):
   > 신청서의 이름·연락처·소개 내용은 매칭을 위해 신랑·신부가 확인하며, 매칭이 성사된 경우 상대방에게 연락처가 전달되는 것에 동의합니다. 결혼식 이후 신청 정보는 삭제됩니다.
5. **보내기 → 링크** 주소를 `config.js`의 `matching.formUrl`에 넣고 push.

## 6단계 (선택). 카카오톡 공유 버튼

페이지 맨 아래에 사진이 들어간 "카카오톡으로 공유하기" 버튼을 만들고 싶다면:

1. [Kakao Developers](https://developers.kakao.com) → 내 애플리케이션 → 애플리케이션 추가
2. **앱 설정 → 플랫폼 → Web** → 사이트 도메인에 `https://아이디.github.io` 등록
3. **앱 키**의 **JavaScript 키**를 `config.js`의 `kakaoJsKey`에 넣고 push

키가 없어도 "링크 복사하기" 버튼은 항상 있고, 카톡 대화창에 링크를 붙여넣으면 썸네일이 잘 나와요.

## 7단계. 카톡 썸네일이 옛날 사진으로 나올 때

카카오는 한 번 읽은 썸네일을 저장해 둡니다. 사진·제목을 바꿨다면:

1. [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에 청첩장 주소를 입력
2. **캐시 초기화** 클릭 → 다시 카톡에 링크를 보내 확인

## 8단계. 최종 테마 고르기

1. 휴대폰에서 화면 왼쪽 아래 🎨 버튼으로 7가지 테마를 비교해 보세요.
2. 마음에 드는 테마를 `config.js`의 `theme`에 적고, `showThemeSwitcher: false`로 바꿔 🎨 버튼을 숨긴 뒤 push.

## 9단계. 휴대폰으로 최종 점검

`docs/TEST-CHECKLIST.md`를 보며 아이폰·안드로이드 카톡에서 한 번씩 확인해 주세요.

### 2027년 초에 한 번 더 확인할 것
- 기차 예매 규정 (2026년 10월부터 "출발 2개월 전 오전 7시, 코레일+ 앱"으로 바뀌었어요 → 5/29 기차는 **3월 29일(월) 오전 7시** 오픈). 바뀌었다면 `transport.booking` 문구를 고쳐 주세요.
- 성심당·관광지 영업시간
