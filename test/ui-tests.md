# UI 测试用例（浏览器手动回归）

> 覆盖首页全部功能模块。前置条件：`npm run dev` 已启动，数据库已就绪（统计卡片显示真实值，以 `/api/data` 的 `stats` 为准）。

## 1. 首屏与数据加载

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-001 首屏无闪屏 | 刷新首页，观察统计卡片区 | SSR 预取生效，统计卡片直接显示真实数字，不出现「Loading...」停留 |
| UI-002 统计卡片数值 | 查看页头统计区 | 与 `/api/data` 的 `stats` 一致：`totalConcerts` / `totalArtists`（歌手 + 团队成员并集去重）/ `totalCities`；数值以当前库为准，不硬编码 |
| UI-003 页面标题 | 查看浏览器标签页 | 标题与描述随语言显示对应文案（zh-CN / zh-Hant / en / zh-HK / ja / ko 六套；zh-CN 默认无前缀） |

## 2. 时间轴

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-004 时间轴渲染 | 滚动到时间轴区 | 每场演唱会按日期倒序排列，含海报、主题、城市信息 |
| UI-005 时间轴渐显 | 刷新页面观察 | 卡片逐个淡入（gsap 渐显），数据就绪后自动触发 |

## 3. 统计与角色列表

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-006 角色列表 | 查看宣言/演唱会数/城市数列表 | 桌面端默认布局正常；移动端（≤768px）列表项居左对齐 |

## 4. 城市列表模态框

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-007 打开城市模态框 | 点击「城市」入口，再按 `Esc` | 模态框弹出（`.city-modal.active`），标题随语言更新，列出城市及各自场次数；按 `Esc` 后关闭 |
| UI-008 城市多语言 | 切换语言后重开模态框 | 城市名与标题文案跟随语言切换 |
| UI-009 关闭模态框 | 点击关闭/遮罩/按 Esc | 模态框关闭，body 滚动恢复 |

## 5. 许愿墙

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-010 许愿墙渲染 | 滚动到许愿墙区 | 卡片白底圆角、顶部三色渐变条、网格布局，数量与数据库一致（21 条） |
| UI-011 点赞 | 点击某卡片点赞区 | liked 状态切换、计数 ±1 |
| UI-012 许愿时间 | 查看卡片时间戳 | 按相对时间显示（刚刚/N 分钟前…），语言切换后文案跟随 |

## 6. 票根模态框

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-013 打开票根 | 点击页头统计区的「场次」卡片（`.stat-card.total`），再按 `Esc` | 模态框出现 `.ticket-modal.active`；标题为「演唱会票根展示」；以多列网格（**虚拟滚动**）展示全部演唱会的票根卡片（海报缩略图 + 艺人 / 场次名 / 日期 / 场馆 / 座位票价），内容为真实数据；按 `Esc` 后关闭 |
| UI-014 票根标题 | 切换语言后重新打开 | 票根标题随语言更新 |
| UI-057 票根虚拟滚动渲染 | 打开票根模态框 | `.ticket-card` 正常渲染且内容非空（艺人文字不为空）；防止 `count` 误传函数导致 `RangeError`、列表空白的回归（已由 e2e `ticket-modal.spec.ts` 守护） |
| UI-058 海报缩略图加载 | 打开票根模态框 | 卡片海报 `<img>` 真实加载（`naturalWidth>0`，非破图），URL 使用 `_thumb.jpg` 缩略图、缺失时回退原图；**不使用** `loading="lazy"`（避免 `.ticket-modal` 默认 `display:none` → 打开切换下不触发加载） |
| UI-059 行间距无重叠 | 打开票根模态框 | 相邻 `.ticket-virtual-row` 之间为正的上下间距（无重叠）；防止固定 `estimateSize` 行重叠的回归；间距由虚拟器 `gap` 选项（`ROW_GAP`）统一控制 |
| UI-070 票根搜索 | 打开票根模态框，在搜索框输入艺人 / 演唱会名 / 日期 / 地点关键词 | 票根卡片按关键词实时过滤；无匹配时显示空结果提示；清空关键词后恢复全部票根 |

## 7. 歌单模态框

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-015 打开歌单 | 点击某场演唱会「歌单」入口 | 模态框含标题、副标题与按行虚拟滚动的歌单列表（`.songlist-virtual-row`） |
| UI-016 搜索过滤 | 在搜索框输入关键词 | 输入后 150ms 防抖再过滤，窗口内保留旧结果；空结果有提示、清空后恢复 |
| UI-017 歌单链接 | 点击歌单项链接 | 链接在新窗口打开有效页面；`javascript:` 等伪协议被白名单过滤，不渲染播放按钮 |
| UI-071 歌单虚拟滚动 | 打开曲目较多的歌单并滚动 | DOM 中只保留视口附近 `.songlist-virtual-row`，滚动时行内容随虚拟窗口更新 |

## 8. 3D 专辑轮播

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-018 专辑轮播显示 | 查看专辑展示区 | 正面大卡 + 周围小卡环绕，入场动画仅播放一次（不卡 opacity:0） |
| UI-019 切换专辑 | 点击左右或键盘方向键 | 选中专辑切换，卡片 transform/CSS 过渡平滑 |
| UI-020 多语言切换后仍显示 | 切换语言 | 轮播不消失、不重复播放入场动画，文案随语言更新 |

## 9. 图片画廊

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-021 打开画廊 | 点击演唱会现场照片 | 画廊模态框打开并显示当前图 |
| UI-022 键盘导航 | 按 ← / → / Esc | 前后切换图片、Esc 关闭；缩略图加载失败自动降级原图 |

## 10. 视频模态框

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-023 打开视频 | 点击某场演唱会视频入口 | 模态框内播放 B 站视频（链接按原版拼接） |

## 11. 多语言切换

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-024 全站切换 | 依次切换到 zh-Hant / en / zh-HK | 页脚、模态框标题、票根标题、角色列表、许愿墙、专辑文案等全部随语言切换；URL 前缀随语言变化（`/zh-Hant`、`/en`、`/zh-HK`，zh-CN 无前缀）；无需重新请求（零请求） |
| UI-025 音乐源切换 | 切换语言 | 背景音乐源随语言切换 |
| UI-025b 直达链接 | 直接访问 `/zh-Hant`、`/en`、`/zh-HK` | 首屏即以目标语言 SSR 渲染（文案与 `<html lang>` 一致），无需手动切换 |

## 12. 背景音乐

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-026 初始加载 | 打开页面 | 背景音乐自动初始化（浏览器允许情况下） |
| UI-027 播放/暂停 | 点击音乐按钮 | 图标在 `fa-pause` / `fa-music` 间切换，音量波动条随播放状态动效 |

## 13. 其他交互

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-028 返回顶部 | 滚动页面后点击返回顶部按钮 | 按钮仅在滚动后可见（可见性绑定），点击平滑回到顶部 |
| UI-029 友情链接 | 查看友链区 | 友链列表渲染正常，链接安全有效（`isValidUrl` 白名单） |
| UI-030 错误 Toast | 断开 API 后触发操作（或注入错误） | 页面底部弹出红色 Toast，`CONFIG.TOAST_DURATION` 后自动消失；错误日志写入 localStorage `errorLogs`（最多 50 条） |
| UI-031 模态框滚动锁定 | 依次打开各模态框 | 模态框打开时 body 滚动锁定，关闭后恢复 |

## 14. API 接口

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-032 聚合数据 | `GET /api/data` | 返回 `{ concerts, cities, wishes, stats }`，全部双语结构 |
| UI-033 单场详情 | `GET /api/concerts/:id`（如 1） | 返回双语详情（tags/images/songlist），字段为 `{zh,en}` |
| UI-034 404 | `GET /api/concerts/99999` | 返回 404 + 错误信息 |
| UI-035 参数校验 | `GET /api/concerts/abc` | 返回 400 + 错误信息 |

## 15. 多语言 SEO / PWA

> 可自动化：`node verify-seo.mjs`（根目录脚本，自动依次探测 `:3000`、`:3001`，逐语言抓取 SSR head 并打印 lang / title / og:locale / hreflang）。

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-036 hreflang 完整性 | 查看 `/`、`/zh-Hant`、`/en`、`/zh-HK`、`/ja`、`/ko` 的 `<head>` | 每个页面均输出 6 语言 hreflang（`zh-CN` / `zh-Hant` / `en` / `zh-HK` / `ja` / `ko`）+ `x-default`，且默认语言 `zh-CN` 的 href 为 `https://ilive.lyc.la/`（无 `/zh` 前缀） |
| UI-037 html lang / og:locale | 查看各语言页面 head | `<html lang>` 依次为 `zh-CN` / `zh-Hant` / `en` / `zh-HK` / `ja` / `ko`；`og:locale` 为 `zh_CN` / `zh_Hant` / `en` / `zh_HK` / `ja` / `ko`，`og:locale:alternate` 列出其余 5 种语言 |
| UI-038 无重复 meta | 查看 head 源码 | title / description / keywords / og:title / og:description / twitter:title / twitter:description 各仅一份（由页面级 `useSeoMeta` 输出），`nuxt.config.ts` 不再硬编码中文文案 |
| UI-039 PWA manifest | `GET /manifest.webmanifest` | `name` = `Layicr Concert Journey`、`short_name` = `Layicr`（与语言无关的品牌名） |
| UI-040 描述随语言 | 对比 `/` 与 `/en` 的 `description` | 中文页为中文文案、英文页为英文文案；描述中的艺人串使用该语言的分隔符（中/繁用「、」，英用「, 」） |
| UI-041 canonical 语言前缀 | 查看 `/`、`/zh-Hant`、`/en`、`/zh-HK`、`/ja`、`/ko` 的 `<link rel="canonical">` | 默认语言为 `https://ilive.lyc.la/`，其余为 `https://ilive.lyc.la/<code>`；各语言 canonical 互不相同（`nuxt.config.ts` 不再硬编码单条 canonical） |
| UI-042 SEO 文案来自 DB | 修改 `site_seo_i18n` 中 `site_title` 某语言的值后刷新对应语言页 | 页面 `<title>` / `description` / `keywords` 显示 DB 中的值（即 `/api/data` 的 `seo.i18n`），6 语言各自独立（标题 / 关键词粤语与繁体同值，描述 6 语各异） |
| UI-043 DB 缺失回退 | 清空 `site_settings` / `site_seo_i18n`（或断开 DB）后访问各语言页 | 页面仍输出非空 title / description / keywords（回退到代码默认值与 i18n message），SSR 不报错、`/api/data` 有值则可正常返回 |
| UI-044 无重复 meta（DB 接入后） | 查看 head 源码 | canonical / hreflang / og:image / description / keywords / twitter:site / author / robots 各仅一份，不因 DB 与代码回退并存而重复输出 |

## 16. 演唱会点赞与热度标记

> 可自动化：`GET /api/data` 的 `concerts[].likes/liked`、`POST /api/like`（body `{ id }`）。

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-045 点赞 | 点击任意演唱会卡片按钮区（「查看歌单」左侧）的爱心 | 爱心由空心变实心红色，下方计数 +1；`POST /api/like` 返回 `{ id, likes: n+1, liked: true }` |
| UI-046 取消点赞 | 再次点击同一爱心 | 爱心恢复空心，计数 -1，回到点击前的数值（可反复切换） |
| UI-047 点赞持久化与去重 | 点赞后刷新页面 | 该场 `liked=true` 且 `likes` 与操作后一致；同一 IP 重复点击不叠加（`concert_likes` 按 `(concert_id, ip)` 唯一） |
| UI-048 热度标记 | 让点赞数排前三的演唱会 | 歌手名（`.concert-artist`）后紧跟 `fa-fire` 火图标（同一行、脉冲发光 + 提示「热门演唱会」）；点赞数为 0 的场次不出现；并列第三名同时显示；不足三场时有几场显示几场 |

## 17. 留言板

> 可自动化：`test/e2e/guestbook.spec.ts`（`GET /api/guestbook`、`POST /api/guestbook`、`POST /api/guestbook/reply`）。

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-049 留言板渲染 | 滚动到留言板区 | 标题「✨ 留言板」为蓝紫→橙渐变文字且左对齐；主留言按时间倒序，展示昵称 / 时间 / 浏览器 / 系统 |
| UI-050 发布留言 | 填写昵称 / 邮箱 / 内容后点「发布留言」 | 提交成功后表单下方显示「留言已提交，等待审核」提示，回到第 1 页；服务端写入 `is_approved=0`（待审核），新留言不在公开列表中立即显示 |
| UI-051 邮箱校验（主表单） | 邮箱留空或格式非法后提交 | 表单下方显示站内错误提示（「请输入正确的邮箱地址」），不弹浏览器原生气泡（表单已 `novalidate`），不发请求 |
| UI-052 回复折叠 | 展开某条留言的回复区 | 回复 > 3 条时默认仅显示 3 条并在下方出现「更多」；≤ 3 条时全部显示且无「更多」；无回复时不渲染回复区 |
| UI-053 「更多」分页 | 连续点击「更多」 | 每次追加 10 条（3 → 13 → 23 …）；未显示完时按钮常驻，全部展开后自动消失 |
| UI-054 回复表单 | 点击「回复」 | 展开表单含昵称 / 邮箱 / 内容三个输入；邮箱格式非法时显示站内提示并前端拦截；提交成功后新回复待审核，不立即显示 |
| UI-055 回复表情 | 点击回复表单的 😊 按钮 | 表情面板展开，点击表情插入到回复内容；再次点击按钮收起（与主留言表情面板互不串扰） |
| UI-056 UGC 文本安全 | 留言 / 回复内容含 `<script>` / `onerror` 载荷 | 以纯文本字面渲染，不生成脚本 / 图片元素、不执行 |

---

## 18. 书册加载页与慢网首屏（2026-11-07 新增）

> 可自动化：`test/e2e/book-loader.spec.ts`（7 例）、`test/e2e/slow-network.spec.ts`（3 例），均由 `chromium-desktop` 执行。
> 生产库 19 场；E2E fixture 库为 4 场，目录行数按 `/api/data` 实际数量断言，不硬编码 19。

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-060 六语加载页 | 分别直达 `/`、`/zh-Hant`、`/en`、`/zh-HK`、`/ja`、`/ko` | 品牌小字随语言显示「演唱会足迹 / 演唱會足跡 / Live Archive / 演唱會足跡 / Live Archive / Live Archive」；封面与目录同样本地化（ja 目录「目次 / コンサート記録」、ko「목차 / 콘서트 기록」） |
| UI-061 目录与年份 | 观察左页目录 | 列出全部演唱会，每行日期含 4 位年份（如 `2026.10.31`）；底部无 `tocFoot` 文字 |
| UI-062 纯自动 | 观察加载页控件 | 无任何按钮 / 跳过提示；保留顶部品牌小字与底部进度条 |
| UI-063 主题首句 | 观察右页引文 | 引文为该场演唱会当前语言主题的第一句话（无标点短主题取整段），且不跨段 |
| UI-064 淡出显示首页 | 等待数据就绪 | 加载页至少展示 11 秒（>10s）；数据就绪且过最短窗口后淡出，`#loader` 从 DOM 移除，首页面与统计卡片可见；SPA 语言切换不重播遮罩 |
| UI-065 移动端书册 | 393×851 视口打开 | 左页目录隐藏、迷你目录显示，书册为单页，进度条与封面正常 |
| UI-066 20 KB/s 慢网 | CDP 限速 20 KB/s / 500ms 后刷新 | 遮罩随 SSR 内联关键 CSS 立即成为 fixed 全屏；水合成功前不被 15s CSS 兜底提前隐藏；恢复带宽后正常淡出，无站点自身未捕获异常 |
| UI-067 首屏关键路径 | 查看 SSR HTML head | 字体与图标 CSS 不在 `<head>` 的渲染阻塞样式表中；`noscript` 兜底规则用 `<style>` 包裹 |
| UI-068 HTML 压缩语义 | 带 `Accept-Encoding: br` 请求首页与不存在的路径；再用响应 ETag 带 `If-None-Match` 重请求 | 首页 200 且 `content-encoding: br`、正文可解压、`Vary` 含 `Accept-Encoding`、带强 `ETag` 且 `Cache-Control` 含 `private`；`If-None-Match` 命中返回 304、body 为空、无 `content-encoding`；404 错误页保持明文；`br;q=0` 时首页不压缩 |
| UI-069 桌面目录标题宽度 | 1440×900 打开首页，观察加载页左页目录中较长的演唱会名称 | `.bk-a` 的 `max-width` 为 300px；较长标题完整显示（`scrollWidth <= clientWidth`），不再被省略号截断 |

## 19. 艺人档案弹窗（2026-12-08 新增）

> 入口：页头统计区的「艺人」卡片（`.stat-card.artists`）。可自动化：`test/e2e/ue-interaction.spec.ts`（桌面）与 `test/e2e/mobile-responsive.spec.ts`（Pixel 5）。

| 用例 | 步骤 | 预期结果 |
|------|------|----------|
| UI-072 打开与档案头栏 | 点击「艺人」卡片 | `.artist-modal.active` 出现；标题为「艺人档案」，`ARCHIVE` 小字可见；**不显示**副标题「按演唱会时间倒序 · 场内歌手与团队已去重」 |
| UI-073 时间轴内容 | 查看右侧列表 | 每场演唱会一行（`.artist-timeline-row`），按日期倒序；左侧大号日期数字 + 月份；艺人名为「歌手 + 团队」场内去重后用 `·` 分隔；行为轻量分隔线，不做卡片堆叠 |
| UI-074 年份筛选 | 点击左侧年份按钮，再点「全部年份」 | 列表只保留该年份演唱会且仍按日期倒序；按钮显示各年份场次数；「全部年份」恢复所有行；当前年份高亮 |
| UI-075 搜索过滤 | 在搜索框输入艺人关键词 / 不存在的关键词 / 清空 | 只保留名字命中的演唱会行；无匹配显示空态文案；清空恢复全部行；搜索与年份筛选可叠加 |
| UI-076 移动端适配 | ≤768px 视口打开弹窗 | 左侧年份栏转为顶部横向滚动胶囊，搜索框与关闭按钮可用；行内日期/名字/副标题不溢出视口；关闭后弹窗隐藏 |
| UI-077 行内视频入口 | 查看有 `video_url_i18n` 的演唱会行，点击图标 | 时间（无时间时日期）后显示 28px 圆形视频图标按钮、按钮内无文字；无链接的场次不显示；点击在新标签页打开该视频外链（`noopener noreferrer`） |

## 最近回归记录

- 2026-08-22：SSR 修复后全量回归 —— 首屏 200 无 DOMParser 报错、`/api/data` 与详情接口双语正常、404/400 正常。（[ ] 其余用例待逐项勾选）
- 2026-08-22（二次）：构建产物 server 自动化验收（HTTP 抓取 + API 比对）——
  - [x] UI-001 首屏 SSR：HTTP 200，HTML 直接含 14/12/9 真实统计数字，无 `Loading` 停留
  - [x] UI-002 统计卡片：与 `/api/data` 的 `stats` 一致（14 演唱会 / 12 歌手 / 9 城市）
  - [x] UI-003 页面标题：`layicr - 演唱会足迹`（中文默认）
  - [x] UI-024 双语：首屏 HTML 含英文文案 `Mayday`/`Concert`，`highlight-fill` 故事区已 SSR 渲染（点击切换零请求由 composable 保证）
  - [x] UI-032 聚合数据：`GET /api/data` 返回 `{concerts(14),cities(9),wishes(21),stats}`，结构含双语 `artist:{zh,en}`
  - [x] UI-033 单场详情：`GET /api/concerts/1` 返回 18 字段双语详情（tags/images/songlist/videoUrl 等）
  - [x] UI-034 404：`GET /api/concerts/99999` → 404 + 错误信息
  - [x] UI-035 400：`GET /api/concerts/abc` → 400 + 参数校验错误
  - 单元测试（vitest run）：6 文件 / 47 用例全部通过（safeHtml 11 / formatWishDate 4 / formatWishTime 5 / config 4 / mappers 12 / localize 11）
  - 注：交互类用例（UI-004~031 模态框/轮播/画廊/音乐等）仍需浏览器手动逐项勾选。
- 2026-09-12：多语言 SEO 修复验收（i18n-handoff P1/P2，SSR head 自动化抓取）——
  - [x] UI-003 页面标题/描述：zh-CN / zh-Hant / en / zh-HK / ja / ko 六语言标题与描述均按语言输出
  - [x] UI-036 hreflang：各语言页面均输出 `zh-CN` / `zh-Hant` / `en` / `zh-HK` / `ja` / `ko` + `x-default` 共 7 条；默认语言 href 为 `https://ilive.lyc.la/`
  - [x] UI-037 html lang / og:locale：`zh-CN` / `zh-Hant` / `en` / `zh-HK` / `ja` / `ko` 与 `zh_CN` / `zh_Hant` / `en` / `zh_HK` / `ja` / `ko` 逐一对应，`og:locale:alternate` 为其余 5 种语言
  - [x] UI-038 无重复 meta：`nuxt.config.ts` 中文 title/keywords/description/og/twitter 硬编码已清理，仅保留与语言无关的静态 meta
  - [x] UI-039 PWA manifest：`name` = `Layicr Concert Journey`、`short_name` = `Layicr`
  - [ ] UI-040 描述分隔符：待浏览器逐语言比对（单测已覆盖 `ARTIST_DELIMITER` / `DESCRIPTION_TEMPLATES`）
  - 单元测试（vitest run）：7 文件 / 89 用例全部通过（新增 `i18n.test.ts` 23 例）
- 2026-09-12：SEO 参数数据库化（SEO_DB_MIGRATION.md 实施，SSR head 四场景自动化抓取）——
  - [x] UI-041 canonical 语言前缀：`/` = `https://ilive.lyc.la/`；`/zh-Hant` `/en` `/zh-HK` `/ja` `/ko` 各带语言前缀，六语言互不相同
  - [x] UI-042 SEO 来自 DB：自定义库场景下六语言 title / description / keywords 均取 DB 值（`/api/data` 的 `seo.i18n`）
  - [x] UI-043 DB 缺失回退：空值库、DB 不可用两种场景下页面仍输出完整非空 SEO（回退代码默认值与 i18n message），SSR 仍 200
  - [x] UI-044 无重复 meta：canonical 1 / hreflang 6 / og:image 1 / description 1 / keywords 1 / twitter:site 1 / author 1 / robots 1
  - [x] UI-036 / UI-037：hreflang 为 6 语言 + `x-default`（共 7 条），`<html lang>` 与 `og:locale` 正确
  - [x] UI-032 扩展：`GET /api/data` 响应新增 `seo` 字段（随同一次请求返回，未新增 API 端点）
  - 单元测试（vitest run）：8 文件 / 106 用例全部通过（新增 `seo-settings.test.ts` 15 例）
- 2026-09-13：演唱会点赞与热度标记 ——
  - [x] UI-045 ~ UI-047 点赞 / 取消 / 持久化：`POST /api/like` 切换正确（`{likes:1,liked:true}` → `{likes:0,liked:false}` → `{likes:1,liked:true}`），`/api/data` 与 `/api/concerts/:id` 按请求 IP 合并 `liked`；`concert_likes` 按 `(concert_id, ip)` 唯一去重
  - [x] 接口边界：非法 id → 400；不存在的演唱会 → 404
  - [x] UI-048 热度标记：点赞数 >0 的前三档（并列同显）在歌手名后显示 `fa-fire`；0 赞场次不显示
  - [x] 库迁移：`npm run db:migrate-add-concert-likes` 已对本地库执行（新建 `concert_likes`、删除 `concerts.likes`），`seed-test.mjs` 按新 schema 建库通过
  - 单元测试（vitest run）：10 文件 / 143 用例（新增 `concertLikes.test.ts` 13 例 + `pickHotConcertIds` 5 例；既有 15 例失败为 `zh` vs `zh-CN` 键名与 `app.vue` 源码回归，与本次无关）
- 2026-09-19：留言板功能增强 ——
  - [x] UI-049 留言板渲染：标题「✨ 留言板」渐变文字 + 左对齐；主留言按时间倒序（e2e `guestbook.spec.ts`）
  - [x] UI-052 / UI-053 回复折叠与「更多」：>3 条默认 3 条 + 「更多」，每次 +10（3 → 13 → 15），展开完按钮消失（e2e 覆盖）
  - [x] UI-054 / UI-055 回复表单邮箱与表情：展开回复表单含邮箱输入；表情按钮开合面板并插入内容（e2e 覆盖）
  - [x] UI-051 邮箱校验：主表单 `novalidate` + 前端正则校验，非法邮箱显示站内提示、不发请求（e2e 覆盖）
  - [x] UI-056 UGC 文本安全：留言 / 回复中的脚本与事件载荷以纯文本渲染不执行（e2e 覆盖）
  - [x] fixture 扩展：`seed-e2e-db.mjs` 新增留言板种子（4 条主留言 / 18 条回复，含 15 回复与 XSS 载荷）
  - 单元测试（vitest run）：24 文件 / 334 用例全部通过（后续新增：`data-get-handler`（`GET /api/data` 304 判空 + 缓存头）、`useCountUp`（数字滚动）、`useTimeline`（observer 生命周期）、`useAppError.context`（回调上下文安全））
- 2026-10-13：票根模态框虚拟滚动改造 ——
  - [x] UI-013 打开票根：打开入口修正为页头统计区「场次」卡片（`.stat-card.total`），原文档「某场演唱会票根入口」描述不准确；模态框以多列网格（虚拟滚动）展示全部演唱会票根卡片
  - [x] UI-057 虚拟滚动渲染：`.ticket-card` 渲染且内容非空；`count` 必须传数字（误传函数会 `new Array(count)` 得 `NaN` → `RangeError` 列表空白），已修复并由 e2e `ticket-modal.spec.ts` 守护
  - [x] UI-058 海报缩略图加载：`<img>` 真实加载（`naturalWidth>0`），使用 `_thumb.jpg` 缩略图、缺失回退原图；移除 `loading="lazy"`（虚拟滚动已限 DOM，且 `display:none` → 打开切换下懒加载可能不触发），已修复并 e2e 守护
  - [x] UI-059 行间距无重叠：`measureElement` 动态测行高 + 虚拟器 `gap`（`ROW_GAP`）统一行间距，杜绝固定 `estimateSize` 行重叠；e2e 守护
  - [x] 新增 e2e `test/e2e/ticket-modal.spec.ts`（4 例，chromium-desktop）：打开渲染非空 / 海报加载非 lazy / 行间距无重叠 / 切换语言后内容仍完整，均已通过
  - 文档同步：`doc/README_DEV.md` / `README_DEV_EN.md` 新增「10.2 票根列表虚拟滚动」
- 2026-11-07：书册加载页、慢网与安全审查后的全量回归 ——
  - [x] UI-060 ~ UI-068：新增 `book-loader.spec.ts`（6 例）与 `slow-network.spec.ts`（3 例，含 HTML 压缩语义）
  - [x] 修复 404 错误页被 `br` 压缩导致 `Decompression failed`：Nuxt 内部 `/__nuxt_error` 渲染路径现在跳过压缩；生产服务实测 200 页 br 可解压、404 页明文
  - [x] 消除串行用例间的点赞状态污染：限流用例改用不存在的演唱会 id（零写库），结构断言改以 `/api/data` 当前值为基准
  - [x] 单元测试（vitest run）：30 文件 / 430 用例全通过（含新增歌单与留言板 composable 套件）；端到端（playwright test）：10 套件 / 69 用例全通过（0 失败）；`npm run build` 成功
  - [x] H2 加固：JSON-LD 改用 `serializeJsonLd()` 显式转义（生产实测无字面 script 闭合标签、JSON 可解析、数据保真）；`seo-utils.test.ts` 5 例 + `security.spec.ts` SSR 反逃逸断言
  - [x] 书册加载页最短展示 2.4s → **11s（>10s）**：`useBookLoader.test.ts` 新增「10s 时不得淡出」回归；数据就绪时约 11.9s 完成淡出，仍早于 15s CSS 兜底；13.5s 硬上限不变
  - [x] 整页会话只播放一次：模块级 `bookLoaderSession` 避免 SPA 语言切换重建组件时重播遮罩；`ticket-modal.spec.ts` 断言切换后 `#loader` 数量为 0（否则 11s 遮罩会挡住点击触发 actionTimeout）
- 2026-11-25：PC 目录标题放宽后的增量回归 ——
  - [x] UI-069：`SiteLoader.vue` 的 `.bk-a` 从固定 `128px` 改为弹性 `max-width: 300px`；`book-loader.spec.ts` 新增桌面断言（`max-width` 300px 且标题 `scrollWidth <= clientWidth`），`npx playwright test test/e2e/book-loader.spec.ts --project=chromium-desktop` 7/7 通过
  - [x] UI-070：票根模态框头部新增搜索框，按艺人 / 演唱会名 / 日期 / 地点实时过滤虚拟列表，空结果有提示、清空后恢复；`ticket-modal.spec.ts` 新增回归，`npx playwright test test/e2e/ticket-modal.spec.ts --project=chromium-desktop` 5/5 通过
  - [x] UI-007 / UI-013：城市与票根弹窗新增 `Esc` 关闭（仅在打开时消费按键）；`ticket-modal.spec.ts` 与 `ue-interaction.spec.ts` 定向回归 3/3 通过
- 2026-11-26：统计口径与性能/安全增量回归 ——
  - [x] UI-002：`concerts.team_i18n` 已填充 21 条记录；`totalArtists` 改为歌手 + 团队成员并集去重（现为 38），艺人弹窗按场次去重不再翻倍；单测覆盖
  - [x] UI-015 / UI-016 / UI-071：歌单弹窗改为按行虚拟滚动 + 150ms 搜索防抖；`ue-interaction.spec.ts` 定向回归通过
  - [x] UI-068：HTML 压缩改为归一化强 ETag + `If-None-Match` → 304 + 原始哈希缓存键；`slow-network.spec.ts` 定向回归通过
  - [x] UI-017：歌单 / 视频外链服务端 + 客户端双重协议白名单，`javascript:` 等伪协议被丢弃；单测覆盖
  - [x] 注释与测试文档同步后的全量回归：`npm test` 31 文件 / 447 用例全通过；`npx playwright test --reporter=line` 10 套件 / 72 用例全通过（desktop 64 + mobile 8）
- 2026-12-08：艺人档案弹窗重设计 ——
  - [x] UI-072：弹窗标题为「艺人档案」，`ARCHIVE` 小字可见；副标题「按演唱会时间倒序 · 场内歌手与团队已去重」已从模板与三语文案移除
  - [x] UI-073 / UI-074 / UI-075：桌面 E2E 动态读取 `/api/data` 基准，验证时间轴行数与倒序、年份筛选和「全部年份」恢复、艺人搜索与空态，1/1 通过
  - [x] UI-076：Pixel 5 移动端 E2E 验证年份栏 `display:flex`、行数按当前库动态断言、横向无溢出与触摸关闭，1/1 通过
  - [x] 定向命令：`PLAYWRIGHT_USE_EDGE=1 npx playwright test test/e2e/ue-interaction.spec.ts test/e2e/mobile-responsive.spec.ts --grep "艺人档案" --reporter=line` → 2/2 通过；单元测试口径为 31 文件 / 452 用例
- 2026-12-19：艺人档案行内视频入口 ——
  - [x] UI-077：`buildArtistConcertList` 透传当前语言的 `videoUrl`（空串归为 `null`）；`ArtistModal.vue` 仅在有值时渲染时间后的纯图标按钮，点击新标签页打开外链
  - [x] 桌面 E2E 按 `/api/data` 动态断言外链数量、`href` / `target` / `rel` / `aria-label`、按钮无文字，并验证 popup 打开；Pixel 5 触摸点击同样打开新标签页且无横向溢出
  - [x] 定向命令：`PLAYWRIGHT_USE_EDGE=1 npx playwright test test/e2e/ue-interaction.spec.ts test/e2e/mobile-responsive.spec.ts --grep "艺人档案" --reporter=line` → 2/2 通过；`npm test` → 31 文件 / 453 用例全通过
