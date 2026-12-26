/**
 * 足迹地图纯函数 · Tour map helpers (pure, unit-testable)
 *
 * @module utils/tourMap
 * @description 「城市弹窗 · 足迹地图」的投影、站点构建、路线路径与标签避让逻辑。
 *              全部为纯函数（无 DOM / 无 Nuxt 运行时依赖），客户端与服务端（SSR）结果一致，
 *              可直接被 vitest 覆盖（见 test/unit/tourMap.test.ts）。
 *
 *              - 投影：墨卡托 Y 轴（与底图 CHINA_MAP_PATH 生成时一致，viewBox 1000 × 746.8）
 *              - 站点：按「日期 + 时间 + id」升序排列（路线按时间先后点亮）
 *              - 路线：相邻站点之间走轻微弧线（二次贝塞尔），并累计弧长用于 dashoffset 揭示
 *              - 标签：去重城市后按左右侧 + 纵向避让排布，避免互相压住
 *
 *              Projection, stop building, arc route metrics and label layout for the tour-map modal.
 *              Pure functions only — safe on both server and client, directly unit-testable.
 */

/** 地图投影参数（与底图生成时一致）· map projection params (same as the base map) */
export const MAP_PROJ = {
  lonMin: 73.502355,
  lonMax: 135.09567,
  latMin: 17.4,
  latMax: 53.563269,
  W: 1000,
  H: 746.7964683190215
} as const

/** 视野边距（viewBox 四周留白）· view padding around the map */
export const MAP_VIEW_PAD = 6

/** 地图 viewBox 字符串 · SVG viewBox string */
export const MAP_VIEW_BOX = `${-MAP_VIEW_PAD} ${-MAP_VIEW_PAD} ${(MAP_PROJ.W + MAP_VIEW_PAD * 2).toFixed(1)} ${(MAP_PROJ.H + MAP_VIEW_PAD * 2).toFixed(1)}`

/** 城市坐标（经度, 纬度）与多语言别名 · city coordinates + locale aliases */
interface CityCoord {
  /** 简体中文名 · Simplified Chinese name */
  zh: string
  /** 繁体中文名（缺省同简体）· Traditional Chinese name */
  trad?: string
  /** 粤语名（缺省同繁体 / 简体）· Cantonese name */
  hk?: string
  /** 英文 / 拼音名（缺省同 zh）· English / pinyin name */
  en?: string
  /** 日语名 · Japanese name */
  ja?: string
  /** 韩语名 · Korean name */
  ko?: string
  /** 其它可匹配别名 · extra aliases */
  aliases?: string[]
  /** [经度, 纬度] · [lon, lat] */
  lonLat: [number, number]
}

/**
 * 内置城市坐标表（覆盖原型全部城市 + 清远；多语言别名保证 en / zh-Hant 下也能命中）
 * Built-in city coordinate table with locale aliases so lookups work in every locale.
 */
const CITY_TABLE: CityCoord[] = [
  { zh: '北京', en: 'Beijing', ja: '北京', ko: '베이징', lonLat: [116.407, 39.904] },
  { zh: '上海', en: 'Shanghai', ja: '上海', ko: '상하이', lonLat: [121.473, 31.23] },
  { zh: '天津', en: 'Tianjin', ja: '天津', ko: '톈진', lonLat: [117.201, 39.084] },
  { zh: '重庆', trad: '重慶', en: 'Chongqing', ja: '重慶', ko: '충칭', lonLat: [106.551, 29.563] },
  { zh: '广州', trad: '廣州', en: 'Guangzhou', ja: '広州', ko: '광저우', lonLat: [113.264, 23.129] },
  { zh: '深圳', en: 'Shenzhen', ja: '深セン', ko: '선전', lonLat: [114.058, 22.543] },
  { zh: '珠海', en: 'Zhuhai', ja: '珠海', ko: '주하이', lonLat: [113.576, 22.271] },
  { zh: '佛山', en: 'Foshan', ja: '仏山', ko: '포산', lonLat: [113.122, 23.029] },
  { zh: '东莞', trad: '東莞', en: 'Dongguan', ja: '東莞', ko: '둥관', lonLat: [113.751, 23.02] },
  { zh: '清远', trad: '清遠', en: 'Qingyuan', ja: '清遠', ko: '칭위안', lonLat: [113.056, 23.682] },
  { zh: '中山', en: 'Zhongshan', ja: '中山', ko: '중산', lonLat: [113.392, 22.517] },
  { zh: '汕头', trad: '汕頭', en: 'Shantou', ja: '汕頭', ko: '산터우', lonLat: [116.708, 23.371] },
  { zh: '香港', en: 'Hong Kong', aliases: ['HongKong'], ja: '香港', ko: '홍콩', lonLat: [114.169, 22.319] },
  { zh: '澳门', trad: '澳門', en: 'Macao', aliases: ['Macau'], ja: 'マカオ', ko: '마카오', lonLat: [113.549, 22.199] },
  { zh: '南宁', trad: '南寧', en: 'Nanning', ja: '南寧', ko: '난닝', lonLat: [108.366, 22.817] },
  { zh: '桂林', en: 'Guilin', ja: '桂林', ko: '구이린', lonLat: [110.29, 25.274] },
  { zh: '海口', en: 'Haikou', ja: '海口', ko: '하이커우', lonLat: [110.199, 20.044] },
  { zh: '三亚', trad: '三亞', en: 'Sanya', ja: '三亜', ko: '산야', lonLat: [109.508, 18.247] },
  { zh: '福州', en: 'Fuzhou', ja: '福州', ko: '푸저우', lonLat: [119.296, 26.074] },
  { zh: '厦门', trad: '廈門', en: 'Xiamen', ja: '廈門', ko: '샤먼', lonLat: [118.089, 24.479] },
  { zh: '泉州', en: 'Quanzhou', ja: '泉州', ko: '취안저우', lonLat: [118.676, 24.874] },
  { zh: '南昌', en: 'Nanchang', ja: '南昌', ko: '난창', lonLat: [115.858, 28.682] },
  { zh: '赣州', trad: '贛州', en: 'Ganzhou', ja: '贛州', ko: '간저우', lonLat: [114.933, 25.831] },
  { zh: '杭州', en: 'Hangzhou', ja: '杭州', ko: '항저우', lonLat: [120.155, 30.274] },
  { zh: '宁波', trad: '寧波', en: 'Ningbo', ja: '寧波', ko: '닝보', lonLat: [121.55, 29.874] },
  { zh: '温州', trad: '溫州', en: 'Wenzhou', ja: '溫州', ko: '원저우', lonLat: [120.699, 27.994] },
  { zh: '南京', en: 'Nanjing', ja: '南京', ko: '난징', lonLat: [118.796, 32.06] },
  { zh: '苏州', trad: '蘇州', en: 'Suzhou', ja: '蘇州', ko: '수저우', lonLat: [120.585, 31.299] },
  { zh: '无锡', trad: '無錫', en: 'Wuxi', ja: '無錫', ko: '우시', lonLat: [120.311, 31.491] },
  { zh: '常州', en: 'Changzhou', ja: '常州', ko: '창저우', lonLat: [119.974, 31.811] },
  { zh: '徐州', en: 'Xuzhou', ja: '徐州', ko: '쉬저우', lonLat: [117.184, 34.262] },
  { zh: '合肥', en: 'Hefei', ja: '合肥', ko: '허페이', lonLat: [117.227, 31.821] },
  { zh: '武汉', trad: '武漢', en: 'Wuhan', ja: '武漢', ko: '우한', lonLat: [114.305, 30.593] },
  { zh: '长沙', trad: '長沙', en: 'Changsha', ja: '長沙', ko: '창사', lonLat: [112.938, 28.228] },
  { zh: '郑州', trad: '鄭州', en: 'Zhengzhou', ja: '鄭州', ko: '정저우', lonLat: [113.625, 34.746] },
  { zh: '洛阳', trad: '洛陽', en: 'Luoyang', ja: '洛陽', ko: '루오양', lonLat: [112.454, 34.619] },
  { zh: '西安', en: "Xi'an", aliases: ['Xian'], ja: '西安', ko: '시안', lonLat: [108.94, 34.341] },
  { zh: '成都', en: 'Chengdu', ja: '成都', ko: '청두', lonLat: [104.066, 30.572] },
  { zh: '昆明', en: 'Kunming', ja: '昆明', ko: '쿤밍', lonLat: [102.833, 24.88] },
  { zh: '贵阳', trad: '貴陽', en: 'Guiyang', ja: '貴陽', ko: '구이양', lonLat: [106.63, 26.647] },
  { zh: '兰州', trad: '蘭州', en: 'Lanzhou', ja: '蘭州', ko: '란저우', lonLat: [103.834, 36.061] },
  { zh: '西宁', trad: '西寧', en: 'Xining', ja: '西寧', ko: '시닝', lonLat: [101.778, 36.617] },
  { zh: '银川', trad: '銀川', en: 'Yinchuan', ja: '銀川', ko: '인촨', lonLat: [106.23, 38.487] },
  { zh: '乌鲁木齐', trad: '烏魯木齊', en: 'Urumqi', ja: 'ウルムチ', ko: '우루무치', lonLat: [87.617, 43.793] },
  { zh: '拉萨', trad: '拉薩', en: 'Lhasa', ja: 'ラサ', ko: '라사', lonLat: [91.14, 29.645] },
  { zh: '呼和浩特', en: 'Hohhot', ja: 'フフホト', ko: '후허하오터', lonLat: [111.751, 40.842] },
  { zh: '石家庄', trad: '石家莊', en: 'Shijiazhuang', ja: '石家荘', ko: '스자좡', lonLat: [114.502, 38.045] },
  { zh: '太原', en: 'Taiyuan', ja: '太原', ko: '타이위안', lonLat: [112.549, 37.857] },
  { zh: '济南', trad: '濟南', en: 'Jinan', ja: '済南', ko: '지난', lonLat: [117.0, 36.651] },
  { zh: '青岛', trad: '青島', en: 'Qingdao', ja: '青島', ko: '칭다오', lonLat: [120.383, 36.067] },
  { zh: '烟台', trad: '煙台', en: 'Yantai', ja: '煙台', ko: '옌타이', lonLat: [121.448, 37.464] },
  { zh: '大连', trad: '大連', en: 'Dalian', ja: '大連', ko: '다롄', lonLat: [121.618, 38.914] },
  { zh: '沈阳', trad: '瀋陽', en: 'Shenyang', ja: '瀋陽', ko: '선양', lonLat: [123.429, 41.796] },
  { zh: '长春', trad: '長春', en: 'Changchun', ja: '長春', ko: '창춘', lonLat: [125.324, 43.887] },
  { zh: '哈尔滨', trad: '哈爾濱', en: 'Harbin', ja: 'ハルビン', ko: '하얼빈', lonLat: [126.535, 45.803] },
  { zh: '台北', trad: '臺北', en: 'Taipei', ja: '台北', ko: '타이베이', lonLat: [121.565, 25.033] },
  { zh: '高雄', en: 'Kaohsiung', ja: '高雄', ko: '가오슝', lonLat: [120.301, 22.627] }
]

/** 归一化城市名（小写、去空白/撇号/连字符/句点，去「市」/「city」后缀）· normalize a city name */
export function normalizeCityKey(name: string): string {
  return String(name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s'’`.\-]/g, '')
    .replace(/市$/, '')
    .replace(/city$/, '')
}

/** 城市名 → 坐标 查找表（由 CITY_TABLE 构建，含各语言别名）· lookup map built from CITY_TABLE */
const CITY_LOOKUP: Map<string, [number, number]> = (() => {
  const map = new Map<string, [number, number]>()
  for (const c of CITY_TABLE) {
    for (const alias of [c.zh, c.trad, c.hk, c.en, c.ja, c.ko, ...(c.aliases ?? [])]) {
      if (!alias) continue
      const key = normalizeCityKey(alias)
      if (key && !map.has(key)) map.set(key, c.lonLat)
    }
  }
  return map
})()

/** 查找城市经纬度（找不到返回 undefined）· look up a city's [lon, lat] (undefined when unknown) */
export function getCityCoords(city: string | null | undefined): [number, number] | undefined {
  const key = normalizeCityKey(city ?? '')
  if (!key) return undefined
  return CITY_LOOKUP.get(key)
}

/** 墨卡托 Y 值 · Mercator Y */
export function mercatorY(lat: number): number {
  const clamped = Math.max(Math.min(lat, 85), -85)
  return Math.log(Math.tan(Math.PI / 4 + (clamped * Math.PI) / 360))
}

const MERC_Y_MAX = mercatorY(MAP_PROJ.latMax)
const MERC_Y_MIN = mercatorY(MAP_PROJ.latMin)

/** 经纬度 → SVG 坐标（与底图投影一致）· project [lon, lat] to SVG coordinates */
export function project(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon - MAP_PROJ.lonMin) / (MAP_PROJ.lonMax - MAP_PROJ.lonMin)) * MAP_PROJ.W
  const y = ((MERC_Y_MAX - mercatorY(lat)) / (MERC_Y_MAX - MERC_Y_MIN)) * MAP_PROJ.H
  return { x, y }
}

/** 演唱会输入（仅需地图用到的字段）· minimal concert input for the map */
export interface TourConcertInput {
  id: number
  artist?: string | null
  date?: string | null
  time?: string | null
  concertName?: string | null
  poster?: string | null
  locationDetail?: { city?: string | null; venue?: string | null } | null
}

/** 地图站点（一场演唱会一站）· one map stop (one concert) */
export interface TourStop {
  /** 演唱会 id · concert id */
  id: number
  /** 站点序号（时间升序，0 起）· stop index (chronological, 0-based) */
  idx: number
  artist: string
  /** 城市名（当前语言）· city name (current locale) */
  city: string
  venue: string
  concertName: string
  /** YYYY-MM-DD · date (ISO) */
  date: string
  /** YYYY.MM.DD（展示用）· display date */
  dateText: string
  time: string | null
  poster: string | null
  /** 投影后的 SVG 坐标 · projected SVG position */
  x: number
  y: number
}

/**
 * 构建足迹地图站点（按时间先后升序；未知城市回退到上一个站点或地图中心）
 * Build chronological tour stops; unknown cities fall back to the previous stop or map centre.
 */
export function buildTourStops(concerts: readonly TourConcertInput[]): TourStop[] {
  const sorted = [...(concerts ?? [])]
    .filter((c) => c && c.date)
    .sort((a, b) => {
      const ka = `${a.date ?? ''} ${a.time ?? '00:00'} ${String(a.id).padStart(8, '0')}`
      const kb = `${b.date ?? ''} ${b.time ?? '00:00'} ${String(b.id).padStart(8, '0')}`
      return ka.localeCompare(kb)
    })

  const stops: TourStop[] = []
  let last: { x: number; y: number } | null = null
  for (let i = 0; i < sorted.length; i++) {
    const c = sorted[i]
    const city = String(c.locationDetail?.city ?? '').trim()
    const coords = getCityCoords(city)
    const pos = coords
      ? project(coords[0], coords[1])
      : last ?? { x: MAP_PROJ.W / 2, y: MAP_PROJ.H / 2 }
    last = pos
    const date = String(c.date)
    stops.push({
      id: Number(c.id),
      idx: i,
      artist: String(c.artist ?? ''),
      city,
      venue: String(c.locationDetail?.venue ?? ''),
      concertName: String(c.concertName ?? ''),
      date,
      dateText: date.replace(/-/g, '.'),
      time: c.time ?? null,
      poster: c.poster ?? null,
      x: pos.x,
      y: pos.y
    })
  }
  return stops
}

/** 路线弧线控制点（相邻站点之间轻微弯曲）· control point for the arc between two stops */
function arcControl(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number } {
  const dx = b.x - a.x
  const dy = b.y - a.y
  return { x: (a.x + b.x) / 2 - dy * 0.085, y: (a.y + b.y) / 2 + dx * 0.085 }
}

/**
 * 构建到第 upto 站为止的路线路径 · build the route path up to stop index `upto`
 * @returns SVG path `d`（空站点返回空串；单站返回 `M x y`）
 */
export function buildRoutePath(stops: readonly TourStop[], upto: number = stops.length - 1): string {
  if (!stops.length) return ''
  const end = Math.max(0, Math.min(stops.length - 1, upto))
  let d = `M${stops[0].x.toFixed(1)} ${stops[0].y.toFixed(1)}`
  for (let k = 1; k <= end; k++) {
    const a = stops[k - 1]
    const b = stops[k]
    const cp = arcControl(a, b)
    d += ` Q${cp.x.toFixed(1)} ${cp.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
  }
  return d
}

/** 二次贝塞尔弧长（数值采样，误差 < 0.1%）· quadratic Bézier arc length by sampling */
function quadraticLength(
  a: { x: number; y: number },
  cp: { x: number; y: number },
  b: { x: number; y: number },
  steps = 32
): number {
  let len = 0
  let px = a.x
  let py = a.y
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const mt = 1 - t
    const x = mt * mt * a.x + 2 * mt * t * cp.x + t * t * b.x
    const y = mt * mt * a.y + 2 * mt * t * cp.y + t * t * b.y
    len += Math.hypot(x - px, y - py)
    px = x
    py = y
  }
  return len
}

/** 路线度量（完整路径 + 每站累计弧长）· route metrics: full path + cumulative length per stop */
export interface RouteMetrics {
  /** 完整路线 path d · full route path */
  fullD: string
  /** 第 i 站对应的累计弧长（cum[0] = 0）· cumulative length at each stop */
  cum: number[]
  /** 总弧长 · total length */
  total: number
}

/** 计算路线路径与各站累计弧长（用于 stroke-dashoffset 逐站揭示）· compute route path + cumulative lengths */
export function buildRouteMetrics(stops: readonly TourStop[]): RouteMetrics {
  if (!stops.length) return { fullD: '', cum: [], total: 0 }
  const cum: number[] = [0]
  for (let k = 1; k < stops.length; k++) {
    const a = stops[k - 1]
    const b = stops[k]
    cum.push(cum[k - 1] + quadraticLength(a, arcControl(a, b), b))
  }
  return { fullD: buildRoutePath(stops, stops.length - 1), cum, total: cum[cum.length - 1] }
}

/** 城市标签点（去重后的城市 + 排布结果）· deduped city label point with layout */
export interface TourCityPoint {
  /** 城市名（当前语言）· city name */
  name: string
  x: number
  y: number
  /** 该城市最早一站的下标（点击城市点跳到这里）· earliest stop index of this city */
  minIdx: number
  /** 该城市全部站点下标 · all stop indexes of this city */
  stops: number[]
  /** 标签在点的右侧(1) 还是左侧(-1) · label side */
  side: 1 | -1
  /** 标签基线 y（避让后）· label baseline y after collision avoidance */
  ly: number
  /** 文字锚点 x · text anchor x */
  tx: number
  /** 估算文字宽度 · estimated text width */
  textWidth: number
  /** 当前站点胶囊背景矩形 · chip rect for the active city */
  chipX: number
  chipY: number
  chipW: number
  chipH: number
}

/** 标签纵向最小间距（px）· min vertical gap between labels */
const LABEL_GAP_Y = 22
/** 当前站点胶囊高度 · active-city chip height */
const CHIP_H = 27
/** 当前站点胶囊水平内边距 · active-city chip horizontal padding */
const CHIP_PAD_X = 7

/** 估算标签文字宽度（CJK 18px / 半角 10.5px，与原型排版一致）· estimate label text width */
export function labelTextWidth(text: string): number {
  let w = 0
  for (const ch of String(text ?? '')) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0x2e80) w += 18
    else if (ch === ' ') w += 5
    else w += 10.5
  }
  return w
}

/**
 * 去重城市并计算标签排布（左右侧 + 纵向避让 + 胶囊尺寸）
 * Dedupe cities from stops and lay out labels (side + vertical collision avoidance + chip size).
 */
export function buildTourCities(stops: readonly TourStop[]): TourCityPoint[] {
  const byCity = new Map<string, TourCityPoint>()
  for (const s of stops) {
    if (!s.city) continue
    const existing = byCity.get(s.city)
    if (existing) {
      existing.stops.push(s.idx)
      if (s.idx < existing.minIdx) existing.minIdx = s.idx
      continue
    }
    const textWidth = labelTextWidth(s.city)
    const side: 1 | -1 = s.x > MAP_PROJ.W * 0.63 ? -1 : 1
    byCity.set(s.city, {
      name: s.city,
      x: s.x,
      y: s.y,
      minIdx: s.idx,
      stops: [s.idx],
      side,
      ly: s.y,
      tx: 0,
      textWidth,
      chipX: 0,
      chipY: 0,
      chipW: textWidth + CHIP_PAD_X * 2,
      chipH: CHIP_H
    })
  }

  const cities = [...byCity.values()]
  // 纵向避让：先按 ly 排序，重叠的标签向下推开（跨左右两列一起算）· push overlapping labels down
  for (let pass = 0; pass < 5; pass++) {
    cities.sort((a, b) => a.ly - b.ly)
    let moved = false
    for (let i = 0; i < cities.length; i++) {
      for (let j = i + 1; j < cities.length; j++) {
        const a = cities[i]
        const b = cities[j]
        if (b.ly - a.ly >= LABEL_GAP_Y) break
        const aBoxW = a.textWidth + 6
        const bBoxW = b.textWidth + 6
        const aX0 = a.side === 1 ? a.x + 13 : a.x - 13 - aBoxW
        const aX1 = aX0 + aBoxW
        const bX0 = b.side === 1 ? b.x + 13 : b.x - 13 - bBoxW
        const bX1 = bX0 + bBoxW
        const overlapX = Math.min(aX1, bX1) - Math.max(aX0, bX0) > 2
        if (overlapX) {
          b.ly = a.ly + LABEL_GAP_Y
          moved = true
        }
      }
    }
    if (!moved) break
  }

  // 不要挤出图外（底部 22px 内，顶部不低于 58px）· keep labels inside the map
  const maxLy = cities.reduce((m, c) => Math.max(m, c.ly), 0)
  if (maxLy > MAP_PROJ.H - 22) {
    const shift = maxLy - (MAP_PROJ.H - 22)
    for (const c of cities) c.ly = Math.max(58, c.ly - shift)
  }

  // 文字锚点与当前站点胶囊矩形 · text anchor + active chip rect
  for (const c of cities) {
    c.tx = c.x + c.side * 13
    c.chipX = c.side === 1 ? c.tx - CHIP_PAD_X : c.tx + CHIP_PAD_X - c.chipW
    c.chipY = c.ly - CHIP_H / 2 + 7
  }
  return cities
}
