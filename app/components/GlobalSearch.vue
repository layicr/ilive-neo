<script setup lang="ts">
/**
 * 全局搜索框 · Global search box（页头右上角，语言切换按钮左侧）
 *
 * @description 输入关键词实时匹配本地演唱会（艺人 / 演出名 / 城市 / 场馆 / 日期 / 标签）：
 *              - 下拉展示前 6 条建议，点击某条 → 平滑滚动到时间轴对应场次并高亮闪烁；
 *              - 回车 / 「查看全部 N 场结果」→ 打开票根模态并预填关键词查看全部命中；
 *              - 上下方向键选择建议，Esc 或点击外部收起。
 *              Header search box placed left of the language switcher: live suggestions that jump
 *              to the matching timeline card, Enter / "view all" opens the ticket modal pre-filtered.
 */
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useTimeline } from '~/composables/useTimeline'
import { useTicketModal } from '~/composables/useTicketModal'
import { filterConcerts, matchedTeamMembers } from '~/utils/globalSearch'
import { thumbSrc, onThumbError } from '~/utils/thumb'

const { t } = useI18n()
const { sortedConcerts, searchHitId } = useTimeline()
const { openTicketModal } = useTicketModal()

/** 最多展示的建议条数 · max suggestions shown in the dropdown */
const MAX_SUGGESTIONS = 6
/** 时间轴高亮持续时长（ms）· timeline highlight duration */
const HIT_FLASH_MS = 1800

const query = ref('')
const open = ref(false)
const activeIndex = ref(-1)
const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
let flashTimer: ReturnType<typeof setTimeout> | null = null

const hasQuery = computed(() => query.value.trim().length > 0)
/** 全部命中项 · all matches */
const matches = computed(() => filterConcerts(sortedConcerts.value, query.value))
/** 下拉展示的建议 · suggestions shown in the dropdown */
const suggestions = computed(() => matches.value.slice(0, MAX_SUGGESTIONS))
const panelOpen = computed(() => open.value && hasQuery.value)

/** 资源地址归一化（DB 里的 poster 可能无前导斜杠）· normalize a public asset path */
function assetUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path
  return `/${path}`
}

/** 查询命中的团队成员（用于建议项说明）· matched team members shown in a suggestion */
function membersText(concert: { team?: string }): string {
  return matchedTeamMembers(concert, query.value).join('、')
}

/** 建议项缩略图背景 · thumbnail background of a suggestion */
function posterStyle(concert: { poster: string | null }): Record<string, string> {
  const src = assetUrl(concert.poster)
  return src ? { backgroundImage: `url("${thumbSrc(src)}")` } : {}
}

function closePanel(): void {
  open.value = false
  activeIndex.value = -1
}

function clearQuery(): void {
  query.value = ''
  closePanel()
  inputRef.value?.focus()
}

/** 打开票根模态查看全部命中 · open the ticket modal with the query pre-filled */
function viewAll(): void {
  const q = query.value.trim()
  if (!q) return
  closePanel()
  inputRef.value?.blur()
  openTicketModal(q)
}

/** 定位到时间轴对应场次并高亮 · scroll to the matching timeline item and flash it */
function jumpToConcert(concert: { id: number }): void {
  const q = query.value.trim()
  const el = document.querySelector<HTMLElement>(`.timeline-item[data-concert-id="${concert.id}"]`)
  closePanel()
  query.value = ''
  inputRef.value?.blur()
  if (!el) {
    // 兜底：时间轴节点不可用时退回票根列表过滤 · fallback to the filtered ticket list
    if (q) openTicketModal(q)
    return
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (flashTimer) clearTimeout(flashTimer)
  // 先清空再下一帧写入：重复定位同一场次时 CSS 动画可重播
  // reset first, then set on the next frame so the CSS animation replays on repeated hits
  searchHitId.value = null
  requestAnimationFrame(() => {
    searchHitId.value = concert.id
  })
  flashTimer = setTimeout(() => {
    if (searchHitId.value === concert.id) searchHitId.value = null
    flashTimer = null
  }, HIT_FLASH_MS)
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    if (panelOpen.value) {
      e.stopPropagation()
      closePanel()
    }
    return
  }
  if (!hasQuery.value) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!open.value) open.value = true
    const n = suggestions.value.length
    if (n) activeIndex.value = (activeIndex.value + 1) % n
    return
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (!open.value) open.value = true
    const n = suggestions.value.length
    if (n) activeIndex.value = (activeIndex.value - 1 + n) % n
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    const active = activeIndex.value >= 0 ? suggestions.value[activeIndex.value] : undefined
    if (active) jumpToConcert(active)
    else viewAll()
  }
}

/** 点击组件外部收起下拉 · close on outside click */
function onDocClick(e: MouseEvent): void {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) closePanel()
}

watch(query, () => {
  activeIndex.value = -1
  open.value = hasQuery.value
})

onMounted(() => {
  document.addEventListener('click', onDocClick)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  if (flashTimer) clearTimeout(flashTimer)
  if (searchHitId.value != null) searchHitId.value = null
  flashTimer = null
})
</script>

<template>
  <div ref="rootRef" class="global-search" :class="{ open: panelOpen }">
    <div class="gs-field">
      <i class="fas fa-search gs-icon" aria-hidden="true"></i>
      <input
        id="globalSearchInput"
        ref="inputRef"
        v-model="query"
        type="text"
        class="gs-input"
        role="combobox"
        autocomplete="off"
        spellcheck="false"
        :placeholder="t('globalSearch.placeholder')"
        :aria-label="t('globalSearch.placeholder')"
        :aria-expanded="panelOpen"
        aria-controls="globalSearchPanel"
        @focus="open = hasQuery"
        @keydown="onKeydown"
      >
      <button
        v-if="hasQuery"
        type="button"
        class="gs-clear"
        :aria-label="t('globalSearch.clear')"
        :title="t('globalSearch.clear')"
        @click="clearQuery"
      >
        <i class="fas fa-times" aria-hidden="true"></i>
      </button>
    </div>

    <Transition name="gs-drop">
      <div v-show="panelOpen" id="globalSearchPanel" class="gs-panel" role="listbox">
        <template v-if="suggestions.length">
          <button
            v-for="(c, i) in suggestions"
            :key="c.id"
            type="button"
            class="gs-item"
            :class="{ active: i === activeIndex }"
            role="option"
            :aria-selected="i === activeIndex"
            @mouseenter="activeIndex = i"
            @click="jumpToConcert(c)"
          >
            <span class="gs-thumb" :style="posterStyle(c)">
              <img v-if="c.poster" :src="thumbSrc(assetUrl(c.poster))" alt="" loading="lazy" decoding="async" @error="onThumbError($event, assetUrl(c.poster))">
            </span>
            <span class="gs-info">
              <span class="gs-title">
                {{ c.artist }}<template v-if="c.concertName"> · {{ c.concertName }}</template>
              </span>
              <span class="gs-meta">
                {{ c.date }}<template v-if="c.locationDetail?.city || c.location"> · {{ c.locationDetail?.city || c.location }}</template>
              </span>
              <span v-if="membersText(c)" class="gs-meta gs-members">
                {{ t('globalSearch.members') }}{{ membersText(c) }}
              </span>
            </span>
          </button>
          <button type="button" class="gs-all" @click="viewAll">
            {{ t('globalSearch.viewAll', { n: matches.length }) }}
          </button>
        </template>
        <div v-else class="gs-empty">{{ t('globalSearch.empty') }}</div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.global-search {
  position: relative;
  font-family: inherit;
}

.gs-field {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 240px;
  max-width: 100%;
  padding: 0 12px 0 15px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 50px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s ease, border-color 0.3s ease, width 0.3s ease;
}

.global-search.open .gs-field,
.gs-field:focus-within {
  border-color: rgba(99, 126, 197, 0.65);
  box-shadow: 0 12px 30px rgba(72, 81, 173, 0.22);
}

.gs-icon {
  flex: 0 0 auto;
  color: #637ec5;
  font-size: 13px;
}

.gs-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: #2b3350;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
}

.gs-input::placeholder {
  color: #8a93b5;
  font-weight: 400;
}

.gs-clear {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(99, 126, 197, 0.14);
  color: #637ec5;
  font-size: 10px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.gs-clear:hover {
  background: rgba(99, 126, 197, 0.28);
  color: #3f4a9c;
}

.gs-panel {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 340px;
  max-width: calc(100vw - 30px);
  max-height: min(380px, calc(100vh - 90px));
  overflow-y: auto;
  padding: 7px;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 18px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.16);
  z-index: 1001;
}

.gs-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.18s ease;
}

.gs-item:hover,
.gs-item.active {
  background: #eef2ff;
}

.gs-thumb {
  flex: 0 0 40px;
  width: 40px;
  height: 40px;
  border-radius: 9px;
  overflow: hidden;
  background: linear-gradient(135deg, #dfe5f7 0%, #c5cff0 100%);
  background-size: cover;
  background-position: center;
}

.gs-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gs-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1 1 auto;
}

.gs-title {
  font-size: 13px;
  font-weight: 600;
  color: #2a3158;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gs-meta {
  font-size: 11.5px;
  color: #7a84a6;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gs-members {
  color: #4851ad;
  font-weight: 500;
}

.gs-all {
  display: block;
  width: 100%;
  margin-top: 4px;
  padding: 10px 8px 6px;
  border: 0;
  border-top: 1px solid #eef0f8;
  background: transparent;
  color: #4851ad;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  text-align: center;
  cursor: pointer;
  transition: color 0.2s ease;
}

.gs-all:hover {
  color: #2f378a;
}

.gs-empty {
  padding: 16px 10px;
  font-size: 12.5px;
  color: #7a84a6;
  text-align: center;
}

.gs-drop-enter-active,
.gs-drop-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.gs-drop-enter-from,
.gs-drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 768px) {
  .gs-field {
    width: 150px;
    height: 36px;
    padding: 0 10px 0 12px;
    gap: 6px;
  }

  .gs-input {
    font-size: 12.5px;
  }

  .gs-panel {
    position: fixed;
    top: 62px;
    left: 15px;
    right: 15px;
    width: auto;
    max-width: none;
  }
}
</style>
