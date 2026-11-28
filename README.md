# 송완범 ♥ 김성은 모바일 청첩장

2027년 5월 29일 토요일 낮 12시 30분 · 대전 메리비아포레 웨딩홀

GitHub Pages로 올리는 정적 모바일 청첩장입니다. 빌드 과정이 없고, 내용은 `config.js`에서 고칩니다.

- **설정·배포 방법:** [docs/SETUP.md](docs/SETUP.md)
- **휴대폰 점검표:** [docs/TEST-CHECKLIST.md](docs/TEST-CHECKLIST.md)
- **설계 문서:** [docs/superpowers/specs/2026-11-28-wedding-invitation-design.md](docs/superpowers/specs/2026-11-28-wedding-invitation-design.md)

## 자주 쓰는 명령

| 명령 | 하는 일 |
|---|---|
| `npm install` | 처음 한 번 (사진 변환 도구 설치) |
| `npm run images` | `originals/` 사진 → `images/` 웹용 사진 |
| `npm run ics` | 캘린더 파일 다시 만들기 |
| `npm test` | 자동 테스트 |
| `python tools/devserver.py` | 내 컴퓨터에서 미리보기 (http://localhost:8080) |

## 폴더 구조

```
index.html          페이지 뼈대, 카톡 썸네일 태그
config.js           ← 내용은 여기서 고쳐요
css/base.css        공통 레이아웃
css/themes/         테마 7종 (forest, chalk, minimal, pastel, hanji, bluehour, postcard)
js/main.js          시작점
js/sections/        화면 구역별 코드
js/lib/             날짜·링크·API 등 계산 코드 (테스트 있음)
apps-script/Code.gs 구글 시트·드라이브 연결 코드
images/             웹용 사진 (npm run images 결과)
originals/          원본 사진 (GitHub에 안 올라감)
```
