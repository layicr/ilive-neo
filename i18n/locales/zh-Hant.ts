/**
 * 繁体中文 UI 文案（vue-i18n message） · Traditional Chinese UI messages
 * @description 由简体文案转繁体（stories 一并转为繁體）。
 */

export default {
  pageTitle: 'Layicr演唱會足跡',
  bgMusic: 'music/bgm_cn.mp3', // 解析到 public/music/ 下（背景音樂源）· resolved under public/music/ (BGM source)
  profileLabel: '我的名字是:',
  profileSubtitle: '這是我們的演唱會，也是你的故事。',

  concertsLabel: '場次',
  artistsLabel: '藝人',
  citiesLabel: '城市',
  footerText: '', // 故意留空：頁腳品牌區不顯示文字 · intentionally empty (footer brand shows no text)

  siteName: 'Layicr',
  modalTitle: '演唱會城市',
  ticketModalTitle: '演唱會足跡',
  ticketModalSearchPlaceholder: '搜尋演唱會...',
  ticketModalEmpty: '沒有符合的演唱會',
  rolesPrefix: '→   ',

  roles: {
    declaration: '宣言？   xuān yán？',
    concertsLabel: '演唱會',
    citiesLabel: '城市'
  },

  buttons: {
    songlist: '查看歌單',
    watchVideo: '觀看影片',
    openVideo: '打開影片',
    like: '點讚',
    unlike: '取消點讚',
    hot: '熱門演唱會（點讚前三）'
  },

  tooltips: {
    musicToggle: '播放/暫停背景音樂',
    universe: '前往我的宇宙',
    feedback: '反饋問題',
    backToTop: '返回頂部'
  },

  status: {
    loading: '載入中...'
  },

  /** 書冊載入頁文案 · Book-style loading screen copy（繁體） */
  loadingBook: {
    brand: 'LAYICR',
    brandTail: '演唱會足跡',
    cvTitle: '演唱會足跡',
    cvEn: 'Live Archive · {from}—{to}',
    cvHint: '正在翻開第一頁',
    cvCount: '{count} 場演出 / {cities} 座城市',
    tocKicker: 'Contents',
    tocTitle: 'Concert Archive',
    tocSub: '{from} — {to} · 共 {count} 場演出',
    labelNo: 'No.',
    labelDate: '日期',
    labelCity: '城市',
    labelVenue: '場館',
    labelContents: '目錄',
    binding: '正在裝訂書冊…',
    turning: '正在翻閱 · {a}「{n}」',
    closed: '書冊已合上',
    enter: '歡迎回來，{count} 場演出已就緒'
  },

  songlist: {
    totalSongs: '共 {count} 首歌曲',
    searchPlaceholder: '搜尋歌曲...'
  },

  feedback: {
    urlTitle: '[問題反饋]',
    urlBody: '問題描述：\n\n請在此處詳細描述您遇到的問題...'
  },

  cityList: {
    concertsPrefix: '舉辦演唱會：',
    concertsSuffix: '場'
  },

  /** 足跡地圖彈窗（城市彈窗第一層）· Tour map modal (first layer of the city popup) */
  tourMap: {
    kicker: 'Live Tour Map · 現場足跡',
    title: '我的演唱會足跡',
    subtitle: 'My Live Journey',
    statsShows: '已點亮 {shows} 場 · {cities} 城',
    station: '{idx}/{total} 站',
    allLit: '全部點亮',
    ticketKicker: '我的演唱會足跡 · {artist}',
    ticketVert: '紀念票根',
    ticketStamp: '我在場',
    stationSuffix: '站',
    prev: '上一站',
    next: '下一站',
    play: '播放',
    pause: '暫停',
    cityList: '城市列表',
    cityListSub: '共 {cities} 座城市 · {shows} 場演唱會',
    backToMap: '返回足跡地圖',
    located: '已定位到「{city}」站',
    close: '關閉',
    empty: '暫無演唱會數據'
  },

  /** 頁頭全域搜尋 · header global search */
  globalSearch: {
    placeholder: '搜尋演唱會 / 藝人 / 城市...',
    empty: '沒有符合的演唱會',
    viewAll: '查看全部 {n} 場結果',
    clear: '清空搜尋',
    members: '樂隊成員：'
  },

  artistModal: {
    title: '藝人檔案',
    kicker: 'ARCHIVE',
    searchPlaceholder: '搜尋藝人...',
    allYears: '全部年份',
    monthSuffix: '月',
    yearFilterLabel: '年份篩選',
    closeLabel: '關閉藝人檔案',
    empty: '沒有符合的藝人'
  },

  wishWall: {
    title: '許願牆',
    countPrefix: '已有 ',
    countSuffix: ' 個心願',
    emptyMessage: '還沒有人許願，來做第一個許願的人吧！'
  },

  guestbook: {
    title: '留言板',
    nicknamePlaceholder: '暱稱',
    emailPlaceholder: '郵箱',
    contentPlaceholder: '留下你的足跡與心情，也歡迎在歌曲下與我聊聊',
    publish: '發佈留言',
    viewCard: '卡片',
    viewList: '列表',
    reply: '回覆',
    replyNicknamePlaceholder: '暱稱',
    replyEmailPlaceholder: '郵箱',
    replyContentPlaceholder: '回覆內容',
    replySubmit: '提交回覆',
    more: '更多',
    empty: '還沒有留言，來做第一個留言的人吧！',
    totalMessages: '共 {n} 則留言',
    prev: '上一頁',
    next: '下一頁',
    first: '首頁',
    last: '尾頁',
    required: '暱稱、郵箱與內容均需填寫完整',
    invalidEmail: '請輸入正確的郵箱地址',
    publishSuccess: '留言已提交，等待審核'
  },

  errorMessages: {
    generic: '操作失敗，請稍後重試',
    loadFailed: '載入失敗，請重新整理頁面',
    rateLimited: '操作太頻繁，請稍後再試'
  },

  // 故事動態文字：text1 = 第一行，text3 = 第二行（高亮填充）· story texts: text1 = line 1, text3 = line 2 (highlight)
  stories: {
    text1: ['說真的，', '一抹藍，', '爭朝夕，'],
    text3: [
      '似有若無的坦蕩，強迫我們成長。',
      '路上的腳印，永遠不會停歇。',
      '抬頭仰望的世界，是不是難以到達？'
    ]
  }
}
