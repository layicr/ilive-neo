-- 演唱会足迹数据库 schema · Concert-journey database schema
-- 多语言模型：每个可翻译字段以单个 `*_i18n` TEXT 存储 JSON
-- Multi-locale model: each translatable field is stored as a single `*_i18n` TEXT (JSON)
--   {"zh-CN":.., "zh-Hant":.., "en":.., "zh-HK":.., "ja":.., "ko":..}
-- 未来新增语言只需补 JSON，无需 ALTER TABLE。· Adding a new language only needs extra JSON, no ALTER TABLE.

-- 演唱会主表 · Concerts
CREATE TABLE IF NOT EXISTS concerts (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  artist_i18n       TEXT NOT NULL,                 -- 歌手（多语言 JSON）· artist (multi-locale JSON)
  team_i18n         TEXT,                          -- 团队列表（多语言 JSON，成员以「、」分隔）· team members (multi-locale JSON)
  concert_name_i18n TEXT NOT NULL,                 -- 演唱会名称（多语言 JSON）· concert name (multi-locale JSON)
  theme_i18n        TEXT,                          -- 主题（多语言 JSON）· theme (multi-locale JSON)
  country_i18n      TEXT,                          -- 国家（多语言 JSON）· country (multi-locale JSON)
  province_i18n     TEXT,                          -- 省份（多语言 JSON）· province (multi-locale JSON)
  city_i18n         TEXT,                          -- 城市（多语言 JSON）· city (multi-locale JSON)
  venue_i18n        TEXT,                          -- 场馆（多语言 JSON）· venue (multi-locale JSON)
  seat_i18n         TEXT,                          -- 座位（多语言 JSON）· seat (multi-locale JSON)
  price_i18n        TEXT,                          -- 票价（多语言 JSON）· price (multi-locale JSON)
  date              TEXT NOT NULL,                 -- 日期 YYYY-MM-DD · date YYYY-MM-DD
  time              TEXT,                          -- 时间 HH:MM · time HH:MM
  poster            TEXT,                          -- 海报 URL · poster URL
  description_i18n  TEXT,                          -- 描述（多语言 JSON）· description (multi-locale JSON)
  video_i18n        TEXT,                          -- 视频标题（多语言 JSON）· video title (multi-locale JSON)
  video_url_i18n    TEXT,                          -- 视频地址（多语言 JSON）· video URL (multi-locale JSON)
  seq               INTEGER DEFAULT 0,             -- 排序 · sort order
  likes             INTEGER NOT NULL DEFAULT 0     -- 点赞总数（冗余列，由 toggleConcertLike 维护）· denormalized like total (maintained by toggleConcertLike)
);

-- 演唱会点赞 · Concert likes（按 IP 去重，可取消）
-- 说明：点赞去重与「是否点过」仍以本表为准；同时 concerts 表冗余一个 likes 总数（见 concerts.likes），
--      由 toggleConcertLike 在确认分支 ±1 维护，避免每次 /api/data 做 GROUP BY 统计。
--      注意：该冗余值是**独立的历史基数**，不必等于本表的真实行数，因此不得用 COUNT(*) 重算它
--      （否则一次点击就会把几千的基数清零为极小行数，表现为「点赞数突变」）。
-- Note: dedup & "liked" still live here; concerts also stores a denormalized total `likes` (maintained ±1 by
--       toggleConcertLike) so /api/data avoids a per-request GROUP BY. One row per IP per concert; unlike deletes it.
--       That counter is an independent historical baseline and is NOT required to match this table's row count —
--       never recompute it with COUNT(*) (a single click would reset it to the tiny real row count).
CREATE TABLE IF NOT EXISTS concert_likes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,   -- 自增主键 · auto-increment primary key
  concert_id  INTEGER NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,  -- 演唱会编号 · concert id
  ip          TEXT NOT NULL,                       -- 点赞者 IP · liker IP
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),  -- 创建时间 · created at
  UNIQUE (concert_id, ip)                          -- 同一 IP 对同一场仅一条 · one row per IP per concert
);

-- 按 IP 查询点赞集合 / 统计加速 · speed up per-IP like lookups (liked set, counts)
CREATE INDEX IF NOT EXISTS idx_concert_likes_ip ON concert_likes(ip);

-- 演唱会标签 · Concert tags（每行一个标签，i18n 为「每语言一个值」JSON：值为字符串或字符串数组）
-- Concert tags (one row per tag; i18n is a per-locale JSON whose value is a string or string array)
CREATE TABLE IF NOT EXISTS concert_tags (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  concert_id  INTEGER NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,  -- 演唱会编号 · concert id
  i18n        TEXT NOT NULL,                      -- {"zh-CN":"..","zh-Hant":"..","en":"..","zh-HK":"..","ja":"..","ko":".."}（值可为字符串或数组；parseTags 两种均兼容）
  seq         INTEGER DEFAULT 0                   -- 排序 · sort order
);

-- 演唱会图片 · Concert images
CREATE TABLE IF NOT EXISTS concert_images (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  concert_id  INTEGER NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,  -- 演唱会编号 · concert id
  url         TEXT NOT NULL,                      -- 图片地址 · image URL
  alt_i18n    TEXT,                               -- 替代文本（多语言 JSON）· alt text (multi-locale JSON)
  sort_order  INTEGER DEFAULT 0                   -- 排序 · sort order
);

-- 演唱会歌单 · Concert songlist
CREATE TABLE IF NOT EXISTS concert_songlist (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  concert_id  INTEGER NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,  -- 演唱会编号 · concert id
  i18n        TEXT NOT NULL,                      -- 歌曲名（多语言 JSON）· song name (multi-locale JSON)
  link        TEXT,                               -- 歌曲链接 · song link
  seq         INTEGER DEFAULT 0                   -- 排序 · sort order
);

-- 城市 · Cities
CREATE TABLE IF NOT EXISTS cities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  country_i18n TEXT,                              -- 国家（多语言 JSON）· country (multi-locale JSON)
  name_i18n   TEXT NOT NULL,                      -- 城市名（多语言 JSON）· city name (multi-locale JSON)
  seq         INTEGER DEFAULT 0,                  -- 排序 · sort order
  icon        TEXT                                -- 图标 emoji · icon emoji
);

-- 许愿 · Wishes
CREATE TABLE IF NOT EXISTS wishes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  content_i18n TEXT NOT NULL,                     -- 许愿内容（多语言 JSON）· wish content (multi-locale JSON)
  likes       INTEGER DEFAULT 0,                  -- 点赞数 · like count
  liked       INTEGER DEFAULT 0                   -- 当前用户是否点赞 · whether current user liked
);

-- ==================== 站点级 SEO 设置 · Site-level SEO settings ====================
-- 说明：内容/运营维度的 SEO 参数（title / description / keywords / og:image / twitter:*）
-- Note: content/operation-level SEO params (title / description / keywords / og:image / twitter:*) are
--        moved into the database, supporting 6-locale online config without rebuild.
--       代码层始终保留回退默认值（见 server/lib/mappers.ts 的 fetchSiteSeo），DB 不可用时不降级为空。
--       The code layer keeps fallbacks (see fetchSiteSeo) so it never degrades to empty when the DB is unavailable.
-- 注意：SITE_URL（域名）属「部署维度」而非内容维度，不入库，见 nuxt.config.ts 的
-- Note: SITE_URL (domain) is a deployment concern, not content, so it is not in the DB — see nuxt.config.ts
--       runtimeConfig.public.siteUrl（环境变量 NUXT_PUBLIC_SITE_URL）。
--       runtimeConfig.public.siteUrl (env NUXT_PUBLIC_SITE_URL).

-- 站点级 SEO 设置（与语言无关的字段，强制单行）· Site settings (single row enforced)
CREATE TABLE IF NOT EXISTS site_settings (
  id              INTEGER PRIMARY KEY CHECK (id = 1),  -- 强制单行，避免重复插入 · enforce single row, avoid duplicate inserts
  og_image        TEXT,                 -- OG 图 URL 或路径（全语言共用）· OG image URL or path (shared across locales)
  twitter_site    TEXT,                 -- Twitter 账号（如 '@layicr'）· Twitter handle (e.g. '@layicr')
  twitter_creator TEXT,                 -- Twitter 创建者 · Twitter creator
  author          TEXT,                 -- 作者 · author
  robots          TEXT DEFAULT 'index, follow', -- 爬虫指令（默认 index, follow）· crawler directive (default index, follow)
  site_url        TEXT                  -- 站点正式地址（HTTPS）；运营可改，缺失回退 NUXT_PUBLIC_SITE_URL / 代码兜底
                                        -- Official site URL (HTTPS); editable by ops, falls back to NUXT_PUBLIC_SITE_URL / code default
);

-- 站点级 SEO 多语言文案（沿用 *_i18n JSON 惯例）· Site SEO copy per locale
CREATE TABLE IF NOT EXISTS site_seo_i18n (
  key         TEXT PRIMARY KEY,          -- 'site_title' | 'site_description' | 'keywords'
  value_i18n  TEXT NOT NULL             -- 多语言文案 JSON · value JSON
);

-- 种子数据（初始值与既有硬编码保持一致）· Seed data (same as former hard-coded values)
-- INSERT OR IGNORE 保证幂等：重复执行不报错，也不会覆盖运营已在库中改过的值。
-- INSERT OR IGNORE keeps it idempotent: re-running never errors nor overwrites operator-edited values.
INSERT OR IGNORE INTO site_settings (id, og_image, twitter_site, twitter_creator, author, robots, site_url)
VALUES (1, '/img/og-image.svg', '@layicr', '@layicr', 'layicr', 'index, follow', 'https://ilive.lyc.la');

INSERT OR IGNORE INTO site_seo_i18n (key, value_i18n) VALUES
  ('site_title', json_object('zh-CN','Layicr演唱会足迹','zh-Hant','Layicr演唱會足跡','en','Layicr Concert Journey','zh-HK','Layicr演唱會足跡','ja','Layicr コンサートの足跡','ko','Layicr 콘서트 발자취')),
  ('site_description', json_object('zh-CN','Layicr的个人演唱会足迹记录网站。','zh-Hant','Layicr 的個人演唱會足跡記錄網站。','en','Layicr''s personal concert journey site.','zh-HK','Layicr 嘅個人演唱會足跡記錄網站。','ja','Layicr の個人コンサートの足跡を記録するサイト。','ko','Layicr의 개인 콘서트 발자취 기록 사이트.')),
  ('keywords', json_object('zh-CN','演唱会足迹,演唱会记录','zh-Hant','演唱會足跡,演唱會記錄','en','concert journey,concert record','zh-HK','演唱會足跡,演唱會記錄','ja','コンサートの足跡,コンサート記録','ko','콘서트 발자취,콘서트 기록'));

-- ==================== 友情链接 · Friend links ====================
-- 说明：页脚社交/友情链接原先硬编码在 app/composables/useFriendLink.ts，现下沉到数据库，
-- Note: footer social/friend links were hard-coded in useFriendLink.ts; now moved to the DB,
--       支持 6 语言在线配置（沿用 *_i18n JSON 惯例）；代码层始终保留回退列表（见该 composable），
--       supporting 6-locale online config (the *_i18n JSON convention); the code keeps a fallback list (see the composable),
--       DB 为空 / 缺字段 / 查询失败时页面照常渲染，不出现空列表或空名称。
--       so the page still renders (no empty list/name) when the DB is empty / missing / failing.
--       与 SEO 同理：href 等「结构字段」入库，仅「内容/运营」维度的文案需多语言。
--       Like SEO: structural fields (href) live in the DB; only content/operation copy needs localization.

-- 友情链接 · Friend links
CREATE TABLE IF NOT EXISTS friend_links (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  href             TEXT NOT NULL UNIQUE,          -- 链接地址（唯一约束，保证种子幂等）· link href (UNIQUE, idempotent seeds)
  icon             TEXT,                          -- Font Awesome 图标类名（如 'fab fa-github'）· Font Awesome class (e.g. 'fab fa-github')
  title_i18n       TEXT NOT NULL,                -- 链接名称（多语言 JSON）· link title (multi-locale JSON)
  description_i18n TEXT,                          -- 链接描述（多语言 JSON，可选）· link description (multi-locale JSON, optional)
  seq              INTEGER DEFAULT 0,             -- 排序（越小越靠前）· sort order (smaller = earlier)
  enabled          INTEGER DEFAULT 1             -- 启用状态：1 启用 / 0 停用 · enabled: 1 on / 0 off
);

-- 种子数据（初始值与既有硬编码一致，顺序与原 friendLink.js 相同）· Seed data (same as former hard-coded list)
-- INSERT OR IGNORE 保证幂等：重复执行不报错，也不会覆盖运营已在库中改过的值。
-- INSERT OR IGNORE keeps it idempotent: re-running never errors nor overwrites operator-edited values.
INSERT OR IGNORE INTO friend_links (href, icon, title_i18n, description_i18n, seq, enabled) VALUES
  ('https://www.lyc.la', 'fas fa-globe',
   json_object('zh-CN','lyc.la','zh-Hant','lyc.la','en','lyc.la','zh-HK','lyc.la','ja','lyc.la','ko','lyc.la'),
   json_object('zh-CN','Layicr 的个人网站','zh-Hant','Layicr 的個人網站','en','Layicr''s personal site','zh-HK','Layicr 嘅個人網站','ja','Layicr の個人サイト','ko','Layicr의 개인 웹사이트'), 1, 1),
  ('https://github.com/layicr/ilive_neo', 'fab fa-github',
   json_object('zh-CN','GitHub','zh-Hant','GitHub','en','GitHub','zh-HK','GitHub','ja','GitHub','ko','GitHub'),
   json_object('zh-CN','GitHub','zh-Hant','GitHub','en','GitHub repository','zh-HK','GitHub','ja','GitHub リポジトリ','ko','GitHub 저장소'), 2, 1),
  ('https://weibo.com/layicr', 'fab fa-weibo',
   json_object('zh-CN','微博','zh-Hant','微博','en','Weibo','zh-HK','微博','ja','微博（Weibo）','ko','웨이보'),
   json_object('zh-CN','微博','zh-Hant','微博','en','Weibo profile','zh-HK','微博','ja','微博（Weibo）プロフィール','ko','웨이보 프로필'), 3, 1),
  ('https://mp.weixin.qq.com/s/S1sq45LC_iQuCLYxzoaRkw', 'fab fa-weixin',
   json_object('zh-CN','微信','zh-Hant','微信','en','WeChat','zh-HK','微信','ja','微信（WeChat）','ko','위챗'),
   json_object('zh-CN','微信','zh-Hant','微信','en','WeChat official account','zh-HK','微信','ja','微信（WeChat）公式アカウント','ko','위챗 공식 계정'), 4, 1),
  ('https://v.douyin.com/5nAiAZQoUXw/', 'fab fa-tiktok',
   json_object('zh-CN','抖音','zh-Hant','抖音','en','Douyin','zh-HK','抖音','ja','抖音（Douyin）','ko','두인'),
   json_object('zh-CN','抖音','zh-Hant','抖音','en','Douyin profile','zh-HK','抖音','ja','抖音（Douyin）プロフィール','ko','두인 프로필'), 5, 1),
  ('https://space.bilibili.com/29825132', 'fa fa-video-camera',
   json_object('zh-CN','B站','zh-Hant','B站','en','Bilibili','zh-HK','B站','ja','Bilibili（ビリビリ）','ko','빌리빌리'),
   json_object('zh-CN','哔哩哔哩','zh-Hant','嗶哩嗶哩','en','Bilibili profile','zh-HK','嗶哩嗶哩','ja','Bilibili（ビリビリ）プロフィール','ko','빌리빌리 프로필'), 6, 1),
  ('https://twitter.com/layicr', 'fab fa-twitter',
   json_object('zh-CN','推特','zh-Hant','推特','en','Twitter','zh-HK','推特','ja','Twitter（X）','ko','트위터'),
   json_object('zh-CN','推特','zh-Hant','推特','en','Twitter profile','zh-HK','推特','ja','Twitter（X）プロフィール','ko','트위터 프로필'), 7, 1),
  ('https://www.instagram.com/ilayicr', 'fab fa-instagram',
   json_object('zh-CN','Instagram','zh-Hant','Instagram','en','Instagram','zh-HK','Instagram','ja','Instagram','ko','Instagram'),
   json_object('zh-CN','Instagram','zh-Hant','Instagram','en','Instagram profile','zh-HK','Instagram','ja','Instagram プロフィール','ko','인스타그램 프로필'), 8, 1),
  ('https://www.facebook.com/layicr', 'fab fa-facebook',
   json_object('zh-CN','Facebook','zh-Hant','Facebook','en','Facebook','zh-HK','Facebook','ja','Facebook','ko','Facebook'),
   json_object('zh-CN','Facebook','zh-Hant','Facebook','en','Facebook profile','zh-HK','Facebook','ja','Facebook プロフィール','ko','페이스북 프로필'), 9, 1);

-- ==================== 访客留言板 · Guestbook ====================
-- 说明：访客留言（主留言）与回复（子留言）两张表。内容字段直接存 Unicode 文本（含 emoji），
-- Note: guestbook (parent messages) + guestbook_reply (child replies). Content stored as raw
--        Unicode text (emoji-friendly); no i18n JSON since user-generated content is single-locale.
--       is_approved：0 待审核 / 1 已通过（对外展示）/ 2 垃圾或删除。当前策略为「提交即待审核」：
--       主留言与回复写入均为 is_approved=0，GET /api/guestbook 仅返回 is_approved=1。
--       is_approved: 0 pending / 1 approved (public) / 2 spam-or-deleted. Current policy: messages and
--       replies are written with is_approved=0; public GET only returns is_approved=1.

-- 留言板 · Guestbook（主留言）
CREATE TABLE IF NOT EXISTS guestbook (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,   -- 自增主键 · auto-increment primary key
  nickname    TEXT NOT NULL,                       -- 昵称 · nickname
  email       TEXT NOT NULL,                       -- 邮箱（仅存储，不对外展示）· email (stored, never rendered)
  content     TEXT NOT NULL,                       -- 留言内容（支持 emoji 的 Unicode 文本）· content (Unicode, emoji-friendly)
  browser     TEXT NULL,                           -- 浏览器（服务端解析 UA 得到）· browser (parsed from UA server-side)
  os          TEXT NULL,                           -- 操作系统 · operating system
  user_agent  TEXT NULL,                           -- 原始 UA 字符串 · raw user-agent
  ip          TEXT NULL,                           -- 访客 IP（服务端采集，不信任前端自报）· visitor IP (server-side, never client-claimed)
  is_approved BOOLEAN DEFAULT 0,                   -- 0 待审核 / 1 已通过 / 2 删除 · 0 pending / 1 approved / 2 deleted
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间 · created at
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- 更新时间 · updated at
);

-- 索引：按时间倒序分页展示 · index for time-descending pagination
CREATE INDEX IF NOT EXISTS idx_guestbook_created ON guestbook(created_at DESC);
-- 索引：按审核状态筛选 · index for approval-status filtering
CREATE INDEX IF NOT EXISTS idx_guestbook_approved ON guestbook(is_approved);

-- 留言回复 · Guestbook replies（每条主留言的回复）
CREATE TABLE IF NOT EXISTS guestbook_reply (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,   -- 自增主键 · auto-increment primary key
  guestbook_id INTEGER NOT NULL,                  -- 关联主留言 ID · parent message id
  nickname    TEXT NOT NULL,                       -- 昵称 · nickname
  email       TEXT NULL,                           -- 邮箱（可选）· email (optional)
  content     TEXT NOT NULL,                       -- 回复内容（支持 emoji）· reply content (emoji-friendly)
  browser     TEXT NULL,                           -- 浏览器 · browser
  os          TEXT NULL,                           -- 操作系统 · os
  user_agent  TEXT NULL,                           -- 原始 UA 字符串 · raw user-agent
  ip          TEXT NULL,                           -- 访客 IP · visitor IP
  is_approved BOOLEAN DEFAULT 0,                   -- 0 待审核 / 1 已通过 / 2 删除 · 0 pending / 1 approved / 2 deleted
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间 · created at
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 更新时间 · updated at
  -- 保留外键声明；实际为软删（is_approved=2）且 SQLite 外键默认关闭，CASCADE 不作运行时保证；
  -- 回复有效性由原子 INSERT ... SELECT ... WHERE EXISTS 校验 · soft delete + atomic parent check
  FOREIGN KEY (guestbook_id) REFERENCES guestbook(id) ON DELETE CASCADE
);

-- 索引：快速查某条留言的全部回复 · index for all replies of a message
CREATE INDEX IF NOT EXISTS idx_reply_gid ON guestbook_reply(guestbook_id);
-- 索引：按审核状态筛选回复 · index for reply approval-status filtering
CREATE INDEX IF NOT EXISTS idx_reply_approved ON guestbook_reply(is_approved);