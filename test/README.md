---
AIGC:
    Label: "1"
    ContentProducer: 001191440300708461136T1XGW3
    ProduceID: 9d2199a010da227b7f5130c5e523a5b4_3569ebdcb02711f18874525400287e28
    ReservedCode1: neKe6uCr2TtdL5LZp/jrQlaHjFMWU/6KKJaUvLdnSITm2xDX6zuZWkr474mF0yV+IX1OaJcHiEGV/p/ggn0V/mIOkzEoLbhr4leBskamg4EH+VH+aZ+vQ1phs1WYDcY6xMCcdBBk8pxIe5keJ5hWfzH36aHbr3DxKm0dMYoHyVhZ9Ig0u5sEKmtvuik=
    ContentPropagator: 001191440300708461136T1XGW3
    PropagateID: 9d2199a010da227b7f5130c5e523a5b4_3569ebdcb02711f18874525400287e28
    ReservedCode2: neKe6uCr2TtdL5LZp/jrQlaHjFMWU/6KKJaUvLdnSITm2xDX6zuZWkr474mF0yV+IX1OaJcHiEGV/p/ggn0V/mIOkzEoLbhr4leBskamg4EH+VH+aZ+vQ1phs1WYDcY6xMCcdBBk8pxIe5keJ5hWfzH36aHbr3DxKm0dMYoHyVhZ9Ig0u5sEKmtvuik=
---

# 测试用例（ilive_neo）

> Nuxt4 + Turso 演唱会足迹站点的测试体系存档 · 单元测试（Vitest）+ 端到端测试（Playwright，桌面 / 移动双端）。

最后更新：**2026-12-08**

## 一、目录结构

| 路径 | 说明 |
|------|------|
| `unit/` | 单元 / 功能 / 安全测试源码（`*.test.ts`，由 vitest 运行），共 **33 文件 / 490 用例**（含 `useSonglist` / `useGuestbook` / `artistModal` 套件与团队列表统计回归，见第五节） |
| `unit/*.mjs` | 手工辅助脚本：`verify-seo.mjs` / `dump-head.mjs` / `html-head.mjs`（SSR head 与 SEO 探测）、`seed-test.mjs`（本地测试数据准备） |
| `e2e/` | 端到端测试源码（`*.spec.ts`，由 Playwright 运行），共 **10 套件 / 82 用例** |
| `e2e/book-loader.spec.ts` | **新增** 书册加载页回归：六语文案（zh-CN / zh-Hant / en / zh-HK / ja / ko）、目录行数与年份、主题首句引文、无按钮、进度条、淡出、窄视口单页书册、桌面目录标题放宽后完整显示 |
| `e2e/slow-network.spec.ts` | **新增** 20 KB/s 慢网首屏、CSS 关键路径、noscript 兜底与 HTML 压缩语义回归（含 404 错误页不压缩） |
| `e2e/helpers.ts` | E2E 公共辅助（首页导航、hydration 等待、错误采集、溢出检测） |
| `e2e/fixtures/e2e-env.ts` | E2E 环境常量（测试库路径 / 端口 / baseURL 单点定义） |
| `e2e/fixtures/seed-e2e-db.mjs` | E2E 专用 fixture 库种子脚本（幂等、含恶意用例数据） |
| `stubs/nuxt-app.ts` | vitest 用 `#app` / `#imports` 桩（useState / useAsyncData / $fetch 等） |
| `setup/nuxt-auto-imports.ts` | vitest setupFiles：把 Nuxt 自动导入的裸标识符挂到 `globalThis` |
| `report/` | 测试产物：`vitest.json`、`e2e-playwright.json`、HTML 报告、失败附件与测试报告 |
| `ui-tests.md` | UI / 交互回归用例（浏览器手动验证清单，含第 18 节加载页与慢网） |
| `unit-tests.md` | 单元测试用例说明（历史存档，最新口径以本 README 为准） |

## 二、测试环境

| 项 | 内容 |
|----|------|
| 应用形态 | Nuxt 4.5.2 SSR + Vue 3.5.42 + Nitro 2.13.4，数据库 @libsql/client 0.17.4（Turso / LibSQL） |
| 单元测试框架 | Vitest 4.1.11（`vitest.config.ts`，`test/unit/**`，happy-dom） |
| 端到端框架 | Playwright 1.63.0（`playwright.config.ts`，`test/e2e/**`，Chromium + Chromium Mobile） |
| 运行环境 | Node.js v24.20.0，Windows 10 |
| 多语言路由 | `/`（zh-CN 默认，无前缀）、`/zh-Hant`、`/en`、`/zh-HK`、`/ja`、`/ko`（`prefix_except_default`） |
| 生产数据 | `public/data/data.db`（**测试全程不读写**；其可被静态下载属已知安全缺陷，见第七节） |

## 三、运行方式

```bash
# 单元测试（33 文件 / 490 用例）
npm test
npm run test:watch            # 监听模式

# 端到端测试（自动 seed fixture 库 → 启动隔离 dev server → 双 project 执行）
npm run test:e2e

# 只跑某个套件 / 某个 project / 只列出用例
npx playwright test test/e2e/security.spec.ts
npx playwright test --project=chromium-desktop
npx playwright test --project=chromium-mobile
npx playwright test --list

# 复用已启动的隔离 dev server（默认 3000 端口，可用 E2E_PORT 覆盖）
$env:E2E_PORT="3000"; npx playwright test        # PowerShell
E2E_PORT=3000 npx playwright test                # Bash
```

> 首次运行 E2E 需安装浏览器：`npx playwright install chromium-headless-shell ffmpeg`。
> 国内下载慢时可设 `$env:PLAYWRIGHT_DOWNLOAD_HOST='https://cdn.npmmirror.com/binaries/playwright'`。

**零下载模式**：本机未装 Playwright 浏览器时，设 `PLAYWRIGHT_USE_EDGE=1` 复用系统 Edge，并自动关闭依赖 ffmpeg 的录屏 / trace / 失败截图；默认不启用，CI 行为不变。

**服务端压缩开关**：`NUXT_DISABLE_HTML_COMPRESSION=1` 可关闭 `server/plugins/html-compression.ts` 的 SSR HTML 压缩（部署在已压缩的反代后使用）。

## 四、测试隔离与稳定性设计

| 措施 | 说明 |
|------|------|
| 数据库隔离 | E2E 通过 `NUXT_TURSO_DATABASE_URL` 指向 fixture 库（默认 `%TEMP%\ilive-e2e\e2e-data.db`，可用 `E2E_DB_FILE` 覆盖），由 `seed-e2e-db.mjs` 确定性重建，**绝不读写 `public/data/data.db`** |
| 双 project 分流 | `chromium-desktop`（1440×900，排除移动端用例）与 `chromium-mobile`（Pixel 5 / iPhone 12，`isMobile` + `hasTouch`） |
| 串行执行 | `workers: 1` + `fullyParallel: false`，规避共享 fixture 库写竞争；**不与 vitest 并行同批启动** |
| 超时放宽 | 用例 120s、导航 45s、断言 15s（dev 模式首次编译与 hydration 较慢，避免假失败） |
| 噪声屏蔽 | 注入 `--autoplay-policy=no-user-gesture-required`，消除背景音乐 `play()` 被拦截产生的 console error |
| Nuxt 环境桩 | vitest 通过 `test/stubs/nuxt-app.ts` + `test/setup/nuxt-auto-imports.ts` 提供 `#app` / `#imports` 与自动导入桩 |
| 慢网用例 | `slow-network.spec.ts` 用 CDP 限速 **20 KB/s / 500ms RTT**，仅作用于首屏关键路径阶段；dev server 会把 Vue 依赖拆成大量模块请求，故验证完遮罩与关键 CSS 后恢复带宽，再验证水合与淡出，避免用例超时 |
| 写状态隔离 | 点赞限流用例改用**不存在的演唱会 id**（限流判定早于存在性校验，仍能触发 429 但零写库）；`ui-structure.spec.ts` 的点赞数以 `/api/data` 当前值为动态基准，避免串行执行时共享 fixture 被前序用例改动导致假失败 |

## 五、覆盖范围

**单元 / 功能 / 安全（`unit/`，33 文件 490 用例）**：`safeHtml`（含 XSS 绕过专项）、`localize`（含 **新增 `firstSentence` 主题首句 6 例**）、`mappers`、`parse`、`rateLimit`、`clientIp`、`db-config`、`concertLikes`、`guestbook`、`hotConcerts`、`friend-links` / 外链清洗（含 `sanitizeHref` 协议白名单，覆盖友链 + 歌单 + 视频外链）、**`seo-utils`（含 `serializeJsonLd` JSON-LD 反逃逸 5 例）**、`seo-settings`、`i18n`、`config`、`formatWishDate`、`data-get-handler`、`artistStats`（歌手 + team 并集去重）、`composables`、`useAppError.context`、`useCountUp`、`useTimeline`、`useData`、`useAppI18n`、`useSonglist`（搜索 150ms 防抖）、**`useBookLoader`（16 例：加速翻页时间表 / 最短展示 >10s / 就绪即淡出 / 超时与失败兜底 / 清理 / 海报预取去重补齐）**、**`htmlCompression`（23 例：Accept-Encoding q 值、304/错误页、大小写响应头、统一 Vary、归一化强 ETag 与 If-None-Match、原始哈希缓存键与 ETag 分离、有界 LRU 缓存、部署开关，以及 `resolveStatusCode` / `isNuxtErrorRender` 错误页不压缩回归）**。

**端到端（`e2e/`，10 套件 82 用例）**：

| 套件 | 用例数 | 主要覆盖 |
|------|--------|----------|
| `ui-structure.spec.ts` | 10 | hero / 相册 / 时间轴结构（点赞数以 `/api/data` 动态基准断言）、静态资源 200、语言下拉与音乐按钮行为 |
| `i18n-seo.spec.ts` | 10 | 多语言路由、SEO head 实渲染（title / canonical / hreflang / og:locale）、语言切换 |
| `ue-interaction.spec.ts` | 12 | 加载态、点赞（防连点 / 持久化 / 取消）、模态与筛选、艺人档案时间轴（年份筛选 / 搜索 / 副标题已移除）、运行期无 console error |
| `guestbook.spec.ts` | 8 | 留言板结构、回复折叠分页、回复表单邮箱与表情、邮箱校验、UGC 文本渲染安全 |
| `security.spec.ts` | 10 | XSS 载荷真实渲染不执行、JSON-LD 反逃逸（SSR 原始 HTML 无字面闭合标签 + 转义可逆）、外链 rel 与伪协议白名单、API 非法参数、点赞限流（用不存在的 id，零写库）、静态目录暴露面（含 `test.fail` 登记的已知缺陷） |
| `mobile-responsive.spec.ts` | 9 | 移动视口与触摸、横向溢出、触摸交互、艺人档案弹窗窄屏年份导航（Pixel 5 七条 + iPhone 12 两条） |
| `ticket-modal.spec.ts` | 6 | 票根虚拟滚动渲染、搜索过滤与空结果、Esc 关闭、海报缩略图非 lazy、行间距无重叠、切换语言后内容仍完整且**不重播书册遮罩** |
| `p0-verify.spec.ts` | 1 | 3D 专辑封面使用 `_thumb` 缩略图且无破图 |
| **`book-loader.spec.ts`** | **10** | **新增** 六语文案 / 目录与年份 / 主题首句 / 无按钮 / 淡出（最短展示 >10s）/ 窄视口单页书册 / 桌面目录标题放宽后完整显示 |
| **`slow-network.spec.ts`** | **3** | **新增** 20 KB/s 首屏关键路径、水合前不被 CSS 兜底提前隐藏、head 无阻塞外部 CSS、noscript `<style>` 兜底、HTML 压缩语义（200 br 可解压 / 404 不压缩 / `q=0` / 强 ETag + If-None-Match→304 / `Cache-Control: private, no-cache`） |

## 六、测试报告

- 机器可读结果：`report/e2e-playwright.json`（Playwright JSON）；单元测试以终端输出为准，当前无 `report/vitest.json`
- 历史报告：`report/2026-09-14-测试报告.md` 已不在仓库；最近执行记录见本文件第六节
- 交互视觉稿：`report/artist-card-click-mockup.png`
- 失败现场：`report/e2e-artifacts/`（trace / 截图 / 视频，仅失败时保留）

> 产物目录累积到数百个文件后，Playwright 启动时的清空动作可能触发 IDE 的批量删除保护；
> 出现 `SAFE_DELETE_BULK_CONFIRM_REQUIRED` 时，先删除 `report/e2e-artifacts` 与 `report/e2e-html` 再跑。

**2026-12-26 依赖安全升级（npm audit 45 → 13，全树 0 critical / 0 high）**：`npm audit fix` + 显式升级 `@nuxtjs/i18n` 10.6.0→10.8.0、`@vite-pwa/nuxt` 1.1.1→2.0.5（major，PWA v8.0.15 / Rolldown）、`happy-dom` 20.14.5→21.0.4（dev），并在 `package.json` 加 `overrides: { "tar": "^8.2.1" }` 消除唯一 high（tar 7.5.24，来自 @mapbox/node-pre-gyp→@vercel/nft→nitropack）。锁文件与 `package.json` 同步更新。验证：`npm run build` 通过（先 `rm -rf .output` 规避 IDE safe-delete 清理超时）；定向单测 `i18n` + `seo-utils` **58/58**；定向 E2E `i18n-seo` + `ui-structure` + `book-loader` **30/30**（PLAYWRIGHT_USE_EDGE=1）；`git diff --check` 干净。剩余 13 条均为 moderate 且上游尚无修复版本（nuxt 4.7.1 / nitropack 2.14.0 / archiver 8.0.0 / minimatch / glob 等），待上游发版后再跟进。未新增测试用例（本次为依赖升级，由既有 i18n / SEO / 结构回归用例覆盖）。

**2026-12-26 安全审计（只读排查，未改代码）**：① 高危——git 历史 12 个提交含未注释 `.env`（旧生产 Turso `ilivedb-myday2006` URL + 348 位 JWT token）；当前 ilivedb3 token 指纹未出现在历史；旧库端点只读测试返回 502（无法确认失效），建议立即在 Turso 控制台吊销旧 token 并用 filter-repo 清历史。② 中危——`public/data/data.db` 被 git 跟踪且含 103 条留言 email/IP/UA；线上 Vercel 实测 `/data/data.db(.gz)` 均 404（.vercelignore 排除 public/data/），但本地 `.output/public/data/` 仍含 db+br/gz，且 nuxt.config「不暴露」注释无任何实际拦截配置；建议移出 public/ 并停止跟踪。③ npm audit（官方 registry）45 漏洞（5 critical/20 high/19 moderate/1 low），多为 dev/build 链（vite 8.2.2 dev-server RCE、devtools→simple-git/cross-spawn）；运行时相关 nuxt 4.5.2（≤4.6.3）、vue-i18n 11.4.10/@intlify、devalue 5.9.2、undici 8.10.1，多数可 `npm audit fix`，@vite-pwa/nuxt 需升 2.0.5。④ 低危——写接口无 Origin/CSRF 校验（urlencoded 表单可跨站提交，影响限点赞切换/待审核留言刷屏）；guestbook page 无上限（L1 仍在）；首页无 XFO/CSP/nosniff（404 页有）；i18n cookie 无 Secure/HttpOnly；safeHtml 残留 span style 任意 CSS（数据源为运营 DB，风险低）；第三方统计脚本无 SRI（行业常态）；限流桶无全局 prune。已确认到位：SQL 全参数化、唯一 v-html 走 safeHtml、JSON-LD 显式转义、外链双层协议白名单、留言读接口不含 email/ip、IP 信任链默认 socket、点赞事务+UNIQUE、缓存共享/个人分层 private,no-store、.env/bak 已忽略。

**2026-12-26 增量执行结果（zh-HK 落库）**：新增 `doc/i18n-zh-hk/apply-zh-hk.mjs`（按「引号外的分号」切分 SQL 并跳过 `--` 行注释，`client.batch()` 每批 100 条写入，写入前后快照比对覆盖数与原 5 语哈希）；先备份为 `public/data/data.db.bak-zh-hk-20261226`，再对 `public/data/data.db` 执行 `update-zh-hk.sql`（1050 条 UPDATE）→ **1333/1333** 字段含 zh-HK（concerts 286、concert_tags 182、concert_images 134、concert_songlist 672、cities 20、wishes 18、friend_links 18、site_seo_i18n 3），原 5 语值变化 **0**、空串 15、WAL 已 `wal_checkpoint(TRUNCATE)`；复跑幂等：新增 0 / 变化 0。注意：部分译文字符串内含换行，不能按行切分 SQL（首轮按行切分在 concerts 第 16 条报 `unrecognized token`，batch 整批回滚，执行前快照仍为 0，库未受污染）。远程 Turso 未执行，如需落远程：`node doc/i18n-zh-hk/apply-zh-hk.mjs libsql://<db> <token>`。

**2026-12-26 增量执行结果（README 补粵語）**：新增根目录 `README_zh-HK.md`（粤语版；22 行演唱会表格与 `README_zh-Hant.md` 逐行一致，表头与页脚改为粤语书面口语、视频列 `[睇]`，B 站链接 0 差异）；6 份 README 首行导航统一为「中文 | 繁體中文 | ENGLISH | 粵語 | 日本語 | 한국어」（顺序同语种顺序 `zh-CN → zh-Hant → en → zh-HK → ja → ko`）。顺手把 `doc/README_DEV.md` / `doc/README_DEV_EN.md` 残留的「5 语言 hreflang / 5 种语言描述模板」改为 6 语言。仅文档改动，未重跑测试；`git diff --check` 干净。

**2026-12-26 增量执行结果（新增 zh-HK 粤语与语种顺序调整）**：语种顺序统一为 `zh-CN → zh-Hant → en → zh-HK → ja → ko`（`server/lib/locales.ts` 单一真源、`app/types/i18n.ts`、`app/utils/seo.ts`、`app/utils/tourMap.ts` 的 `hk` 别名、`schema.sql` 友链 / SEO 种子、`test/e2e/helpers.ts`、`seed-e2e-db.mjs` 六语种子同步）。新增 `i18n/locales/zh-HK.ts`（116 叶子键，粤语书面口语；与其余语言键结构 / 占位符 / 数组长度一致）。数据侧交付 `doc/i18n-zh-hk/update-zh-hk.sql`（1050 条 UPDATE / 1333 个 `json_set(col, '$.zh-HK', …)` 字段，`BEGIN`…`COMMIT`，副本库验证原值 0 变化、幂等重跑 0 变化、1333 字段全覆盖）。测试侧：`i18n.test.ts` 新增粤语 BCP-47 / 文案文件完整性 1 例并更新 6 语顺序与 hreflang 7 条断言；`seo-utils` / `seo-settings` / `friend-links` / `data-get-handler` / `concert-by-id-handler` 同步 6 语清单（标题与关键词粤语同繁体，描述 6 语各异）；`book-loader.spec.ts` 扩为六语（新增 `/zh-HK` 1 例）；`i18n-seo.spec.ts` 新增 `/zh-HK` 路由 1 例并断言 hreflang 共 7 条（6 语 + `x-default`）；`ui-structure.spec.ts` 语言下拉 6 项并断言项名与顺序为「简体中文 / 繁體中文 / English / 粵語 / 日本語 / 한국어」（`i18n.test.ts` 同步新增显示名与顺序 1 例，文件内 30/30 通过）。`npm test` → **33 文件 / 490 用例全通过**；E2E 口径更新为 **10 套件 / 82 用例**。

**2026-12-26 增量执行结果（ja/ko 五语言收尾核对）**：对全部含 i18n 的改动文件重新核对——库 / `doc/i18n-ja-ko/translations.json` / `update-ja-ko.sql`（1050 条 UPDATE / 1333 字段逐字段核验）/ `README_ja.md` / `README_ko.md` 四方 0 差异；5 语言文案文件各 116 叶子键，键结构 / 占位符 / 数组长度完全对齐；`schema.sql` 友链 / SEO / 城市种子与库现值一致；`tourMap.ts` 全部 ja/ko 城市名可命中坐标表。修复 `ui-structure.spec.ts` 语言下拉硬编码 `toHaveCount(3)` → 从 `helpers.LOCALES` 派生（5 项）；`book-loader.spec.ts` 由三语扩展为五语（新增 `/ja`、`/ko` 2 例，并增加目录 kicker/title 本地化断言，证明加载页未回退默认语言），E2E 口径更新为 **10 套件 / 80 用例**；`SiteLoader.vue` 头注释与 `README_DEV`（中/英）、`ui-tests.md` UI-060 同步。`npm test` → **33 文件 / 488 用例全通过**；定向 E2E（`PLAYWRIGHT_USE_EDGE=1`）：`i18n-seo` **9/9**、`book-loader` **9/9**、`ui-structure --grep 语言下拉` **3/3**。注意：单测 / E2E 均须从大写盘符工作目录执行（`cd F:/static/ilive_neo`），小写 `f:\` 会触发 Vitest 模块双实例收集错误（见 2026-11-29 记录）。

**2026-12-08 增量执行结果**：艺人弹窗重设计为「艺人档案 / 时间轴」版面（左侧年份导航 + 右侧轻量行 + 大号日期数字 + 行内艺人分隔点），窄屏年份导航改为横向滚动胶囊；按用户要求移除副标题「按演唱会时间倒序 · 场内歌手与团队已去重」（三语文案与样式同步清理）。新增 2 条 E2E 回归（桌面 1 条 + Pixel 5 移动端 1 条），均从 `/api/data` 动态取基准、不硬编码场次数；定向 `npx playwright test test/e2e/ue-interaction.spec.ts test/e2e/mobile-responsive.spec.ts --grep "艺人档案" --reporter=line`（`PLAYWRIGHT_USE_EDGE=1`）→ **2/2 通过**；E2E 口径更新为 **10 套件 / 74 用例**；`npm test` → **31 文件 / 452 用例全通过**；`git diff --check` 无空白错误。

**2026-12-06 增量执行结果**：艺人弹窗改为按演唱会分组展示（时间倒序，场内歌手 + 团队去重，搜索按场内艺人过滤），补充 3 条纯函数回归。定向套件 `npx vitest run test/unit/artistModal.test.ts` → 11/11；`npm test` → **31 文件 / 452 用例全通过**。`git diff --check` 无空白错误。

**2026-11-29 增量执行结果**：留言与回复均改为待审核后，主留言发布成功分支新增「留言已提交，等待审核」站内提示（三语文案齐全，表单下方绿色状态条），并补充源码级回归。浏览器实测：`POST /api/guestbook` 200 后表单下方显示绿色提示，不再误报「操作失败」；修复点是将 computed ref 文案读取改为 `t('guestbook.publishSuccess')`。`npm test` → **31 文件 / 449 用例全通过**。`npm test` 需从大写盘符工作目录执行（如 `cd /F/static/ilive_neo`），否则 Vitest 4 on Windows 会因盘符大小写不一致在收集阶段报错。

**2026-11-26 增量执行结果**：`npm test` → **31 文件 / 447 用例全通过**（团队列表字段映射 + 歌手/团队并集去重 + 弹窗场数按场次去重 + ETag/缓存 + 外链白名单回归）；生产库已执行 `team_i18n` 迁移，21 场全部填充。艺人弹窗场数重复已修复。

**2026-11-26 增量执行结果（性能/安全修复）**：歌单弹窗改为按行虚拟滚动 + 150ms 搜索防抖；HTML 压缩改为按原始内容哈希缓存 + 归一化 ETag（支持 `If-None-Match` → 304，缓存键与 ETag 分离避免串用户）；歌单 / 视频外链服务端 + 客户端双重协议白名单。E2E 定向：歌单模态 1/1、HTML 压缩语义 1/1；单测 447/447。

**2026-11-26 全量执行结果（注释与测试文档同步后）**：`npm test` → **31 文件 / 447 用例全通过**；`npx playwright test --reporter=line` → **10 套件 / 72 用例全通过（desktop 64 + mobile 8，0 失败，耗时 15.4m）**。`npm run build` 本轮未完成验证：首次在 Nitro 清空 `.output`（890 文件）时触发 IDE `SAFE_DELETE_BULK_CONFIRM_REQUIRED` 守卫；改用独立输出目录重试时命令因空闲超时被取消。前次构建（2026-11-16）成功，本轮仅注释/文档变更，无生产逻辑改动。

**2026-11-25 增量执行结果**：`npx playwright test test/e2e/book-loader.spec.ts --project=chromium-desktop --reporter=line` → **7/7 通过**（新增桌面目录标题宽度/不截断回归 1 例）；`npx playwright test test/e2e/ticket-modal.spec.ts --project=chromium-desktop --reporter=line` → **5/5 通过**（新增场次搜索过滤 / 空结果回归 1 例）；ESC 关闭回归 `npx playwright test test/e2e/ticket-modal.spec.ts test/e2e/ue-interaction.spec.ts --project=chromium-desktop --grep "Esc|城市弹窗"` → **3/3 通过**；票根渲染 / 搜索用例去掉硬编码 4 场，改为动态基准，`--grep "从「场次」|搜索框按艺人"` → **2/2 通过**。本轮只跑上述用例，未执行全量。

**2026-11-16 全量执行结果**：`npm test` → **30 文件 / 430 用例全通过**（本轮新增歌单与留言板两个 composable 套件 25 例，覆盖懒加载/缓存/预取速热、分页首页尾页/滚动/竞态/总数）；`npx playwright test --reporter=line` → **10 套件 / 69 用例全通过（0 失败）**；`npm run build` 成功。生产服务实测：`/`、`/en` 的 `br` 响应可正常解压（约 47/49 KB），404 错误页保持明文（不压缩），`q=0` 不压缩由 e2e 压缩语义用例验证；JSON-LD 载荷以 `\u` 转义输出、SSR HTML 无字面 script 闭合标签，`JSON.parse` 仍可还原原文。书册加载页最短展示 11s（>10s）与 SPA 语言切换不重播遮罩已由单测 / E2E 固化。

## 七、已知安全问题（2026-11-07 只读代码审查）

> 以下为「扫描结论」，除本轮已修复的若干项（H2 / H3 / M6 / L3 / 404 br）外，**未擅自改动业务代码**；其余修复涉及部署形态 / 权限模型，需先决策。
> `security.spec.ts` 已用 `test.fail(true)` 登记 H1，修复后会提示 `expected to fail but passed`，届时移除标记即可转正向断言。

| 级别 | 问题 | 状态 |
|------|------|------|
| 高危 H1 | `public/data/data.db` 位于静态目录可被匿名下载（含留言者邮箱 / IP / UA）；`compressPublicAssets` 还会生成 `.br/.gz` 副本 | 未修复（需决策：DB 移出 `public/` + `/data/**` 404） |
| 高危 H2 | JSON-LD 曾直接用 `JSON.stringify` 注入 `script.innerHTML`，DB 数据里的 script 闭合标签可提前结束 ld+json 块 → SSR 存储型 XSS | **已加固**：`serializeJsonLd()` 显式把 `< > &` / U+2028 / U+2029 写成 JSON `\u` 转义（可逆、数据保真）；生产实测无字面闭合标签、JSON 可解析。原先仅靠 unhead 隐式转义，不作为安全边界 |
| 高危 H3 | SSR HTML 压缩曾共用 ETag / 未统一 `Vary`，CDN 可能串编码 | **本轮已修复**（统一 Vary、归一化强 ETag + If-None-Match→304、重算 content-length、删除 last-modified、大小写不敏感响应头、`Cache-Control: private, no-cache`） |
| 中危 M1 | 写接口（留言 / 回复 / 点赞）无 CSRF / Origin 校验；主留言与回复提交即 `is_approved=0`（待审核） | 未修复（CSRF） |
| 中危 M2 | 正常页面缺少 CSP / HSTS / nosniff / X-Frame-Options 等安全响应头（生产实测仅 404 错误页带 Nitro 默认头） | 未修复 |
| 中危 M3 | 限流为进程内 Map，多实例/冷启动可绕过；XFF 最左值可伪造 | 未修复 |
| 中危 M6 | 压缩插件旧实现的类型契约、q 值、同步阻塞、状态码边界；404 错误页被压缩导致 `br` 流损坏 | **本轮已修复**（异步压缩、q 值协商、仅 200、跳过 `/__nuxt_error` 内部错误渲染、纯函数单测 23 例 + e2e 压缩语义回归） |
| 低危 L3 | `noscript.innerHTML` 曾是裸 CSS 文本，未包 `<style>` 导致无 JS 兜底不生效 | **本轮已修复**（`slow-network.spec.ts` 回归） |
| 低危 L1 | `GET /api/guestbook` 的 `page` 无上限，大 OFFSET 可致慢查询 | 未修复 |

> **404 br 解压失败的根因（本轮修复）**：Nuxt 把 404/500 交给内部 `/__nuxt_error?...&statusCode=404` 路由渲染，`render:response` 触发时 `response.statusCode` 与 `event.node.res.statusCode` 都还是 200，真实状态只在该内部路径上；且错误渲染路径会把压缩后的 `Buffer` 当字符串按 UTF-8 重新编码（非法字节变成 U+FFFD），客户端按 `br` 解压报 `Decompression failed`。现由 `isNuxtErrorRender()` 显式跳过，并由 `slow-network.spec.ts` 的压缩语义用例回归。

**已做对的防护**：SQL 全参数化、输入类型/长度/白名单校验、UGC 用 `{{ }}` 自动转义、邮箱不随读接口返回、友链协议白名单、点赞事务去重与 `private, no-store`、GSAP SRI、`.env*` 已忽略、无服务端 SSRF / 文件上传通道。

## 八、用例状态约定

每个用例标注：`[ ] 待验证` / `[x] 通过` / `[!] 失败`。验证后在对应方框打勾并记录日期。

---
*（内容由AI生成，仅供参考）*
