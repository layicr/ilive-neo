/**
 * splitArtistNames —— 拼盘艺人名拆分（前端纯函数）
 *
 * @description 与服务端 `countUniqueArtists` 同口径：顿号「、」拆分 → trim → 去空。
 *              艺人列表弹窗按演唱会展示（歌手 + 团队去重，时间倒序），聚合场数口径另行保留。
 */
import { describe, it, expect } from 'vitest'
import { aggregateArtistShows, buildArtistConcertList, splitArtistNames } from '../../app/utils'

describe('splitArtistNames · 拆分拼盘艺人', () => {
  it('单歌手原样返回', () => {
    expect(splitArtistNames('周杰伦')).toEqual(['周杰伦'])
  })

  it('顿号拆分多歌手', () => {
    expect(splitArtistNames('五月天、任贤齐')).toEqual(['五月天', '任贤齐'])
  })

  it('顿号周围带空格 → trim 后拆分', () => {
    expect(splitArtistNames(' 五月天 、 任贤齐 ')).toEqual(['五月天', '任贤齐'])
  })

  it('末尾顿号 → 不计入空串', () => {
    expect(splitArtistNames('阿信、怪兽、')).toEqual(['阿信', '怪兽'])
  })

  it('空串 / null / undefined → 空数组', () => {
    expect(splitArtistNames('')).toEqual([])
    expect(splitArtistNames(null)).toEqual([])
    expect(splitArtistNames(undefined)).toEqual([])
  })
})

describe('aggregateArtistShows · 艺人弹窗场数按场次去重', () => {
  it('单人歌手的 team 等于 artist 时只计 1 场（不重复）', () => {
    expect(aggregateArtistShows([
      { artist: '周杰伦', team: '周杰伦' }
    ])).toEqual([{ name: '周杰伦', count: 1 }])
  })

  it('团队成员与歌手不同名时分别计场，且同一成员跨场累加', () => {
    const result = aggregateArtistShows([
      { artist: '五月天', team: '阿信、怪兽、石头、玛莎、冠佑' },
      { artist: 'F✦FOREVER', team: '言承旭、周渝民、吴建豪、阿信' },
      { artist: '阿信', team: '阿信' }
    ])
    expect(result.find((x) => x.name === '阿信')?.count).toBe(3)
    expect(result.find((x) => x.name === '五月天')?.count).toBe(1)
    expect(result.find((x) => x.name === '怪兽')?.count).toBe(1)
  })

  it('team 缺失时退化为仅按 artist 计场', () => {
    expect(aggregateArtistShows([
      { artist: '梁静茹' },
      { artist: '梁静茹', team: '' }
    ])).toEqual([{ name: '梁静茹', count: 2 }])
  })
})

describe('buildArtistConcertList · 艺人弹窗按演唱会分组', () => {
  it('每场演唱会一行：歌手 + 团队去重，按时间倒序', () => {
    expect(buildArtistConcertList([
      { id: 1, artist: '五月天', team: '五月天、阿信、怪兽、', concertName: '回到那一天', date: '2024-01-01', time: '19:30' },
      { id: 2, artist: '周杰伦', team: '周杰伦', concertName: '嘉年华', date: '2025-06-01', time: '19:00' }
    ])).toEqual([
      { id: 2, date: '2025-06-01', time: '19:00', concertName: '嘉年华', names: ['周杰伦'], videoUrl: null },
      { id: 1, date: '2024-01-01', time: '19:30', concertName: '回到那一天', names: ['五月天', '阿信', '怪兽'], videoUrl: null }
    ])
  })

  it('有视频外链时透传 videoUrl，空串按无链接处理', () => {
    const result = buildArtistConcertList([
      { id: 1, artist: '周杰伦', date: '2025-06-01', videoUrl: 'https://space.bilibili.com/123' },
      { id: 2, artist: '五月天', date: '2024-01-01', videoUrl: '' },
      { id: 3, artist: '任贤齐', date: '2023-01-01' }
    ])
    expect(result.map((c) => [c.id, c.videoUrl])).toEqual([
      [1, 'https://space.bilibili.com/123'],
      [2, null],
      [3, null]
    ])
  })

  it('同日按 time 倒序，同时间按 id 倒序', () => {
    const result = buildArtistConcertList([
      { id: 10, artist: 'A', date: '2024-05-01', time: '19:00' },
      { id: 11, artist: 'B', date: '2024-05-01', time: '20:00' },
      { id: 12, artist: 'C', date: '2024-05-01', time: '20:00' }
    ])
    expect(result.map((c) => c.id)).toEqual([12, 11, 10])
  })

  it('artist/team 为空（含空白顿号）时不生成该行', () => {
    expect(buildArtistConcertList([
      { id: 1, artist: '', team: ' 、 ', date: '2024-01-01' },
      { id: 2, artist: null, team: null, date: '2024-01-02' }
    ])).toEqual([])
  })
})
