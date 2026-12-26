/**
 * SEO 工具（多语言）· Locale-aware SEO helpers
 *
 * @module utils/seo
 * @description 纯函数与常量，供 app/app.vue（htmlAttrs.lang / hreflang / og:locale）与
 *              app/pages/index.vue（动态描述）复用；不依赖 Nuxt 运行时，
 *              因此可被 vitest 直接单测（见 test/unit/i18n.test.ts）。
 *
 *              hreflang 由 app.vue 统一生成并使用稳定 key，页面级不再重复输出。
 */

import type { Locale } from '../types'
import { ARTIST_DELIMITER, DEFAULT_LOCALE, LOCALE_LANG, LOCALES } from '../../server/lib/locales'

/**
 * 站点地址的代码级兜底值 · Last-resort site URL
 * @description 优先级链：DB site_settings.site_url（运营可改）→ runtimeConfig.public.siteUrl
 *              （环境变量 NUXT_PUBLIC_SITE_URL）→ 此常量。换域名优先改 DB / 环境变量，
 *              尽量避免直接改源码。
 */
export const DEFAULT_SITE_URL = 'https://ilive.lyc.la'

/**
 * 解析实际生效的站点地址（去掉尾部斜杠）· Resolve the effective site URL
 * @param configured runtimeConfig.public.siteUrl 的取值 · value from runtimeConfig.public.siteUrl
 */
export function resolveSiteUrl(configured?: string | null): string {
  const value = typeof configured === 'string' ? configured.trim() : ''
  return (value || DEFAULT_SITE_URL).replace(/\/+$/, '')
}

/**
 * 图片路径 → 绝对 URL（og:image / twitter:image 用）· Relative image path → absolute URL
 * @param image   已是 http(s) 绝对 URL 时原样返回；以 `/` 开头（或无前导斜杠）的站点相对路径拼到 siteUrl 后
 * @param siteUrl 生效的站点地址 · effective site URL
 */
export function toAbsoluteImageUrl(image: string, siteUrl: string = DEFAULT_SITE_URL): string {
  const path = (image ?? '').trim()
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const base = resolveSiteUrl(siteUrl)
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

/** 语言顺序（hreflang 输出顺序）· Locale order（源自 server/lib/locales 单一真源） */
export const SEO_LOCALES: readonly Locale[] = LOCALES

/** locale → BCP-47 标签 · Locale → BCP-47 tag（单一真源，与 nuxt.config i18n.locales[].lang 同源） */
export { LOCALE_LANG, ARTIST_DELIMITER }

/** BCP-47 → Open Graph locale（下划线分隔，如 zh-CN → zh_CN）· OG locale format */
export function toOgLocale(lang: string): string {
  return lang.replace('-', '_')
}

/** locale → 站点绝对 URL（默认语言无前缀）· Absolute URL per locale */
export function toLocaleUrl(code: string, siteUrl: string = DEFAULT_SITE_URL): string {
  return code === DEFAULT_LOCALE ? `${siteUrl}/` : `${siteUrl}/${code}`
}

/**
 * hreflang link 的稳定去重 key · Stable dedupe key for hreflang links
 * @description hreflang link 使用稳定 key，统一由 app/app.vue 发射，避免与页面级同名 link 冲突。
 */
export function hreflangKey(hreflang: string): string {
  return `i18n-hreflang-${hreflang}`
}

/** hreflang link 结构 · hreflang link shape */
export interface HreflangLink {
  rel: 'alternate'
  hreflang: string
  href: string
  key: string
}

/**
 * 构建 hreflang link 列表（默认全部语言 + x-default）· Build hreflang links
 * @param codes   参与输出的 locale code 列表 · locale codes to output
 * @param siteUrl 站点地址（便于测试注入）· site URL (injectable for tests)
 */
export function buildHreflangLinks(
  codes: readonly string[] = SEO_LOCALES,
  siteUrl: string = DEFAULT_SITE_URL
): HreflangLink[] {
  return [
    ...codes.map((code) => {
      const hreflang = LOCALE_LANG[code as Locale] ?? code
      return {
        rel: 'alternate' as const,
        hreflang,
        href: toLocaleUrl(code, siteUrl),
        key: hreflangKey(hreflang)
      }
    }),
    {
      rel: 'alternate' as const,
      hreflang: 'x-default',
      href: `${siteUrl}/`,
      key: hreflangKey('x-default')
    }
  ]
}

/** 各语言的站点描述模板（`{artists}` 为艺人串占位符）· Description templates per locale */
export const DESCRIPTION_TEMPLATES: Record<Locale, { withArtists: string; withoutArtists: string }> = {
  'zh-CN': {
    withArtists: 'Layicr的个人演唱会足迹记录网站，记录观看{artists}等歌手演唱会的美好回忆。',
    withoutArtists: 'Layicr的个人演唱会足迹记录网站。'
  },
  en: {
    withArtists:
      "Layicr's personal concert journey site, documenting memories of watching concerts by {artists} and more.",
    withoutArtists: "Layicr's personal concert journey site."
  },
  'zh-Hant': {
    withArtists: 'Layicr 的個人演唱會足跡記錄網站，記錄觀看{artists}等歌手演唱會的美好回憶。',
    withoutArtists: 'Layicr 的個人演唱會足跡記錄網站。'
  },
  'zh-HK': {
    withArtists: 'Layicr 嘅個人演唱會足跡記錄網站，記錄睇{artists}等歌手演唱會嘅美好回憶。',
    withoutArtists: 'Layicr 嘅個人演唱會足跡記錄網站。'
  },
  ja: {
    withArtists: 'Layicr の個人コンサートの足跡を記録するサイト。{artists}をはじめとするアーティストのライブを観た素敵な思い出を綴っています。',
    withoutArtists: 'Layicr の個人コンサートの足跡を記録するサイト。'
  },
  ko: {
    withArtists: 'Layicr의 개인 콘서트 발자취 기록 사이트. {artists} 등 아티스트의 콘서트를 관람한 소중한 추억을 담고 있습니다.',
    withoutArtists: 'Layicr의 개인 콘서트 발자취 기록 사이트.'
  }
}

/**
 * 构建站点描述（有艺人时插入艺人串）· Build locale-aware site description
 * @param locale     当前语言 · current locale
 * @param artistList 当前语言下的艺人串（空串表示无艺人）· artists joined text
 */
export function buildSiteDescription(locale: Locale, artistList: string): string {
  const tpl = DESCRIPTION_TEMPLATES[locale] ?? DESCRIPTION_TEMPLATES[DEFAULT_LOCALE]
  return artistList ? tpl.withArtists.replace('{artists}', artistList) : tpl.withoutArtists
}

/**
 * JSON-LD 安全序列化 · XSS-safe JSON-LD serialization
 *
 * @description `<script type="application/ld+json">` 的内容由浏览器按脚本原始文本解析：数据里只要出现
 *              字面的 `</script>` 就会提前闭合标签，其余内容可能被当作新的 `<script>` 执行 ——
 *              演唱会名 / 描述来自数据库，一旦被污染就是 SSR 存储型 XSS。`JSON.stringify` 不会转义 `<`。
 *
 *              当前 unhead 会隐式把 `<` 写成 `\u003C`，但这属于第三方行为，不能作为安全边界；
 *              此处显式转义 `< > &` 与 U+2028 / U+2029。它们都是 JSON 合法转义，
 *              `JSON.parse` 与搜索引擎解析后会还原原字符，数据保真且不会闭合标签。
 *
 *              JSON.stringify alone is NOT safe for inline JSON-LD: a literal `</script>` in DB-driven
 *              concert names closes the tag. Escape `< > &` and line separators as JSON \u escapes
 *              (round-trip safe) instead of relying on unhead's implicit escaping.
 */
const JSON_LD_ESCAPES: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029'
}

export function serializeJsonLd(value: unknown): string {
  const json = JSON.stringify(value)
  // undefined / function / symbol 等不可序列化输入退化为合法 JSON，避免 innerHTML 变成 "undefined"
  if (typeof json !== 'string') return 'null'
  return json.replace(/[<>&\u2028\u2029]/g, (ch) => JSON_LD_ESCAPES[ch] ?? ch)
}
