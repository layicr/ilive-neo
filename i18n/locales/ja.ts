/**
 * 日本語 UI 文案（vue-i18n message） · Japanese UI messages
 * @description 静态 UI 文案，键结构与 zh-CN.ts / zh-Hant.ts / en.ts / zh-HK.ts / ko.ts 保持一致。
 */

export default {
  pageTitle: 'Layicr コンサートの足跡',
  bgMusic: 'music/bgm_en.mp3', // 解析到 public/music/ 下（背景音乐源）· resolved under public/music/ (BGM source)
  profileLabel: '私の名前は：',
  profileSubtitle: 'これは私たちのライブであり、あなたの物語でもあります。',

  concertsLabel: '公演',
  artistsLabel: 'アーティスト',
  citiesLabel: '都市',
  footerText: '', // 故意留空：页脚品牌区不显示文字 · intentionally empty (footer brand shows no text)

  siteName: 'Layicr',
  modalTitle: 'ツアー都市',
  ticketModalTitle: 'コンサートの足跡',
  ticketModalSearchPlaceholder: 'コンサートを検索...',
  ticketModalEmpty: '該当するコンサートがありません',
  rolesPrefix: '→   ',

  roles: {
    declaration: '参加宣言？',
    concertsLabel: '公演',
    citiesLabel: '都市'
  },

  buttons: {
    songlist: 'セットリストを見る',
    watchVideo: '動画を見る',
    openVideo: '動画を開く',
    like: 'いいね',
    unlike: 'いいねを取り消す',
    hot: '人気公演（いいね数トップ3）'
  },

  tooltips: {
    musicToggle: 'BGMを再生／一時停止',
    universe: '私の世界を訪ねる',
    feedback: '問題を報告',
    backToTop: 'ページ上部へ'
  },

  status: {
    loading: '読み込み中...'
  },

  /** 书册加载页文案 · Book-style loading screen copy（日本語） */
  loadingBook: {
    brand: 'LAYICR',
    brandTail: 'Live Archive',
    cvTitle: 'LIVE ARCHIVE',
    cvEn: 'コンサートの足跡 · {from}—{to}',
    cvHint: '最初のページをめくっています',
    cvCount: '{count} 公演 / {cities} 都市',
    tocKicker: '目次',
    tocTitle: 'コンサート記録',
    tocSub: '{from} — {to} · {count} 公演',
    labelNo: 'No.',
    labelDate: '日付',
    labelCity: '都市',
    labelVenue: '会場',
    labelContents: '内容',
    binding: 'アルバムを製本しています…',
    turning: 'ページをめくっています · {a} — {n}',
    closed: 'アルバムを閉じました',
    enter: 'おかえりなさい · {count} 公演の記録をご用意しました'
  },

  songlist: {
    totalSongs: '全 {count} 曲',
    searchPlaceholder: '曲を検索...'
  },

  feedback: {
    urlTitle: '[バグ報告]',
    urlBody: '内容：\n\n発生した問題について詳しくご記入ください...'
  },

  cityList: {
    concertsPrefix: '公演：',
    concertsSuffix: ''
  },

  /** 足迹地图弹窗（第一层）· Tour map modal (first layer of the city popup) */
  tourMap: {
    kicker: 'ライブツアーマップ · 現地の足跡',
    title: '私のコンサートジャーニー',
    subtitle: '私のライブの旅',
    statsShows: '{shows} 公演 · {cities} 都市を点灯',
    station: '{idx}/{total} 駅',
    allLit: '全駅点灯',
    ticketKicker: '私のコンサートの足跡 · {artist}',
    ticketVert: '記念チケット',
    ticketStamp: 'I WAS THERE',
    stationSuffix: '駅',
    prev: '前へ',
    next: '次へ',
    play: '再生',
    pause: '一時停止',
    cityList: '都市一覧',
    cityListSub: '全 {cities} 都市 · {shows} 公演',
    backToMap: '← ツアーマップへ戻る',
    located: '「{city}」駅に移動しました',
    close: '閉じる',
    empty: '公演データがまだありません'
  },

  /** 页头全局搜索 · Header global search */
  globalSearch: {
    placeholder: 'コンサート・アーティスト・都市を検索...',
    empty: '該当するコンサートがありません',
    viewAll: 'すべての {n} 件を表示',
    clear: '検索をクリア',
    members: 'バンドメンバー：'
  },

  artistModal: {
    title: 'アーティスト記録',
    kicker: 'ARCHIVE',
    searchPlaceholder: 'アーティストを検索...',
    allYears: '全ての年',
    monthSuffix: '月',
    yearFilterLabel: '年で絞り込む',
    closeLabel: 'アーティスト記録を閉じる',
    empty: '該当するアーティストがいません'
  },

  wishWall: {
    title: '願いの壁',
    countPrefix: '合計：',
    countSuffix: ' 件',
    emptyMessage: 'まだ願いがありません。最初の願いを込めましょう！'
  },

  guestbook: {
    title: 'ゲストブック',
    nicknamePlaceholder: 'ニックネーム',
    emailPlaceholder: 'メールアドレス',
    contentPlaceholder: 'ここに足跡と気持ちを残してください。曲についておしゃべりも歓迎です',
    publish: 'メッセージを投稿',
    viewCard: 'カード',
    viewList: '一覧',
    reply: '返信',
    replyNicknamePlaceholder: 'ニックネーム',
    replyEmailPlaceholder: 'メールアドレス',
    replyContentPlaceholder: '返信内容',
    replySubmit: '返信を送信',
    more: 'もっと見る',
    empty: 'まだメッセージがありません。最初の一言を残しましょう！',
    totalMessages: '全 {n} 件',
    prev: '前へ',
    next: '次へ',
    first: '最初へ',
    last: '最後へ',
    required: 'ニックネーム・メールアドレス・本文はすべて必須です',
    invalidEmail: '有効なメールアドレスを入力してください',
    publishSuccess: 'メッセージを送信しました。審査待ちです'
  },

  errorMessages: {
    generic: '操作に失敗しました。後でもう一度お試しください',
    loadFailed: '読み込みに失敗しました。ページを更新してください',
    rateLimited: 'リクエストが多すぎます。後でもう一度お試しください'
  },

  // 故事动态文本：text1 = 第一行，text3 = 第二行（高亮填充）· story texts
  stories: {
    text1: ['正直に言うと、', 'ほんのりとした青、', '今を生きる、'],
    text3: [
      'つかみどころのない素直さが、私たちを成長させてくれる。',
      '道の上の足跡は、決して途切れない。',
      '見上げているあの世界、本当に届きにくいのだろうか？'
    ]
  }
}
