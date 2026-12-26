/**
 * 粵語 UI 文案（vue-i18n message） · Cantonese UI messages
 * @description 以繁體文案為底稿，界面文案改為粵語書面口語；鍵結構 / 佔位符 / 陣列長度與其他語言一致。
 */

export default {
  pageTitle: 'Layicr演唱會足跡',
  bgMusic: 'music/bgm_cn.mp3', // 解析到 public/music/ 下（背景音樂源）· resolved under public/music/ (BGM source)
  profileLabel: '我個名係:',
  profileSubtitle: '呢個係我哋嘅演唱會，都係你嘅故事。',

  concertsLabel: '場次',
  artistsLabel: '藝人',
  citiesLabel: '城市',
  footerText: '', // 故意留空：頁腳品牌區唔顯示文字 · intentionally empty (footer brand shows no text)

  siteName: 'Layicr',
  modalTitle: '演唱會城市',
  ticketModalTitle: '演唱會足跡',
  ticketModalSearchPlaceholder: '搵演唱會...',
  ticketModalEmpty: '冇符合嘅演唱會',
  rolesPrefix: '→   ',

  roles: {
    declaration: '宣言？   xuān yán？',
    concertsLabel: '演唱會',
    citiesLabel: '城市'
  },

  buttons: {
    songlist: '睇歌單',
    watchVideo: '睇片',
    openVideo: '打開影片',
    like: '讚好',
    unlike: '取消讚好',
    hot: '熱門演唱會（讚好頭三）'
  },

  tooltips: {
    musicToggle: '播放/暫停背景音樂',
    universe: '去我嘅宇宙',
    feedback: '回報問題',
    backToTop: '返去頂部'
  },

  status: {
    loading: '載入緊...'
  },

  /** 書冊載入頁文案 · Book-style loading screen copy（粵語） */
  loadingBook: {
    brand: 'LAYICR',
    brandTail: '演唱會足跡',
    cvTitle: '演唱會足跡',
    cvEn: 'Live Archive · {from}—{to}',
    cvHint: '而家揭開第一頁',
    cvCount: '{count} 場演出 / {cities} 座城市',
    tocKicker: 'Contents',
    tocTitle: 'Concert Archive',
    tocSub: '{from} — {to} · 共 {count} 場演出',
    labelNo: 'No.',
    labelDate: '日期',
    labelCity: '城市',
    labelVenue: '場館',
    labelContents: '目錄',
    binding: '而家裝訂緊書冊…',
    turning: '而家翻緊 · {a}「{n}」',
    closed: '書冊已經合埋',
    enter: '歡迎返嚟，{count} 場演出已經準備好'
  },

  songlist: {
    totalSongs: '共 {count} 首歌',
    searchPlaceholder: '搵歌...'
  },

  feedback: {
    urlTitle: '[問題回報]',
    urlBody: '問題描述：\n\n請喺呢度詳細描述你遇到嘅問題...'
  },

  cityList: {
    concertsPrefix: '舉辦演唱會：',
    concertsSuffix: '場'
  },

  /** 足跡地圖彈窗（城市彈窗第一層）· Tour map modal (first layer of the city popup) */
  tourMap: {
    kicker: 'Live Tour Map · 現場足跡',
    title: '我嘅演唱會足跡',
    subtitle: 'My Live Journey',
    statsShows: '已點亮 {shows} 場 · {cities} 城',
    station: '{idx}/{total} 站',
    allLit: '全部點亮',
    ticketKicker: '我嘅演唱會足跡 · {artist}',
    ticketVert: '紀念票根',
    ticketStamp: '我在場',
    stationSuffix: '站',
    prev: '上一站',
    next: '下一站',
    play: '播放',
    pause: '暫停',
    cityList: '城市列表',
    cityListSub: '共 {cities} 座城市 · {shows} 場演唱會',
    backToMap: '返去足跡地圖',
    located: '已定位到「{city}」站',
    close: '閂',
    empty: '暫時未有演唱會數據'
  },

  /** 頁頭全域搜尋 · header global search */
  globalSearch: {
    placeholder: '搵演唱會 / 藝人 / 城市...',
    empty: '冇符合嘅演唱會',
    viewAll: '睇晒全部 {n} 場結果',
    clear: '清空搜尋',
    members: '樂隊成員：'
  },

  artistModal: {
    title: '藝人檔案',
    kicker: 'ARCHIVE',
    searchPlaceholder: '搵藝人...',
    allYears: '全部年份',
    monthSuffix: '月',
    yearFilterLabel: '年份篩選',
    closeLabel: '閂藝人檔案',
    empty: '冇符合嘅藝人'
  },

  wishWall: {
    title: '許願牆',
    countPrefix: '已有 ',
    countSuffix: ' 個心願',
    emptyMessage: '仲未有人許願，嚟做第一個許願嘅人啦！'
  },

  guestbook: {
    title: '留言板',
    nicknamePlaceholder: '暱稱',
    emailPlaceholder: '電郵',
    contentPlaceholder: '留低你嘅足跡同心情，都歡迎喺歌曲下面同我傾偈',
    publish: '發佈留言',
    viewCard: '卡片',
    viewList: '列表',
    reply: '回覆',
    replyNicknamePlaceholder: '暱稱',
    replyEmailPlaceholder: '電郵',
    replyContentPlaceholder: '回覆內容',
    replySubmit: '提交回覆',
    more: '更多',
    empty: '仲未有人留言，嚟做第一個留言嘅人啦！',
    totalMessages: '共 {n} 則留言',
    prev: '上一頁',
    next: '下一頁',
    first: '首頁',
    last: '尾頁',
    required: '暱稱、電郵同內容都要填齊',
    invalidEmail: '請輸入正確嘅電郵地址',
    publishSuccess: '留言已提交，等緊審核'
  },

  errorMessages: {
    generic: '操作失敗，請遲啲再試',
    loadFailed: '載入失敗，請重新整理頁面',
    rateLimited: '操作太頻密，請遲啲再試'
  },

  // 故事動態文字：text1 = 第一行，text3 = 第二行（高亮填充）· story texts: text1 = line 1, text3 = line 2 (highlight)
  stories: {
    text1: ['講真，', '一抹藍，', '爭朝夕，'],
    text3: [
      '似有若無嘅坦蕩，逼住我哋成長。',
      '路上嘅腳印，永遠唔會停低。',
      '抬頭望到嘅世界，係咪好難先到達？'
    ]
  }
}
