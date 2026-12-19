/**
 * 全局搜索纯函数 · Global search helpers
 *
 * @description 供页头搜索框使用：在本地化后的演唱会列表中按关键词过滤。
 *              匹配字段：艺人 / 团队 / 演出名 / 主题 / 城市 / 省份 / 国家 / 场馆 / 日期 / 标签。
 *              多关键词以空格分隔，需全部命中（AND）；大小写不敏感；保持输入顺序（最新在前）。
 *              Pure helpers for the header search box: filter localized concerts by keyword.
 */
import type { Concert } from '~/types'

/** 大小写折叠（NFKC 归一化全角字母 + 转小写）· case folding (NFKC for full-width letters + lowercase) */
function foldCase(text: string): string {
  return text.normalize('NFKC').toLowerCase()
}

/** 归一化查询词 · normalize a raw query string */
export function normalizeSearchQuery(query: string): string {
  return foldCase(String(query ?? '')).trim()
}

/** 单场演唱会的可搜索文本（已做大小写折叠）· searchable case-folded text of one concert */
export function buildSearchText(concert: Concert): string {
  const detail = concert.locationDetail
  return foldCase(
    [
      concert.artist,
      concert.team ?? '',
      concert.concertName,
      concert.theme ?? '',
      concert.location,
      detail?.country ?? '',
      detail?.province ?? '',
      detail?.city ?? '',
      detail?.venue ?? '',
      concert.date,
      ...(concert.tags ?? [])
    ]
      .filter(Boolean)
      .join(' ')
  )
}

/**
 * 拆分团队成员 · split team members
 * @description 团队字段以「、」分隔（兼容中英文逗号 / 斜杠）；空值返回空数组
 */
export function splitTeamMembers(team: string | null | undefined): string[] {
  return String(team ?? '')
    .split(/[、,，/]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/**
 * 查询命中的团队成员 · team members matched by the query
 * @description 用于搜索建议里展示「成员：xxx」，让按团队成员查询的结果有明确命中说明
 */
export function matchedTeamMembers(concert: Pick<Concert, 'team'>, query: string): string[] {
  const tokens = normalizeSearchQuery(query).split(/\s+/).filter(Boolean)
  if (!tokens.length) return []
  return splitTeamMembers(concert.team).filter((m) => {
    const folded = foldCase(m)
    return tokens.some((tok) => folded.includes(tok))
  })
}

/**
 * 过滤匹配的演唱会 · filter concerts matching the query
 * @returns 空查询返回空数组（不展示推荐）；否则返回全部命中项（保持输入顺序）
 */
export function filterConcerts(concerts: readonly Concert[], query: string): Concert[] {
  const q = normalizeSearchQuery(query)
  if (!q) return []
  const tokens = q.split(/\s+/).filter(Boolean)
  if (!tokens.length) return []
  const hits: Concert[] = []
  for (const c of concerts) {
    const text = buildSearchText(c)
    if (tokens.every((tok) => text.includes(tok))) hits.push(c)
  }
  return hits
}
