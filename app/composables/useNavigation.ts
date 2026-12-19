/**
 * 导航 composable · Navigation
 *
 * @description 从 navigation.js 迁移而来。
 *              返回顶部、城市/视频模态框、反馈按钮。
 *              纯状态管理：渲染交给模板（声明式）。
 *              注意：触摸/滑动手势不在此处，位于 useAlbumShowcase.ts。
 */
import { CONFIG } from '~/utils/config'
import { useAppI18n } from './useI18n'
import { useSharedState } from './useSharedState'

function getBackToTopVisible() {
  return useSharedState<boolean>('nav:backToTopVisible', () => false)
}
function getCityModalOpen() {
  return useSharedState<boolean>('nav:cityModalOpen', () => false)
}
/** 足迹地图弹窗（城市弹窗第一层）· tour map modal (first layer of the city popup) */
function getTourMapOpen() {
  return useSharedState<boolean>('nav:tourMapOpen', () => false)
}
/** 城市列表点选后请求地图定位的城市 · focus request from the city list to the tour map */
function getTourMapFocus() {
  return useSharedState<{ city: string; nonce: number } | null>('nav:tourMapFocus', () => null)
}
function getVideoModalOpen() {
  return useSharedState<boolean>('nav:videoModalOpen', () => false)
}
function getVideoModalUrl() {
  return useSharedState<string>('nav:videoUrl', () => '')
}
function getVideoModalTitle() {
  return useSharedState<string>('nav:videoTitle', () => 'Loading...')
}

/** 返回顶部 · Scroll to top */
function backToTop(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

/**
 * 滚动监听：控制返回顶部按钮显隐 · Scroll listener
 * @returns 注销函数 · unregister function
 */
function initScrollListener(): () => void {
  const backToTopVisible = getBackToTopVisible()
  const onScroll = () => {
    backToTopVisible.value = window.scrollY > CONFIG.SCROLL_THRESHOLD
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  return () => window.removeEventListener('scroll', onScroll)
}

/**
 * 打开足迹地图弹窗 · Open the tour map modal
 * @description 城市统计卡的入口：先展示「足迹地图」，列表由地图内再打开（openCityModal）。
 *              Entry from the city stat card: show the tour map first; the list opens from inside it.
 */
function openTourMap(): void {
  getCityModalOpen().value = false
  getTourMapOpen().value = true
}

/** 关闭足迹地图弹窗（连同其上的城市列表）· Close the tour map modal (and the city list on top of it) */
function closeTourMap(): void {
  getCityModalOpen().value = false
  getTourMapOpen().value = false
}

/** 从城市列表点选城市：收起列表并请求地图定位到该城市 · pick a city: close list + ask the map to focus it */
function focusTourMapCity(city: string): void {
  if (!city) return
  getTourMapFocus().value = { city, nonce: Date.now() }
  getCityModalOpen().value = false
}

/** 打开城市模态框 · Open city list modal (on top of the tour map) */
function openCityModal(): void {
  const cityModalOpen = getCityModalOpen()
  cityModalOpen.value = true
}

/** 关闭城市模态框 · Close city modal */
function closeCityModal(): void {
  const cityModalOpen = getCityModalOpen()
  cityModalOpen.value = false
}

/** 打开视频模态框 · Open video modal (bilibili bvid) */
function openVideoModal(videoId: string, title?: string): void {
  if (!videoId) return
  const videoModalUrl = getVideoModalUrl()
  const videoModalOpen = getVideoModalOpen()
  const videoModalTitle = getVideoModalTitle()
  // 与原版一致：用 bvid 构造 B 站内嵌播放器地址 · same as original: build the Bilibili embed URL from bvid
  videoModalUrl.value = `https://player.bilibili.com/player.html?bvid=${videoId}&autoplay=1`
  if (title) videoModalTitle.value = title
  videoModalOpen.value = true
}

/** 关闭视频模态框 · Close video modal */
function closeVideoModal(): void {
  const videoModalOpen = getVideoModalOpen()
  const videoModalUrl = getVideoModalUrl()
  videoModalOpen.value = false
  videoModalUrl.value = ''
}



/**
 * useNavigation 组合式入口 · Composable entry
 */
export function useNavigation() {
  const backToTopVisible = getBackToTopVisible()
  const cityModalOpen = getCityModalOpen()
  const tourMapOpen = getTourMapOpen()
  const tourMapFocus = getTourMapFocus()
  const videoModalOpen = getVideoModalOpen()
  const videoModalUrl = getVideoModalUrl()
  const videoModalTitle = getVideoModalTitle()
  // 反馈按钮由 @click 事件回调触发，回调不在 setup 上下文里，不能在回调内调用 useAppI18n（会抛
  // 「Must be called at the top of a setup function」）。在 setup 内捕获 currentData，让事件回调通过闭包读取。
  // The feedback button fires from an @click handler (outside the setup context); capture currentData here
  // so the handler can read it via closure instead of calling useAppI18n() inside the callback.
  const { currentData } = useAppI18n()

  let stopScrollListener: (() => void) | null = null

  onMounted(() => {
    stopScrollListener = initScrollListener()
  })

  onUnmounted(() => {
    stopScrollListener?.()
    stopScrollListener = null
  })

  /** 打开反馈链接 · Open feedback link */
  function openFeedback(): void {
    const url = CONFIG.GITHUB_ISSUES_URL
    // 标题/正文含非 ASCII 字符（中文/换行等），必须 encodeURIComponent，否则浏览器会把 URL 视为非法而报错。
    // Title/body contain non-ASCII chars; encodeURIComponent is required or the browser rejects the URL.
    const title = encodeURIComponent(currentData.value.feedback.urlTitle)
    const body = encodeURIComponent(currentData.value.feedback.urlBody)
    window.open(`${url}?title=${title}&body=${body}`, '_blank', 'noopener')
  }

  return {
    backToTopVisible,
    cityModalOpen,
    tourMapOpen,
    tourMapFocus,
    videoModalOpen,
    videoModalUrl,
    videoModalTitle,
    backToTop,
    openTourMap,
    closeTourMap,
    focusTourMapCity,
    openCityModal,
    closeCityModal,
    openVideoModal,
    closeVideoModal,
    openFeedback
  }
}
