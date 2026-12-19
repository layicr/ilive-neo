/**
 * 全局搜索纯函数单测 · Global search helper unit tests
 *
 * @description 覆盖 ~/utils/globalSearch 的归一化与多字段过滤逻辑。
 */
import { describe, expect, it } from 'vitest'
import type { Concert } from '~/types'
import { buildSearchText, filterConcerts, matchedTeamMembers, normalizeSearchQuery, splitTeamMembers } from '~/utils/globalSearch'

/** 构造一场演唱会 · build a concert fixture */
function concert(partial: Partial<Concert> & { id: number }): Concert {
  return {
    artist: '歌手',
    concertName: '演唱会',
    theme: '',
    location: '城市',
    locationDetail: { country: '中国', province: '省', city: '城市', venue: '场馆' },
    seat: null,
    price: null,
    date: '2025-01-01',
    time: null,
    poster: null,
    tags: [],
    description: '',
    images: [],
    video: null,
    videoUrl: null,
    songlist: [],
    hasSonglist: false,
    likes: 0,
    liked: false,
    ...partial
  } as Concert
}

const list: Concert[] = [
  concert({
    id: 1,
    artist: 'Mayday 五月天',
    team: '阿信、怪兽、石头、玛莎、冠佑',
    concertName: '回到那一天',
    location: '北京',
    locationDetail: { country: '中国', province: '北京', city: '北京', venue: '国家体育场' },
    date: '2026-05-01',
    tags: ['摇滚']
  }),
  concert({
    id: 2,
    artist: 'Jay Chou 周杰伦',
    concertName: '嘉年华',
    location: '上海',
    locationDetail: { country: '中国', province: '上海', city: '上海', venue: '梅赛德斯-奔驰文化中心' },
    date: '2025-11-15',
    tags: ['流行']
  }),
  concert({
    id: 3,
    artist: 'Eason 陈奕迅',
    concertName: 'FEAR AND DREAMS',
    location: '成都',
    locationDetail: { country: '中国', province: '四川', city: '成都', venue: '东安湖体育公园' },
    date: '2024-03-10',
    tags: ['流行', '粤语']
  })
]

describe('normalizeSearchQuery', () => {
  it('去首尾空白并转小写', () => {
    expect(normalizeSearchQuery('  MayDay  ')).toBe('mayday')
  })

  it('空值安全', () => {
    expect(normalizeSearchQuery('')).toBe('')
    expect(normalizeSearchQuery(undefined as unknown as string)).toBe('')
  })
})

describe('buildSearchText', () => {
  it('拼接艺人 / 演出名 / 城市 / 场馆 / 日期 / 标签并小写', () => {
    const text = buildSearchText(list[0]!)
    expect(text).toContain('mayday 五月天')
    expect(text).toContain('回到那一天')
    expect(text).toContain('国家体育场')
    expect(text).toContain('2026-05-01')
    expect(text).toContain('摇滚')
  })
})

describe('filterConcerts', () => {
  it('空查询返回空数组', () => {
    expect(filterConcerts(list, '')).toEqual([])
    expect(filterConcerts(list, '   ')).toEqual([])
  })

  it('按艺人匹配（大小写不敏感）', () => {
    expect(filterConcerts(list, 'mayday').map((c) => c.id)).toEqual([1])
    expect(filterConcerts(list, 'MAYDAY').map((c) => c.id)).toEqual([1])
    expect(filterConcerts(list, 'MaYdAy').map((c) => c.id)).toEqual([1])
    expect(filterConcerts(list, '周杰伦').map((c) => c.id)).toEqual([2])
  })

  it('英文演出名 / 艺人混合大小写均可命中', () => {
    expect(filterConcerts(list, 'FEAR AND DREAMS').map((c) => c.id)).toEqual([3])
    expect(filterConcerts(list, 'fear and dreams').map((c) => c.id)).toEqual([3])
    expect(filterConcerts(list, 'jAy ChOu').map((c) => c.id)).toEqual([2])
  })

  it('全角字母（NFKC 归一化）也能命中', () => {
    expect(filterConcerts(list, 'ＭＡＹＤＡＹ').map((c) => c.id)).toEqual([1])
  })

  it('按演出名 / 城市 / 场馆 / 日期 / 标签匹配', () => {
    expect(filterConcerts(list, '嘉年华').map((c) => c.id)).toEqual([2])
    expect(filterConcerts(list, '成都').map((c) => c.id)).toEqual([3])
    expect(filterConcerts(list, '东安湖').map((c) => c.id)).toEqual([3])
    expect(filterConcerts(list, '2024-03-10').map((c) => c.id)).toEqual([3])
    expect(filterConcerts(list, '粤语').map((c) => c.id)).toEqual([3])
  })

  it('多关键词空格分隔需全部命中（AND）', () => {
    expect(filterConcerts(list, '流行 陈奕迅').map((c) => c.id)).toEqual([3])
    expect(filterConcerts(list, '流行 五月天')).toEqual([])
  })

  it('保持输入顺序', () => {
    expect(filterConcerts(list, '流行').map((c) => c.id)).toEqual([2, 3])
  })

  it('无匹配返回空数组', () => {
    expect(filterConcerts(list, '不存在的演出')).toEqual([])
  })

  it('支持按团队成员查询（任意成员名）', () => {
    expect(filterConcerts(list, '阿信').map((c) => c.id)).toEqual([1])
    expect(filterConcerts(list, '冠佑').map((c) => c.id)).toEqual([1])
    expect(filterConcerts(list, '怪兽 摇滚').map((c) => c.id)).toEqual([1])
  })
})

describe('splitTeamMembers / matchedTeamMembers', () => {
  it('按「、」拆分团队成员并忽略空白', () => {
    expect(splitTeamMembers('阿信、怪兽、 石头 ')).toEqual(['阿信', '怪兽', '石头'])
    expect(splitTeamMembers('Ashin, Monster / Stone')).toEqual(['Ashin', 'Monster', 'Stone'])
    expect(splitTeamMembers(null)).toEqual([])
    expect(splitTeamMembers('')).toEqual([])
  })

  it('返回查询命中的团队成员（大小写不敏感）', () => {
    const c = { team: 'Ashin、Monster、Stone' }
    expect(matchedTeamMembers(c, 'ashin')).toEqual(['Ashin'])
    expect(matchedTeamMembers(c, 'MONSTER')).toEqual(['Monster'])
    expect(matchedTeamMembers(c, 'Ash')).toEqual(['Ashin'])
    expect(matchedTeamMembers(c, '周杰伦')).toEqual([])
    expect(matchedTeamMembers(c, '')).toEqual([])
  })
})
