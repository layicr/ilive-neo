/**
 * 中文 UI 文案（vue-i18n message） · Chinese UI messages
 * @description 从原 app/locales/zh.ts 迁移为 vue-i18n 默认导出；仅含静态 UI 文案，演唱会/城市/许愿数据由 API 提供。
 */

export default {
  pageTitle: 'Layicr演唱会足迹',
  bgMusic: 'music/bgm_cn.mp3', // 解析到 public/music/ 下（背景音乐源）· resolved under public/music/
  profileLabel: '我的名字是:',
  profileSubtitle: '这是我们的演唱会，也是你的故事。',

  concertsLabel: '场次',
  artistsLabel: '艺人',
  citiesLabel: '城市',
  footerText: '', // 故意留空：页脚品牌区不显示文字

  siteName: 'Layicr',
  modalTitle: '演唱会城市',
  ticketModalTitle: '演唱会足迹',
  ticketModalSearchPlaceholder: '搜索演唱会...',
  ticketModalEmpty: '没有匹配的演唱会',
  rolesPrefix: '→   ',

  roles: {
    declaration: '宣言？   xuān yán？',
    concertsLabel: '演唱会',
    citiesLabel: '城市'
  },

  buttons: {
    songlist: '查看歌单',
    watchVideo: '观看视频',
    openVideo: '打开视频',
    like: '点赞',
    unlike: '取消点赞',
    hot: '热门演唱会（点赞前三）'
  },

  tooltips: {
    musicToggle: '播放/暂停背景音乐',
    universe: '前往我的宇宙',
    feedback: '反馈问题',
    backToTop: '返回顶部'
  },

  status: {
    loading: '加载中...'
  },

  /**
   * 书册加载页文案 · Book-style loading screen
   * @description {count} / {cities} / {from} / {to} 由真实演唱会数据注入；{a} / {n} 为当前翻阅的艺人与演出名。
   */
  loadingBook: {
    brand: 'LAYICR',
    brandTail: '演唱会足迹',
    cvTitle: '演唱会足迹',
    cvEn: 'Live Archive · {from}—{to}',
    cvHint: '正在翻开第一页',
    cvCount: '{count} 场演出 / {cities} 座城市',
    tocKicker: 'Contents',
    tocTitle: 'Concert Archive',
    tocSub: '{from} — {to} · 共 {count} 场演出',
    labelNo: 'No.',
    labelDate: '日期',
    labelCity: '城市',
    labelVenue: '场馆',
    labelContents: '目录',
    binding: '正在装订书册…',
    turning: '正在翻阅 · {a}「{n}」',
    closed: '书册已合上',
    enter: '欢迎回来，{count} 场演出已就绪'
  },

  songlist: {
    totalSongs: '共 {count} 首歌曲',
    searchPlaceholder: '搜索歌曲...'
  },

  feedback: {
    urlTitle: '[问题反馈]',
    urlBody: '问题描述：\n\n请在此处详细描述您遇到的问题...'
  },

  cityList: {
    concertsPrefix: '举办演唱会：',
    concertsSuffix: '场'
  },

  /** 足迹地图弹窗（城市弹窗第一层）· Tour map modal (first layer of the city popup) */
  tourMap: {
    kicker: 'Live Tour Map · 现场足迹',
    title: '我的演唱会足迹',
    subtitle: 'My Live Journey',
    statsShows: '已点亮 {shows} 场 · {cities} 城',
    station: '{idx}/{total} 站',
    allLit: '全部点亮',
    ticketKicker: '我的演唱会足迹 · {artist}',
    ticketVert: '纪念票根',
    ticketStamp: '我在场',
    stationSuffix: '站',
    prev: '上一站',
    next: '下一站',
    play: '播放',
    pause: '暂停',
    cityList: '城市列表',
    cityListSub: '共 {cities} 座城市 · {shows} 场演唱会',
    backToMap: '返回足迹地图',
    located: '已定位到「{city}」站',
    close: '关闭',
    empty: '暂无演唱会数据'
  },

  /** 页头全局搜索 · header global search */
  globalSearch: {
    placeholder: '搜索演唱会 / 艺人 / 城市...',
    empty: '没有匹配的演唱会',
    viewAll: '查看全部 {n} 场结果',
    clear: '清空搜索',
    members: '乐队成员：'
  },

  artistModal: {
    title: '艺人档案',
    kicker: 'ARCHIVE',
    searchPlaceholder: '搜索艺人...',
    allYears: '全部年份',
    monthSuffix: '月',
    yearFilterLabel: '年份筛选',
    closeLabel: '关闭艺人档案',
    empty: '没有匹配的艺人'
  },

  wishWall: {
    title: '许愿墙',
    countPrefix: '已有 ',
    countSuffix: ' 个心愿',
    emptyMessage: '还没有人许愿，来做第一个许愿的人吧！'
  },

  guestbook: {
    title: '留言板',
    nicknamePlaceholder: '昵称',
    emailPlaceholder: '邮箱',
    contentPlaceholder: '留下你的足迹与心情，也欢迎在歌曲下与我聊聊',
    publish: '发布留言',
    viewCard: '卡片',
    viewList: '列表',
    reply: '回复',
    replyNicknamePlaceholder: '昵称',
    replyEmailPlaceholder: '邮箱',
    replyContentPlaceholder: '回复内容',
    replySubmit: '提交回复',
    more: '更多',
    empty: '还没有留言，来做第一个留言的人吧！',
    totalMessages: '共 {n} 条留言',
    prev: '上一页',
    next: '下一页',
    first: '首页',
    last: '尾页',
    required: '昵称、邮箱与内容均需填写完整',
    invalidEmail: '请输入正确的邮箱地址',
    publishSuccess: '留言已提交，等待审核'
  },

  errorMessages: {
    generic: '操作失败，请稍后重试',
    loadFailed: '加载失败，请刷新页面',
    rateLimited: '操作太频繁，请稍后再试'
  },

  // 故事动态文本：text1 = 第一行，text3 = 第二行（高亮填充）· story texts: text1 = line 1, text3 = line 2 (highlight)
  stories: {
    text1: ['说真的，', '一抹蓝，', '争朝夕，'],
    text3: [
      '似有若无的坦荡，强迫我们成长。',
      '路上的脚印，永远不会停歇。',
      '抬头仰望的世界，是不是难以到达？'
    ]
  }
}
