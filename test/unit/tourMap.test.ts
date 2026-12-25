/**
 * 足迹地图纯函数单测 · Tour map helpers unit tests
 *
 * @description 覆盖 ~/utils/tourMap 的投影、城市别名解析、站点排序、路线弧长与标签避让逻辑。
 */
import { describe, expect, it } from 'vitest'
import {
  MAP_PROJ,
  MAP_VIEW_BOX,
  buildRouteMetrics,
  buildRoutePath,
  buildTourCities,
  buildTourStops,
  getCityCoords,
  labelTextWidth,
  mercatorY,
  normalizeCityKey,
  project,
  type TourConcertInput
} from '~/utils/tourMap'

/** 构造一场演唱会输入 · build a concert input */
function concert(partial: Partial<TourConcertInput> & { id: number; date: string }): TourConcertInput {
  return {
    artist: '歌手',
    time: null,
    concertName: '演唱会',
    poster: null,
    locationDetail: { city: '南宁', venue: '广西体育中心体育场' },
    ...partial
  }
}

describe('tourMap — 城市名归一化与坐标解析', () => {
  it('normalizeCityKey：去空白/撇号/大小写/「市」后缀', () => {
    expect(normalizeCityKey(' 南宁市 ')).toBe('南宁')
    expect(normalizeCityKey("Xi'an")).toBe('xian')
    expect(normalizeCityKey('Hong Kong')).toBe('hongkong')
    expect(normalizeCityKey('')).toBe('')
  })

  it('getCityCoords：简体 / 繁体 / 英文别名都能命中', () => {
    expect(getCityCoords('南宁')).toEqual([108.366, 22.817])
    expect(getCityCoords('南寧')).toEqual([108.366, 22.817])
    expect(getCityCoords('Nanning')).toEqual([108.366, 22.817])
    expect(getCityCoords('清远')).toEqual([113.056, 23.682])
    expect(getCityCoords('清遠')).toEqual([113.056, 23.682])
    expect(getCityCoords('Qingyuan')).toEqual([113.056, 23.682])
    expect(getCityCoords('Xi’an')).toEqual([108.94, 34.341])
    expect(getCityCoords('北京')).toEqual([116.407, 39.904])
  })

  it('getCityCoords：日语 / 韩语城市名也能命中', () => {
    expect(getCityCoords('南寧')).toEqual([108.366, 22.817])
    expect(getCityCoords(' 난닝 ')).toEqual([108.366, 22.817])
    expect(getCityCoords('深セン')).toEqual([114.058, 22.543])
    expect(getCityCoords('선전')).toEqual([114.058, 22.543])
    expect(getCityCoords('ウルムチ')).toEqual([87.617, 43.793])
    expect(getCityCoords('우루무치')).toEqual([87.617, 43.793])
    expect(getCityCoords('ハルビン')).toEqual([126.535, 45.803])
    expect(getCityCoords('하얼빈')).toEqual([126.535, 45.803])
  })

  it('getCityCoords：未知 / 空城市返回 undefined', () => {
    expect(getCityCoords('不存在的城市')).toBeUndefined()
    expect(getCityCoords('')).toBeUndefined()
    expect(getCityCoords(null)).toBeUndefined()
  })
})

describe('tourMap — 投影', () => {
  it('mercatorY 随纬度单调递增', () => {
    expect(mercatorY(20)).toBeLessThan(mercatorY(40))
  })

  it('project：北方 y 更小、东方 x 更大，且落在地图范围内', () => {
    const bj = project(116.407, 39.904)
    const gz = project(113.264, 23.129)
    const sh = project(121.473, 31.23)
    expect(bj.y).toBeLessThan(gz.y)
    expect(sh.x).toBeGreaterThan(bj.x)
    for (const p of [bj, gz, sh]) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(MAP_PROJ.W)
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(MAP_PROJ.H)
    }
  })

  it('MAP_VIEW_BOX 在四周留出边距', () => {
    expect(MAP_VIEW_BOX).toBe('-6 -6 1012.0 758.8')
  })
})

describe('tourMap — 站点构建', () => {
  it('按 日期 + 时间 + id 升序排列，一场一站', () => {
    const stops = buildTourStops([
      concert({ id: 3, date: '2026-05-03', time: '19:30' }),
      concert({ id: 1, date: '2025-11-15', time: '19:30' }),
      concert({ id: 2, date: '2026-05-03', time: '19:00' }),
      concert({ id: 4, date: '2026-05-03', time: '19:30' })
    ])
    expect(stops.map((s) => s.id)).toEqual([1, 2, 3, 4])
    expect(stops.map((s) => s.idx)).toEqual([0, 1, 2, 3])
    expect(stops[0].dateText).toBe('2025.11.15')
  })

  it('过滤掉无日期的脏数据', () => {
    const stops = buildTourStops([
      concert({ id: 1, date: '' }),
      concert({ id: 2, date: '2026-01-02' })
    ])
    expect(stops).toHaveLength(1)
    expect(stops[0].id).toBe(2)
  })

  it('未知城市回退到上一个站点坐标（首站回退地图中心），不抛错', () => {
    const stops = buildTourStops([
      concert({ id: 1, date: '2026-01-01', locationDetail: { city: '未知城', venue: 'A' } }),
      concert({ id: 2, date: '2026-01-02', locationDetail: { city: '南宁', venue: 'B' } }),
      concert({ id: 3, date: '2026-01-03', locationDetail: { city: '火星', venue: 'C' } })
    ])
    expect(stops[0].x).toBe(MAP_PROJ.W / 2)
    expect(stops[0].y).toBe(MAP_PROJ.H / 2)
    expect(stops[2].x).toBe(stops[1].x)
    expect(stops[2].y).toBe(stops[1].y)
  })

  it('空输入返回空数组', () => {
    expect(buildTourStops([])).toEqual([])
    expect(buildTourStops(null as unknown as TourConcertInput[])).toEqual([])
  })
})

describe('tourMap — 路线路径与弧长', () => {
  const stops = buildTourStops([
    concert({ id: 1, date: '2016-09-03', locationDetail: { city: '西安', venue: '陕西省体育场' } }),
    concert({ id: 2, date: '2016-10-21', locationDetail: { city: '北京', venue: '鸟巢' } }),
    concert({ id: 3, date: '2023-10-13', locationDetail: { city: '南京', venue: '南京奥体中心' } }),
    concert({ id: 4, date: '2024-12-08', locationDetail: { city: '佛山', venue: '佛山国际体育文化演艺中心' } })
  ])

  it('buildRoutePath：空站点返回空串，单站返回 M，多站每段一个 Q', () => {
    expect(buildRoutePath([])).toBe('')
    expect(buildRoutePath(stops.slice(0, 1))).toMatch(/^M[\d.]+ [\d.]+$/)
    const d = buildRoutePath(stops, 2)
    expect(d.match(/M/g)).toHaveLength(1)
    expect(d.match(/Q/g)).toHaveLength(2)
    expect(buildRoutePath(stops).match(/Q/g)).toHaveLength(3)
  })

  it('buildRouteMetrics：累计弧长单调递增，末站为总长，与完整路径一致', () => {
    const metrics = buildRouteMetrics(stops)
    expect(metrics.cum[0]).toBe(0)
    for (let i = 1; i < metrics.cum.length; i++) {
      expect(metrics.cum[i]).toBeGreaterThan(metrics.cum[i - 1])
    }
    expect(metrics.total).toBe(metrics.cum[metrics.cum.length - 1])
    expect(metrics.fullD).toBe(buildRoutePath(stops))
    expect(metrics.total).toBeGreaterThan(100)
  })

  it('buildRouteMetrics：空 / 单站安全', () => {
    expect(buildRouteMetrics([])).toEqual({ fullD: '', cum: [], total: 0 })
    const one = buildRouteMetrics(stops.slice(0, 1))
    expect(one.cum).toEqual([0])
    expect(one.total).toBe(0)
  })
})

describe('tourMap — 城市去重与标签排布', () => {
  const stops = buildTourStops([
    concert({ id: 1, date: '2025-11-15', locationDetail: { city: '南宁', venue: 'A' } }),
    concert({ id: 2, date: '2025-11-30', locationDetail: { city: '南宁', venue: 'B' } }),
    concert({ id: 3, date: '2026-05-03', locationDetail: { city: '南宁', venue: 'C' } }),
    concert({ id: 4, date: '2026-01-02', locationDetail: { city: '清远', venue: 'D' } }),
    concert({ id: 5, date: '2026-07-04', locationDetail: { city: '深圳', venue: 'E' } }),
    concert({ id: 6, date: '2026-10-17', locationDetail: { city: '广州', venue: 'F' } })
  ])

  it('同一城市合并为一个点，minIdx 取最早一站', () => {
    const cities = buildTourCities(stops)
    const nanning = cities.find((c) => c.name === '南宁')
    expect(cities).toHaveLength(4)
    expect(nanning?.stops).toHaveLength(3)
    expect(nanning?.minIdx).toBe(0)
  })

  it('标签不互相重叠且不超出地图底部', () => {
    const cities = buildTourCities(stops)
    for (let i = 0; i < cities.length; i++) {
      for (let j = i + 1; j < cities.length; j++) {
        const a = cities[i]
        const b = cities[j]
        const overlapY = Math.abs(a.ly - b.ly) < 22 - 0.01
        const overlapX = Math.min(a.x, b.x) + 200 > Math.max(a.x, b.x) // 粗略横向相交
        expect(overlapY && overlapX).toBe(false)
      }
      expect(cities[i].ly).toBeLessThanOrEqual(MAP_PROJ.H - 22 + 0.01)
      expect(cities[i].ly).toBeGreaterThanOrEqual(58 - 0.01)
    }
  })

  it('右侧边缘的城市标签放左侧，其余放右侧', () => {
    const cities = buildTourCities(stops)
    for (const c of cities) {
      expect(c.side).toBe(c.x > MAP_PROJ.W * 0.63 ? -1 : 1)
      expect(c.chipW).toBe(c.textWidth + 14)
      expect(c.chipH).toBe(27)
    }
  })

  it('空城市名不产生点；空站点返回空数组', () => {
    const empty = buildTourStops([
      concert({ id: 1, date: '2026-01-01', locationDetail: { city: '', venue: '' } })
    ])
    expect(buildTourCities(empty)).toEqual([])
    expect(buildTourCities([])).toEqual([])
  })

  it('labelTextWidth：CJK 18px / 半角 10.5px / 空格 5px', () => {
    expect(labelTextWidth('南宁')).toBe(36)
    expect(labelTextWidth('ab')).toBe(21)
    expect(labelTextWidth('a b')).toBe(26)
    expect(labelTextWidth('')).toBe(0)
  })
})
