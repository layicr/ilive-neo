<script setup lang="ts">
/**
 * 足迹地图弹窗 · Tour map modal（城市弹窗第一层）
 *
 * @description 城市统计卡点击后先展示的「足迹地图」：暗色星空 + 中国地图底图 + 按时间先后点亮的路线 +
 *              纪念票根 + 播放/上一站/下一站控制条。数据来自 /api/data（localizedConcerts），
 *              一场演唱会一站，按日期升序点亮；投影 / 路线 / 标签排布见 ~/utils/tourMap（纯函数，可单测）。
 *
 *              交互：左上角「城市列表」按钮 → 打开原城市列表弹窗（叠在本层之上）；
 *              点地图城市点 → 定位到该城市最早一站并提示；票根仅作展示。
 *              列表里点城市 → 收起列表并回到地图定位到该城市；右上角 × 关闭地图回首页。
 *
 *              First layer of the city popup: a dark starry tour map with a chronological glowing route,
 *              souvenir ticket and playback controls. The "Cities" button opens the original city list
 *              on top; city dots focus that city's earliest stop; the ticket is display-only; picking a
 *              city in the list focuses that stop on the map.
 */
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useNavigation } from '~/composables/useNavigation'
import { useData } from '~/composables/useData'
import { useKeyboard } from '~/composables/useKeyboard'
import { CHINA_MAP_PATH } from '~/utils/chinaMapPath'
import { thumbSrc } from '~/utils/thumb'
import {
  MAP_VIEW_BOX,
  buildTourStops,
  buildTourCities,
  buildRouteMetrics,
  type TourCityPoint
} from '~/utils/tourMap'

const { tourMapOpen, cityModalOpen, tourMapFocus, closeTourMap, openCityModal } = useNavigation()
const { localizedConcerts } = useData()
/** vue-i18n 原始 t（参数插值）· raw t for interpolated copy */
const { t } = useI18n()

// ==================== 数据派生 · Derived map data ====================
/** 站点（按时间升序，一场一站）· chronological stops */
const stops = computed(() => buildTourStops(localizedConcerts.value))
const total = computed(() => stops.value.length)
/** 去重城市 + 标签排布 · deduped cities with label layout */
const cities = computed<TourCityPoint[]>(() => buildTourCities(stops.value))
/** 路线路径与累计弧长 · route path + cumulative lengths */
const route = computed(() => buildRouteMetrics(stops.value))

/** 当前站点下标 · current stop index */
const curIndex = ref(0)
/** 是否正在播放 · playing flag */
const playing = ref(false)
/** 地图内轻提示 · in-map toast */
const toast = ref('')

/** 当前站点 · current stop (null when empty) */
const cur = computed(() => stops.value[curIndex.value] ?? null)
/** 已点亮的城市集合 · reached cities */
const reachedCities = computed(() => {
  const set = new Set<string>()
  for (let i = 0; i <= curIndex.value && i < stops.value.length; i++) {
    const name = stops.value[i]?.city
    if (name) set.add(name)
  }
  return set
})
const litShows = computed(() => (total.value ? curIndex.value + 1 : 0))
const litCities = computed(() => reachedCities.value.size)
const isAllLit = computed(() => total.value > 0 && curIndex.value === total.value - 1)

/** 路线 dashoffset（按累计弧长逐站揭示）· dashoffset revealing the route up to the current stop */
const routeStyle = computed(() => {
  const len = route.value.total
  const curLen = route.value.cum[curIndex.value] ?? 0
  return {
    strokeDasharray: `${len}`,
    strokeDashoffset: `${Math.max(0, len - curLen)}`
  }
})

/** 资源地址归一化（DB 里的 poster 可能无前导斜杠）· normalize a public asset path */
function assetUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path
  return `/${path}`
}

/** 头图：当前场次的海报（随站点切换变化，无则纯色兜底）· hero photo: current stop poster (switches per stop) */
const heroPhoto = computed(() => (cur.value?.poster ? assetUrl(cur.value.poster) : ''))
const heroKey = computed(() => cur.value?.id ?? 'empty')
const heroStyle = computed(() => (heroPhoto.value ? { backgroundImage: `url("${heroPhoto.value}")` } : {}))

/** 票根照片：当前场次海报缩略图 · ticket photo: current stop poster thumbnail */
const ticketPhotoStyle = computed(() => {
  const poster = cur.value?.poster
  return poster ? { backgroundImage: `url("${thumbSrc(assetUrl(poster))}")` } : {}
})

/** 票根场馆行 · ticket venue line */
const ticketVenue = computed(() => {
  const s = cur.value
  if (!s) return '—'
  return [s.venue, s.artist].filter(Boolean).join(' · ') || '—'
})

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

// ==================== 播放控制 · Playback ====================
const PLAY_INTERVAL = 1800
let playTimer: ReturnType<typeof setTimeout> | null = null
let openTimer: ReturnType<typeof setTimeout> | null = null
let autoplayPending = false
let toastTimer: ReturnType<typeof setTimeout> | null = null

function clearPlayTimer(): void {
  if (playTimer) {
    clearTimeout(playTimer)
    playTimer = null
  }
}

function clearOpenTimer(): void {
  if (openTimer) {
    clearTimeout(openTimer)
    openTimer = null
  }
}

function tick(): void {
  clearPlayTimer()
  if (!playing.value) return
  playTimer = setTimeout(() => {
    playTimer = null
    if (!playing.value) return
    if (curIndex.value >= total.value - 1) {
      playing.value = false
      return
    }
    curIndex.value += 1
    tick()
  }, PLAY_INTERVAL)
}

function play(): void {
  if (!total.value) return
  if (curIndex.value >= total.value - 1) curIndex.value = 0
  playing.value = true
  tick()
}

function pause(): void {
  playing.value = false
  clearPlayTimer()
}

function togglePlay(): void {
  autoplayPending = false
  if (playing.value) pause()
  else play()
}

function stepBy(delta: number): void {
  if (!total.value) return
  autoplayPending = false
  pause()
  curIndex.value = Math.max(0, Math.min(total.value - 1, curIndex.value + delta))
}

function onSpineClick(i: number): void {
  autoplayPending = false
  pause()
  curIndex.value = i
}

/** 打开地图后自动播放一次（数据未就绪时等数据到齐再播）· auto-play once after opening */
function tryStartAutoplay(): void {
  if (!autoplayPending || !tourMapOpen.value || cityModalOpen.value || !total.value) return
  autoplayPending = false
  clearOpenTimer()
  openTimer = setTimeout(() => {
    openTimer = null
    if (tourMapOpen.value && !cityModalOpen.value) play()
  }, 420)
}

function showToast(msg: string): void {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
    toastTimer = null
  }, 1800)
}

function clearToast(): void {
  if (toastTimer) {
    clearTimeout(toastTimer)
    toastTimer = null
  }
  toast.value = ''
}

// ==================== 地图交互 · Map interactions ====================
/** 打开原城市列表（叠在地图之上）· open the original city list on top of the map */
function openCityList(): void {
  autoplayPending = false
  pause()
  tourMapFocus.value = null
  openCityModal()
}

/** 点城市点：定位到该城市最早一站并提示（不再弹出城市列表）· dot click: focus that city's earliest stop */
function onCityDotClick(city: TourCityPoint): void {
  autoplayPending = false
  pause()
  tourMapFocus.value = null
  curIndex.value = city.minIdx
  showToast(t('tourMap.located', { city: city.name }))
}

function dotRadius(city: TourCityPoint): number {
  if (cur.value?.city === city.name) return 6
  return reachedCities.value.has(city.name) ? 5.2 : 4.6
}

function dotClass(city: TourCityPoint): Record<string, boolean> {
  const isNow = cur.value?.city === city.name
  const on = reachedCities.value.has(city.name)
  return { on: on && !isNow, now: isNow }
}

function labelClass(city: TourCityPoint): Record<string, boolean> {
  const isNow = cur.value?.city === city.name
  const on = reachedCities.value.has(city.name)
  return { on: on && !isNow, now: isNow }
}

// ==================== 状态联动 · State sync ====================
// 地图打开：从头自动播放；关闭：停表并清理 · opening restarts autoplay; closing clears timers
watch(tourMapOpen, (open) => {
  autoplayPending = false
  clearOpenTimer()
  clearToast()
  if (open) {
    curIndex.value = 0
    playing.value = false
    autoplayPending = true
    tryStartAutoplay()
  } else {
    pause()
  }
})

// 数据晚到（异步加载 / 语言切换）时：补播或把下标夹回有效范围 · late data: start autoplay / clamp index
watch(total, (n) => {
  if (curIndex.value > Math.max(0, n - 1)) curIndex.value = Math.max(0, n - 1)
  if (tourMapOpen.value) tryStartAutoplay()
})

// 城市列表点选城市 → 回到地图并定位到该城市（收起列表由 focusTourMapCity 完成）· focus request from city list
watch(tourMapFocus, (focus) => {
  if (!focus || !tourMapOpen.value) return
  const target = focus.city
  const idx = stops.value.findIndex(
    (s) => s.city === target || s.city.includes(target) || target.includes(s.city)
  )
  if (idx < 0) return
  autoplayPending = false
  pause()
  curIndex.value = idx
  showToast(t('tourMap.located', { city: stops.value[idx].city }))
})

// ==================== 键盘 · Keyboard ====================
const keyboard = useKeyboard()
let unregisterKeys: Array<() => void> = []

onMounted(() => {
  unregisterKeys = [
    keyboard.register(
      'Escape',
      () => {
        // 城市列表打开时由 CityModal（更高优先级）处理；这里只负责关闭地图
        if (!tourMapOpen.value || cityModalOpen.value) return false
        closeTourMap()
        return true
      },
      10
    ),
    keyboard.register(
      'ArrowLeft',
      () => {
        if (!tourMapOpen.value || cityModalOpen.value) return false
        stepBy(-1)
        return true
      },
      10
    ),
    keyboard.register(
      'ArrowRight',
      () => {
        if (!tourMapOpen.value || cityModalOpen.value) return false
        stepBy(1)
        return true
      },
      10
    ),
    keyboard.register(
      ' ',
      () => {
        if (!tourMapOpen.value || cityModalOpen.value) return false
        togglePlay()
        return true
      },
      10
    )
  ]
})

onUnmounted(() => {
  unregisterKeys.forEach((off) => off())
  unregisterKeys = []
  pause()
  clearOpenTimer()
  clearToast()
})
</script>

<template>
  <div
    id="tourMapModal"
    class="tour-map-modal"
    :class="{ active: tourMapOpen }"
    :aria-hidden="!tourMapOpen"
    role="dialog"
    aria-modal="true"
    :aria-label="t('tourMap.title')"
  >
    <div class="tm-shell">
      <!-- 顶部操作：城市列表 / 关闭 -->
      <div class="tm-topbar">
        <button id="tourMapCityListBtn" type="button" class="tm-pill-btn" @click="openCityList">
          <span class="tm-pill-ico">☰</span>{{ t('tourMap.cityList') }}
        </button>
        <button
          id="closeTourMap"
          type="button"
          class="tm-close"
          :aria-label="t('tourMap.close')"
          @click="closeTourMap"
        >×</button>
      </div>

      <div class="tm-stage">
        <!-- 头部 -->
        <header class="tm-hero">
          <Transition name="tm-hero-fade">
            <div :key="heroKey" class="tm-hero-photo" :style="heroStyle"></div>
          </Transition>
          <div class="tm-hero-mask"></div>
          <div class="tm-hero-title">
            <div class="tm-kicker">{{ t('tourMap.kicker') }}</div>
            <h2>{{ t('tourMap.title') }}</h2>
            <div class="tm-sub">{{ t('tourMap.subtitle') }}</div>
          </div>
        </header>

        <!-- 数据条 -->
        <div class="tm-stats">
          <span class="tm-hit">{{ t('tourMap.statsShows', { shows: litShows, cities: litCities }) }}</span>
          <i class="tm-sep"></i>
          <span class="tm-station">{{ t('tourMap.station', { idx: total ? curIndex + 1 : 0, total }) }}</span>
          <i class="tm-sep"></i>
          <span class="tm-now">
            <b>{{ cur?.city || '—' }}</b>
            <span v-if="cur"> / {{ cur.dateText }}</span>
          </span>
          <span v-if="isAllLit" class="tm-done-pill">{{ t('tourMap.allLit') }}</span>
        </div>

        <!-- 地图 -->
        <section class="tm-mapwrap">
          <svg
            class="tm-map"
            :viewBox="MAP_VIEW_BOX"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            :aria-label="t('tourMap.title')"
          >
            <defs>
              <filter id="tmBlurGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
              <filter id="tmTinyGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.2" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="tmChipGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g class="tm-land">
              <path :d="CHINA_MAP_PATH" />
            </g>

            <g v-if="total > 1" class="tm-route">
              <path class="tm-route-glow" :d="route.fullD" :style="routeStyle" />
              <path class="tm-route-line" :d="route.fullD" :style="routeStyle" />
            </g>

            <g class="tm-dots">
              <template v-for="c in cities" :key="'dot-' + c.name">
                <circle
                  v-if="cur?.city === c.name"
                  class="tm-halo"
                  :cx="c.x"
                  :cy="c.y"
                  r="10"
                />
                <circle
                  class="tm-dot"
                  :class="dotClass(c)"
                  :cx="c.x"
                  :cy="c.y"
                  :r="dotRadius(c)"
                />
                <circle
                  class="tm-dot-hit"
                  :cx="c.x"
                  :cy="c.y"
                  r="18"
                  role="button"
                  :aria-label="c.name"
                  @click="onCityDotClick(c)"
                />
              </template>
            </g>

            <g class="tm-labels">
              <g v-for="c in cities" :key="'lbl-' + c.name">
                <rect
                  v-if="cur?.city === c.name"
                  class="tm-chip"
                  :x="c.chipX"
                  :y="c.chipY"
                  :width="c.chipW"
                  :height="c.chipH"
                  rx="9"
                />
                <text
                  class="tm-lbl"
                  :class="labelClass(c)"
                  :x="c.tx"
                  :y="c.ly + 7"
                  :text-anchor="c.side === 1 ? 'start' : 'end'"
                >{{ c.name }}</text>
              </g>
            </g>
          </svg>
          <div v-if="!total" class="tm-empty">{{ t('tourMap.empty') }}</div>
        </section>

        <!-- 纪念票根（仅展示） -->
        <section class="tm-ticketwrap">
          <div :key="curIndex" class="tm-ticket">
            <div class="tm-stub">
              <span class="tm-no">{{ pad2(total ? curIndex + 1 : 0) }}</span>
              <span class="tm-vert">{{ t('tourMap.ticketVert') }}</span>
              <span class="tm-barcode"></span>
            </div>
            <div class="tm-body">
              <div class="tm-tk-kicker">
                {{ cur ? t('tourMap.ticketKicker', { artist: cur.artist }) : t('tourMap.title') }}
              </div>
              <div class="tm-tk-city">
                {{ cur?.city || '—' }}<small v-if="cur && t('tourMap.stationSuffix')">{{ t('tourMap.stationSuffix') }}</small>
              </div>
              <div class="tm-tk-date">{{ cur?.dateText || '—' }}</div>
              <div class="tm-tk-venue">{{ ticketVenue }}</div>
            </div>
            <div class="tm-tk-photo" :style="ticketPhotoStyle">
              <div class="tm-stamp">{{ t('tourMap.ticketStamp') }}</div>
            </div>
          </div>
        </section>

        <!-- 控制区 -->
        <section class="tm-controls">
          <div class="tm-spine">
            <i
              v-for="(s, i) in stops"
              :key="'spine-' + s.id"
              :class="{ on: i <= curIndex }"
              @click="onSpineClick(i)"
            ></i>
          </div>
          <div class="tm-ctrl-row">
            <button id="tourMapPrev" type="button" class="tm-btn" @click="stepBy(-1)">‹ {{ t('tourMap.prev') }}</button>
            <button id="tourMapPlay" type="button" class="tm-btn tm-primary" @click="togglePlay">
              {{ playing ? '❚❚ ' + t('tourMap.pause') : '▶ ' + t('tourMap.play') }}
            </button>
            <button id="tourMapNext" type="button" class="tm-btn" @click="stepBy(1)">{{ t('tourMap.next') }} ›</button>
            <span class="tm-counter"><b>{{ total ? curIndex + 1 : 0 }}</b> / {{ total }}</span>
          </div>
        </section>
      </div>

      <!-- 地图内轻提示（列表点选定位后） -->
      <Transition name="tm-toast">
        <div v-if="toast" class="tm-toast" role="status">{{ toast }}</div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
/* ================= 弹窗外壳 ================= */
.tour-map-modal {
  --tm-gold: #f2c97a;
  --tm-orange: #ff7a2a;
  --tm-text: #e9f1ff;
  --tm-muted: #8fa3bf;
  --tm-line: rgba(150, 180, 220, 0.16);
  position: fixed;
  inset: 0;
  z-index: 1990;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 4, 10, 0.88);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.32s ease, visibility 0.32s;
}
.tour-map-modal.active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.tm-shell {
  position: relative;
  width: 100%;
  max-width: 468px;
  height: 100%;
  max-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--tm-text);
  background: linear-gradient(180deg, #080e1b 0%, #05080f 42%, #03050a 100%);
  font-family: "Noto Sans SC", system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
  transform: translateY(20px) scale(0.98);
  transition: transform 0.38s cubic-bezier(0.2, 0.8, 0.25, 1);
}
.tour-map-modal.active .tm-shell {
  transform: none;
}
@media (min-width: 600px) {
  .tm-shell {
    height: min(880px, calc(100dvh - 36px));
    border-radius: 26px;
    box-shadow: 0 0 0 1px rgba(120, 160, 220, 0.12), 0 30px 90px rgba(70, 120, 255, 0.18);
  }
}

/* 星尘底纹 · star dust */
.tm-shell::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(1px 1px at 12% 18%, rgba(255, 255, 255, 0.55), transparent 60%),
    radial-gradient(1px 1px at 78% 9%, rgba(190, 215, 255, 0.5), transparent 60%),
    radial-gradient(1px 1px at 34% 63%, rgba(255, 255, 255, 0.35), transparent 60%),
    radial-gradient(1.4px 1.4px at 88% 47%, rgba(255, 220, 180, 0.45), transparent 60%),
    radial-gradient(1px 1px at 22% 88%, rgba(255, 255, 255, 0.3), transparent 60%),
    radial-gradient(1px 1px at 62% 78%, rgba(200, 225, 255, 0.4), transparent 60%);
  background-size: 320px 320px, 260px 260px, 420px 420px, 300px 300px, 380px 380px, 240px 240px;
  opacity: 0.5;
}

.tm-topbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 14px 14px 0;
  pointer-events: none;
}
.tm-pill-btn,
.tm-close {
  pointer-events: auto;
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(190, 210, 240, 0.28);
  background: rgba(8, 12, 22, 0.62);
  color: #ffd9b8;
  font-family: inherit;
  cursor: pointer;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}
.tm-pill-btn {
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  letter-spacing: 0.05em;
}
.tm-pill-btn:hover {
  border-color: rgba(255, 150, 80, 0.7);
  background: rgba(40, 24, 14, 0.8);
  color: #fff;
}
.tm-pill-ico {
  font-size: 12px;
  opacity: 0.9;
}
.tm-close {
  width: 34px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  line-height: 1;
  color: #e9f1ff;
}
.tm-close:hover {
  background: rgba(255, 122, 42, 0.28);
  border-color: rgba(255, 150, 80, 0.7);
}

.tm-stage {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
}
.tm-stage::-webkit-scrollbar {
  display: none;
}

/* ================= 头部 ================= */
.tm-hero {
  position: relative;
  height: 148px;
  overflow: hidden;
  isolation: isolate;
}
.tm-hero-photo {
  position: absolute;
  inset: 0;
  background-color: #16203a;
  background-size: cover;
  background-position: 50% 62%;
  filter: brightness(0.8) saturate(1.15) contrast(1.05);
  transform: scale(1.02);
}
/* 切换场次时头图交叉淡入淡出 · crossfade the hero photo when the stop changes */
.tm-hero-fade-enter-active,
.tm-hero-fade-leave-active {
  transition: opacity 0.5s ease;
}
.tm-hero-fade-enter-from,
.tm-hero-fade-leave-to {
  opacity: 0;
}
.tm-hero-mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(4, 6, 12, 0.42) 0%, rgba(4, 6, 12, 0.08) 40%, rgba(5, 8, 15, 0.86) 82%, #05080f 100%),
    linear-gradient(90deg, rgba(3, 5, 10, 0.78), rgba(3, 5, 10, 0) 62%);
}
.tm-hero-title {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 12px;
}
.tm-kicker {
  font-size: 9.5px;
  letter-spacing: 0.3em;
  color: rgba(255, 186, 128, 0.92);
  text-transform: uppercase;
  margin-bottom: 6px;
}
.tm-hero-title h2 {
  margin: 0;
  font-family: "Noto Serif SC", "Songti SC", "STSong", serif;
  font-weight: 900;
  font-size: 28px;
  line-height: 1.1;
  letter-spacing: 0.05em;
  background: linear-gradient(180deg, #fff3d8 6%, var(--tm-gold) 62%, #c8903c 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.tm-sub {
  margin-top: 5px;
  font-family: "Playfair Display", Georgia, serif;
  font-style: italic;
  font-size: 12.5px;
  letter-spacing: 0.16em;
  color: rgba(214, 228, 247, 0.66);
}

/* ================= 数据条 ================= */
.tm-stats {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  font-size: 11px;
  color: var(--tm-muted);
  letter-spacing: 0.03em;
  border-top: 1px solid var(--tm-line);
  border-bottom: 1px solid var(--tm-line);
  background: rgba(9, 14, 25, 0.72);
  white-space: nowrap;
  overflow: hidden;
}
.tm-hit {
  color: var(--tm-text);
  font-weight: 600;
  font-size: 11.5px;
}
.tm-hit b {
  color: var(--tm-orange);
}
.tm-station {
  color: rgba(233, 241, 255, 0.88);
}
.tm-sep {
  width: 1px;
  height: 12px;
  background: var(--tm-line);
  flex: 0 0 auto;
}
.tm-now {
  flex: 1 1 auto;
  min-width: 0;
  color: rgba(233, 241, 255, 0.9);
  overflow: hidden;
  text-overflow: ellipsis;
}
.tm-now b {
  color: var(--tm-gold);
  font-weight: 600;
}
.tm-done-pill {
  flex: 0 0 auto;
  font-size: 10px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 122, 42, 0.16);
  border: 1px solid rgba(255, 122, 42, 0.5);
  color: #ffcda6;
}

/* ================= 地图 ================= */
.tm-mapwrap {
  position: relative;
  margin-top: 2px;
}
.tm-mapwrap::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(56% 46% at 58% 42%, rgba(40, 92, 190, 0.2), rgba(6, 10, 20, 0) 72%);
  pointer-events: none;
}
.tm-map {
  display: block;
  width: 100%;
  height: auto;
}
.tm-land path {
  fill: rgba(72, 114, 190, 0.2);
  stroke: rgba(126, 176, 244, 0.26);
  stroke-width: 1.1;
  stroke-linejoin: round;
}
.tm-route-glow {
  fill: none;
  stroke: rgba(255, 122, 42, 0.55);
  stroke-width: 11;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: url(#tmBlurGlow);
  transition: stroke-dashoffset 0.9s cubic-bezier(0.35, 0.05, 0.2, 1);
}
.tm-route-line {
  fill: none;
  stroke: #ffb06a;
  stroke-width: 3.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: url(#tmTinyGlow);
  transition: stroke-dashoffset 0.9s cubic-bezier(0.35, 0.05, 0.2, 1);
}
.tm-dot {
  fill: #36506f;
  transition: fill 0.45s ease, r 0.45s ease;
}
.tm-dot.on {
  fill: #ff9a55;
}
.tm-dot.now {
  fill: #ffd7b0;
}
.tm-dot-hit {
  fill: transparent;
  cursor: pointer;
}
.tm-lbl {
  font-family: inherit;
  font-size: 18px;
  font-weight: 400;
  fill: #7d93b2;
  transition: fill 0.4s ease;
  paint-order: stroke;
  stroke: rgba(4, 7, 14, 0.78);
  stroke-width: 3.4;
  stroke-linejoin: round;
  pointer-events: none;
}
.tm-lbl.on {
  fill: #cfdcef;
}
.tm-lbl.now {
  fill: #fff;
  font-weight: 700;
}
.tm-chip {
  fill: var(--tm-orange);
  filter: url(#tmChipGlow);
  pointer-events: none;
}
.tm-halo {
  fill: none;
  stroke: #ff8a4a;
  stroke-width: 2;
  animation: tm-pulse 1.9s ease-out infinite;
  transform-box: fill-box;
  transform-origin: center;
  pointer-events: none;
}
@keyframes tm-pulse {
  0% {
    opacity: 0.85;
    r: 10;
    stroke-width: 3;
  }
  70% {
    opacity: 0;
    r: 34;
    stroke-width: 1;
  }
  100% {
    opacity: 0;
    r: 34;
  }
}
.tm-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--tm-muted);
  background: rgba(4, 7, 14, 0.45);
}

/* ================= 票根 ================= */
.tm-ticketwrap {
  padding: 2px 14px 0;
}
.tm-ticket {
  position: relative;
  display: flex;
  height: 118px;
  background: linear-gradient(155deg, #111c31 0%, #0a1322 58%, #0b1524 100%);
  border: 1px solid rgba(158, 190, 235, 0.22);
  border-radius: 13px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  overflow: hidden;
  animation: tm-swap-in 0.45s ease both;
}
.tm-ticket::before,
.tm-ticket::after {
  content: "";
  position: absolute;
  left: 57px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #04060b;
  border: 1px solid rgba(158, 190, 235, 0.22);
  z-index: 3;
}
.tm-ticket::before {
  top: -7px;
}
.tm-ticket::after {
  bottom: -7px;
}
.tm-stub {
  position: relative;
  width: 57px;
  flex: 0 0 57px;
  z-index: 2;
  background: linear-gradient(180deg, #ff9147 0%, #f2652c 52%, #dd3c22 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #2b0d03;
}
.tm-no {
  font-family: "Playfair Display", Georgia, serif;
  font-weight: 700;
  font-size: 23px;
  line-height: 1;
  letter-spacing: -0.02em;
}
.tm-vert {
  writing-mode: vertical-rl;
  font-size: 8.5px;
  letter-spacing: 0.28em;
  color: rgba(43, 13, 3, 0.78);
  font-weight: 500;
}
.tm-barcode {
  writing-mode: vertical-rl;
  width: 9px;
  height: 26px;
  opacity: 0.55;
  background: repeating-linear-gradient(180deg, #2b0d03 0 1px, transparent 1px 3px);
}
.tm-body {
  flex: 1;
  min-width: 0;
  padding: 11px 12px 10px 14px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.tm-tk-kicker {
  font-size: 8.5px;
  letter-spacing: 0.14em;
  color: rgba(160, 182, 212, 0.85);
  margin-bottom: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tm-tk-city {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.1;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tm-tk-city small {
  font-size: 11px;
  font-weight: 400;
  color: rgba(180, 200, 228, 0.8);
  margin-left: 4px;
}
.tm-tk-date {
  font-family: "Playfair Display", Georgia, serif;
  font-size: 15px;
  letter-spacing: 0.06em;
  color: var(--tm-gold);
  margin-top: 3px;
  white-space: nowrap;
}
.tm-tk-venue {
  margin-top: 5px;
  font-size: 9.5px;
  color: rgba(150, 172, 202, 0.95);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tm-tk-photo {
  position: relative;
  width: 92px;
  flex: 0 0 92px;
  background-color: #1b2740;
  background-image: linear-gradient(135deg, #2a3a5c, #16203a);
  background-size: cover;
  background-position: 58% 40%;
  filter: saturate(1.05) brightness(0.9);
}
.tm-tk-photo::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(10, 19, 34, 0.92), rgba(10, 19, 34, 0) 42%);
}
.tm-stamp {
  position: absolute;
  right: 7px;
  bottom: 8px;
  z-index: 2;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1.5px dashed rgba(255, 138, 80, 0.95);
  color: #ff9a63;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.05em;
  line-height: 1.15;
  padding: 2px;
  transform: rotate(-13deg);
  background: rgba(255, 90, 40, 0.1);
  box-shadow: 0 0 18px rgba(255, 90, 40, 0.25) inset;
}
@keyframes tm-swap-in {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* ================= 控制区 ================= */
.tm-controls {
  padding: 12px 16px 22px;
}
.tm-spine {
  display: flex;
  gap: 3px;
  margin-bottom: 12px;
}
.tm-spine i {
  flex: 1;
  height: 3px;
  border-radius: 2px;
  background: rgba(120, 150, 190, 0.2);
  transition: background 0.35s ease;
  cursor: pointer;
}
.tm-spine i.on {
  background: linear-gradient(90deg, #ff7a2a, #ffb070);
}
.tm-ctrl-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.tm-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 13px;
  border-radius: 999px;
  cursor: pointer;
  user-select: none;
  border: 1px solid rgba(160, 190, 235, 0.24);
  background: rgba(14, 22, 38, 0.9);
  color: #cfdcef;
  font-family: inherit;
  font-size: 11.5px;
  letter-spacing: 0.04em;
  transition: border-color 0.25s, background 0.25s, transform 0.1s;
}
.tm-btn:hover {
  border-color: rgba(255, 138, 74, 0.6);
  background: rgba(30, 22, 18, 0.9);
}
.tm-btn:active {
  transform: scale(0.97);
}
.tm-btn.tm-primary {
  background: linear-gradient(180deg, #ff8b42, #e8501f);
  border-color: transparent;
  color: #26100a;
  font-weight: 700;
}
.tm-counter {
  font-family: "Playfair Display", Georgia, serif;
  font-size: 12px;
  letter-spacing: 0.1em;
  color: var(--tm-muted);
  white-space: nowrap;
}
.tm-counter b {
  color: var(--tm-text);
  font-size: 15px;
}

/* ================= 轻提示 ================= */
.tm-toast {
  position: absolute;
  left: 50%;
  bottom: 26px;
  transform: translate(-50%, 0);
  z-index: 30;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 11.5px;
  letter-spacing: 0.03em;
  background: rgba(10, 16, 28, 0.9);
  color: #ffe2c8;
  border: 1px solid rgba(255, 150, 80, 0.45);
  white-space: nowrap;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.tm-toast-enter-active,
.tm-toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.tm-toast-enter-from,
.tm-toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 12px);
}
</style>
