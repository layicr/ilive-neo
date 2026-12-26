/**
 * 한국어 UI 文案（vue-i18n message） · Korean UI messages
 * @description 静态 UI 文案，键结构与 zh-CN.ts / zh-Hant.ts / en.ts / zh-HK.ts / ja.ts 保持一致。
 */

export default {
  pageTitle: 'Layicr 콘서트 발자취',
  bgMusic: 'music/bgm_en.mp3', // 解析到 public/music/ 下（背景音乐源）· resolved under public/music/ (BGM source)
  profileLabel: '제 이름은:',
  profileSubtitle: '이건 우리의 콘서트이자, 당신의 이야기입니다.',

  concertsLabel: '공연',
  artistsLabel: '아티스트',
  citiesLabel: '도시',
  footerText: '', // 故意留空：页脚品牌区不显示文字 · intentionally empty (footer brand shows no text)

  siteName: 'Layicr',
  modalTitle: '투어 도시',
  ticketModalTitle: '콘서트 발자취',
  ticketModalSearchPlaceholder: '콘서트 검색...',
  ticketModalEmpty: '일치하는 콘서트가 없습니다',
  rolesPrefix: '→   ',

  roles: {
    declaration: '참여 선언?',
    concertsLabel: '공연',
    citiesLabel: '도시'
  },

  buttons: {
    songlist: '셋리스트 보기',
    watchVideo: '영상 보기',
    openVideo: '영상 열기',
    like: '좋아요',
    unlike: '좋아요 취소',
    hot: '인기 공연 (좋아요 상위 3개)'
  },

  tooltips: {
    musicToggle: '배경음악 재생/일시정지',
    universe: '나의 세계 방문',
    feedback: '문제 신고',
    backToTop: '맨 위로'
  },

  status: {
    loading: '불러오는 중...'
  },

  /** 书册加载页文案 · Book-style loading screen copy（한국어） */
  loadingBook: {
    brand: 'LAYICR',
    brandTail: 'Live Archive',
    cvTitle: 'LIVE ARCHIVE',
    cvEn: '콘서트 발자취 · {from}—{to}',
    cvHint: '첫 페이지를 펼치는 중',
    cvCount: '{count}회 공연 / {cities}개 도시',
    tocKicker: '목차',
    tocTitle: '콘서트 기록',
    tocSub: '{from} — {to} · {count}회 공연',
    labelNo: '번호',
    labelDate: '날짜',
    labelCity: '도시',
    labelVenue: '공연장',
    labelContents: '내용',
    binding: '앨범을 제책하는 중…',
    turning: '페이지를 넘기는 중 · {a} — {n}',
    closed: '앨범을 닫았습니다',
    enter: '다시 오신 걸 환영합니다 · {count}회 공연이 준비됐어요'
  },

  songlist: {
    totalSongs: '총 {count}곡',
    searchPlaceholder: '노래 검색...'
  },

  feedback: {
    urlTitle: '[버그 제보]',
    urlBody: '내용:\n\n발생한 문제를 자세히 적어주세요...'
  },

  cityList: {
    concertsPrefix: '공연: ',
    concertsSuffix: ''
  },

  /** 足迹地图弹窗（第一层）· Tour map modal (first layer of the city popup) */
  tourMap: {
    kicker: '라이브 투어 지도 · 현장의 발자취',
    title: '나의 콘서트 여정',
    subtitle: '나의 라이브 여행',
    statsShows: '{shows}회 공연 · {cities}개 도시 점등',
    station: '{idx}/{total}번째 역',
    allLit: '전체 점등',
    ticketKicker: '나의 콘서트 발자취 · {artist}',
    ticketVert: '기념 티켓',
    ticketStamp: 'I WAS THERE',
    stationSuffix: '역',
    prev: '이전',
    next: '다음',
    play: '재생',
    pause: '일시정지',
    cityList: '도시 목록',
    cityListSub: '총 {cities}개 도시 · {shows}회 공연',
    backToMap: '← 투어 지도로 돌아가기',
    located: '「{city}」역으로 이동했습니다',
    close: '닫기',
    empty: '아직 공연 데이터가 없습니다'
  },

  /** 页头全局搜索 · Header global search */
  globalSearch: {
    placeholder: '콘서트·아티스트·도시 검색...',
    empty: '일치하는 콘서트가 없습니다',
    viewAll: '전체 {n}건 보기',
    clear: '검색 지우기',
    members: '밴드 멤버:'
  },

  artistModal: {
    title: '아티스트 기록',
    kicker: 'ARCHIVE',
    searchPlaceholder: '아티스트 검색...',
    allYears: '전체 연도',
    monthSuffix: '월',
    yearFilterLabel: '연도로 필터',
    closeLabel: '아티스트 기록 닫기',
    empty: '일치하는 아티스트가 없습니다'
  },

  wishWall: {
    title: '소원의 벽',
    countPrefix: '총 ',
    countSuffix: '개',
    emptyMessage: '아직 소원이 없어요. 첫 번째 소원을 남겨보세요!'
  },

  guestbook: {
    title: '방명록',
    nicknamePlaceholder: '닉네임',
    emailPlaceholder: '이메일',
    contentPlaceholder: '여기에 발자취와 마음을 남겨주세요. 곡에 대해 이야기 나누어도 환영합니다',
    publish: '메시지 등록',
    viewCard: '카드',
    viewList: '목록',
    reply: '답글',
    replyNicknamePlaceholder: '닉네임',
    replyEmailPlaceholder: '이메일',
    replyContentPlaceholder: '답글 내용',
    replySubmit: '답글 등록',
    more: '더 보기',
    empty: '아직 메시지가 없어요. 첫 번째 글을 남겨보세요!',
    totalMessages: '총 {n}개 메시지',
    prev: '이전',
    next: '다음',
    first: '처음',
    last: '마지막',
    required: '닉네임, 이메일, 내용은 모두 필수입니다',
    invalidEmail: '올바른 이메일 주소를 입력해 주세요',
    publishSuccess: '메시지가 제출되었습니다. 검토 대기 중입니다'
  },

  errorMessages: {
    generic: '오류가 발생했습니다. 나중에 다시 시도해 주세요',
    loadFailed: '불러오기에 실패했습니다. 페이지를 새로고침해 주세요',
    rateLimited: '요청이 너무 많습니다. 나중에 다시 시도해 주세요'
  },

  // 故事动态文本：text1 = 第一行，text3 = 第二行（高亮填充）· story texts
  stories: {
    text1: ['솔직히 말하면,', '살짝 푸른 빛,', '오늘을 살아가며,'],
    text3: [
      '잡힐 듯 잡히지 않는 솔직함이 우리를 성장하게 한다.',
      '길 위의 발자취는 결코 멈추지 않는다.',
      '올려다보는 그 세상, 정말 닿기 어려운 걸까?'
    ]
  }
}
