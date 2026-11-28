/*
 * ─────────────────────────────────────────────────────────────
 *  모바일 청첩장 설정 파일
 *  청첩장 내용은 거의 모두 이 파일에서 고칩니다.
 *  (예외: 카톡 썸네일 주소는 index.html <head> — docs/SETUP.md 3단계)
 *  값이 비어 있는('' 또는 null) 항목은 화면에 "준비 중"으로 보이거나 숨겨집니다.
 * ─────────────────────────────────────────────────────────────
 */
window.WEDDING = {
  // 디자인 테마: forest | chalk | minimal | pastel | hanji | bluehour | postcard
  theme: 'forest',
  // 테마 미리보기 버튼 표시. 최종 테마를 고른 뒤 false로 바꿔 주세요.
  showThemeSwitcher: true,

  // GitHub Pages 주소 (끝에 / 포함). 예: 'https://아이디.github.io/wedding/'
  siteUrl: 'https://sme0728.github.io/wedding-invi/',

  // 신랑·신부. father/mother를 채우면 "OOO·OOO의 장남 완범" 줄이 표시됩니다.
  groom: { name: '송완범', firstName: '완범', father: '', mother: '', order: '장남' },
  bride: { name: '김성은', firstName: '성은', father: '', mother: '', order: '장녀' },

  // 예식 일시 (한국 시간)
  date: { year: 2027, month: 5, day: 29, hour: 12, minute: 30 },

  // 예식 장소. lat/lng(위도/경도)를 넣으면 지도 앱 길찾기가 정확해집니다.
  venue: {
    name: '대전 메리비아포레 웨딩홀',
    // 커버·초대글에 식장 이름 아래로 보이는 동선 한 줄 (비우면 표시 안 함)
    route: '',
    hall: '6층', // 맨 위 커버에서만 식장 이름 뒤에 붙어요
    address: '대전 서구 둔산중로134번길 13',
    tel: '',
    // 층별 안내: [층, 설명] 목록. 비우면([]) 표시되지 않아요.
    floors: [
      ['6층', '웨딩홀‧신부대기실'],
      ['5층', '축의대‧하객휴게실‧ATM']
    ],
    lat: 36.359012,
    lng: 127.387672,
    parking: '',
    // 약도 이미지 (누르면 크게 보기). 경로·이름표 수정: tools/route-map.json → npm run map
    mapImage: 'images/route-map.jpg',
    // 약도 아래 경로 설명: name 을 누르면 url(네이버지도)이 열려요. color 는 약도 선 색(tools/route-map.json)과 맞춰 주세요
    mapLegend: [
      { kind: '지하철', name: '대전 1호선 정부청사역 4번 출구', url: 'https://naver.me/5wrJxIBA', note: '도보 약 10분', color: '#14935A' },
      { kind: '시외버스', name: '정부대전청사 시외버스정류장(하차)', url: 'https://naver.me/FAA0Dlb6', note: '도보 약 10분', color: '#2463EB' },
      { kind: '고속버스', name: '대전청사 고속버스 둔산정류소', url: 'https://naver.me/58q2Yf2e', note: '도보 약 10분', color: '#8B3FD9' }
    ]
  },

  // 초대 문구 (줄바꿈 그대로 표시됩니다)
  greeting: `서로의 이름을 처음 부르던 날부터
같은 곳을 바라보며 걸어온 시간,
이제 평생을 함께 걸어가려 합니다.

저희 두 사람의 새로운 시작을
가까이에서 축복해 주시면
더없는 기쁨으로 간직하겠습니다.`,

  // 우리 이야기 (2017 → 2027 칠판 사진 아래 글)
  story: {
    title: '기다리고 있었어',
    beforeLabel: '2017',
    afterLabel: '2027',
    before: `2017년, 처음 만나게 된 우리는
칠판 하나에 "기다리고 있었어"라고 적었습니다.
그때는 몰랐습니다.
이 한 문장이 우리의 이야기가 될 줄은.`,
    after: `3000일이 넘는 시간을 함께 웃고 함께 걸어
같은 문장을 다시 적었습니다.
이번에는 서로에게 하는 약속으로.
"기다리고 있었어"`
  },

  // 갤러리 사진은 originals/gallery/ 에 넣고 `npm run images`를 실행하면 자동으로 반영됩니다.

  // 마음 전하실 곳. kakaopay: 카카오페이 송금 링크 (카카오페이 앱 → 송금 → 송금코드/QR → 링크 복사, 예: 'https://qr.kakaopay.com/xxxx')
  accounts: {
    groom: [
      { role: '신랑', name: '송완범', bank: '카카오뱅크', number: '3333-14-3287429', kakaopay: '' }
    ],
    bride: [
      { role: '신부', name: '김성은', bank: '카카오뱅크', number: '3333-14-4390768', kakaopay: '' }
    ]
  },

  // 교통 안내 (줄바꿈 그대로 표시). 비어 있으면 "곧 올려드릴게요"로 표시됩니다.
  transport: {
    train: `대전역(KTX·SRT) 하차
→ 대전 도시철도 1호선 (반석 방면)
→ 정부청사역 하차
→ 도보 약 10분`,
    bus: `대전청사(둔산) 시외버스 정류소 하차
→ 도보 약 10분`,
    // 2026-11 확인: 2026년 10월부터 철도 승차권은 출발 2개월 전 오전 7시 오픈, KTX·SRT는 코레일+ 앱에서 통합 예매
    // 출처: https://news.mtn.co.kr/news-detail/2026092013305778903 , https://www.korea.kr/news/reporterView.do?newsId=148973714
    // 시외버스 예매 가능 기간은 노선마다 다름 (버스타고·티머니GO 앱에서 확인)
    booking: `기차표(KTX·SRT)는 출발 2개월 전 오전 7시부터
코레일+ 앱에서 예매할 수 있어요.
→ 2027년 3월 29일(월) 오전 7시 예매 오픈!
주말이라 금방 매진되니 꼭 미리 예매해 주세요.

시외버스는 노선마다 예매 시작일이 달라요.
'버스타고'나 '티머니GO' 앱에서 미리 확인해 주세요.`,
    seoulBus: '',
    shuttle: ''
  },

  // 참석 여부 응답 마감일 (이 날 밤 11시 59분까지)
  rsvp: { deadline: '2027-05-15' },

  // 대전 즐기기. 각 항목: { name, desc, hours, closed, lat, lng }
  // 식장 좌표(venue.lat/lng)를 넣으면 "식장에서 ○km"가 자동 표시되고 성심당은 가까운 순으로 정렬됩니다.
  // ※ 2026-11 기준으로 작성한 초안이에요. 영업시간·휴무는 바뀔 수 있으니 방문 전 확인을 안내합니다.
  daejeon: {
    sungsimdang: [
      { name: '성심당 본점', desc: '튀김소보로·부추빵의 원조. 주말엔 줄이 길어요', hours: '08:00 – 22:00', closed: '', lat: 36.3276, lng: 127.4273 },
      { name: '성심당 대전역점', desc: '대전역 안에 있어 기차 타기 전 들르기 좋아요', hours: '대전역 운영시간에 맞춰 영업', closed: '', lat: 36.3323, lng: 127.4343 },
      { name: '성심당 DCC점', desc: '대전컨벤션센터 안, 비교적 여유로운 지점', hours: '08:00 – 22:00', closed: '', lat: 36.3755, lng: 127.3916 },
      { name: '성심당 롯데백화점 대전점', desc: '백화점 지하 1층, 쇼핑과 함께', hours: '백화점 영업시간', closed: '백화점 휴점일', lat: 36.3405, lng: 127.3906 }
    ],
    food: [
      { name: '(예시) 두 분의 단골집', desc: '좋아하는 맛집을 여기에 적어 주세요', hours: '', closed: '', lat: null, lng: null }
    ],
    tour: [
      { name: '한밭수목원', desc: '도심 속 가장 큰 수목원. 식 끝나고 산책하기 좋아요 (무료)', hours: '계절별 상이', closed: '동원·열대식물원 월요일 / 서원 화요일', lat: 36.3667, lng: 127.3881 },
      { name: '엑스포과학공원 · 한빛탑', desc: '대전의 상징 한빛탑과 갑천 산책로', hours: '', closed: '', lat: 36.3762, lng: 127.3874 },
      { name: '이응노미술관', desc: '수목원 옆, 고암 이응노 화백의 미술관', hours: '10:00 – 19:00', closed: '월요일', lat: 36.3669, lng: 127.3858 },
      { name: '국립중앙과학관', desc: '아이와 함께라면 꼭! 넓고 볼거리 가득', hours: '09:30 – 17:50', closed: '월요일', lat: 36.3760, lng: 127.3770 },
      { name: '장태산자연휴양림', desc: '메타세쿼이아 숲길과 출렁다리 (차로 약 30분)', hours: '', closed: '', lat: 36.2183, lng: 127.3405 }
    ]
  },

  // 결혼식에서 새로운 인연 찾기 — 구글 폼 주소와 신청 마감일
  matching: { formUrl: '', deadline: '2027-05-08' },

  // 하객 사진 올리기: 열리는 시각, 닫히는 날짜('' = 닫지 않음)
  upload: { openAt: '2027-05-29T00:00:00+09:00', closeAt: '' },

  // 구글 Apps Script 웹앱 주소 (docs/SETUP.md 4단계)
  appsScriptUrl: '',

  // 카카오 JavaScript 키 (선택). 비어 있으면 "링크 복사" 버튼만 표시됩니다.
  kakaoJsKey: ''
};
