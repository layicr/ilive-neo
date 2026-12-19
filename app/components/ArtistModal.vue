<script setup lang="ts">
/** 艺人档案弹窗 · Artist archive modal（时间轴目录；搜索与年份筛选为组件内本地态） */
import { ref, computed, watch } from 'vue'
import { useArtistModal } from '~/composables/useArtistModal'
import { useData } from '~/composables/useData'
import { useAppI18n } from '~/composables/useI18n'

const { artistModalOpen, artistConcerts, closeArtistModal } = useArtistModal()
const { stats } = useData()
const { currentData } = useAppI18n()

/** 搜索关键词 · search keyword */
const artistSearch = ref('')
/** 年份筛选（null = 全部）· year filter (null = all) */
const selectedYear = ref<string | null>(null)

/** 按场内艺人搜索演唱会（大小写不敏感，兼容中英文）· filtered concerts by artist name */
const keywordMatches = computed(() => {
  const q = artistSearch.value.trim().toLowerCase()
  if (!q) return artistConcerts.value
  return artistConcerts.value.filter(c => c.names.some(name => name.toLowerCase().includes(q)))
})

/** 各年份场次数 · concert count per year */
const yearCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = {}
  for (const concert of artistConcerts.value) {
    const year = concert.date.slice(0, 4)
    if (/^\d{4}$/.test(year)) counts[year] = (counts[year] ?? 0) + 1
  }
  return counts
})

/** 年份倒序 · years newest first */
const years = computed(() => Object.keys(yearCounts.value).sort((a, b) => b.localeCompare(a)))

/** 搜索 + 年份筛选后的演唱会 · search and year filtered concerts */
const filteredArtistConcerts = computed(() => {
  const year = selectedYear.value
  if (!year) return keywordMatches.value
  return keywordMatches.value.filter(c => c.date.slice(0, 4) === year)
})

/** 拆分日期用于大号日期数字 · split date for timeline day badge */
function dateParts(date: string): { year: string; month: string; day: string } {
  const [year = '', month = '', day = ''] = date.split(/[.\-/]/)
  return { year, month, day }
}

function selectYear(year: string | null): void {
  selectedYear.value = year
}

// 每次打开清空上次搜索与年份筛选 · reset search and year filter on open
watch(artistModalOpen, (open) => {
  if (open) {
    artistSearch.value = ''
    selectedYear.value = null
  }
})
</script>

<template>
  <div class="artist-modal" id="artistModal" role="dialog" aria-modal="true" aria-labelledby="artistModalTitle" :class="{ active: artistModalOpen }" @click.self="closeArtistModal">
    <div class="artist-modal-content">
      <div class="artist-modal-topbar">
        <div class="artist-modal-heading">
          <span class="artist-modal-kicker">{{ currentData.artistModal.kicker }}</span>
          <h2 class="artist-modal-title" id="artistModalTitle">{{ currentData.artistModal.title }}</h2>
        </div>
        <div class="artist-modal-tools">
          <div class="songlist-search-container artist-modal-search">
            <input
              type="text"
              id="artistSearchInput"
              class="songlist-search-input"
              :placeholder="currentData.artistModal.searchPlaceholder"
              :aria-label="currentData.artistModal.searchPlaceholder"
              v-model="artistSearch"
            >
            <i class="fas fa-search songlist-search-icon"></i>
          </div>
          <button class="artist-modal-close" id="closeArtistModal" :aria-label="currentData.artistModal.closeLabel" @click="closeArtistModal">&times;</button>
        </div>
      </div>

      <div class="artist-archive-body">
        <aside class="artist-year-rail" :aria-label="currentData.artistModal.yearFilterLabel">
          <div class="artist-year-summary">
            <span class="artist-year-summary-label">{{ currentData.artistModal.kicker }}</span>
            <div class="artist-year-stats">
              <span>{{ stats.totalConcerts }} {{ currentData.concertsLabel }}</span>
              <span>{{ stats.totalCities }} {{ currentData.citiesLabel }}</span>
            </div>
          </div>
          <button type="button" class="artist-year-button" :class="{ active: selectedYear === null }" @click="selectYear(null)">
            <span>{{ currentData.artistModal.allYears }}</span>
            <span class="artist-year-count">{{ artistConcerts.length }}</span>
          </button>
          <button
            v-for="year in years"
            :key="year"
            type="button"
            class="artist-year-button"
            :class="{ active: selectedYear === year }"
            @click="selectYear(year)"
          >
            <span>{{ year }}</span>
            <span class="artist-year-count">{{ yearCounts[year] }}</span>
          </button>
        </aside>

        <div class="artist-timeline" id="artistList">
          <div v-if="filteredArtistConcerts.length === 0" class="artist-empty">{{ currentData.artistModal.empty }}</div>
          <template v-else>
            <div v-for="concert in filteredArtistConcerts" :key="concert.id" class="artist-timeline-row">
              <div class="artist-timeline-date">
                <span class="artist-timeline-day">{{ dateParts(concert.date).day }}</span>
                <span class="artist-timeline-month">{{ dateParts(concert.date).month }}{{ currentData.artistModal.monthSuffix }}</span>
              </div>
              <div class="artist-timeline-info">
                <div class="artist-timeline-names">
                  <template v-for="(name, index) in concert.names" :key="name">
                    <span class="artist-timeline-name">{{ name }}</span>
                    <span v-if="index < concert.names.length - 1" class="artist-timeline-separator">·</span>
                  </template>
                </div>
                <div class="artist-timeline-meta">
                  <span v-if="concert.concertName" class="artist-timeline-meta-item">{{ concert.concertName }}</span>
                  <span v-if="concert.concertName && concert.time" class="artist-timeline-meta-divider">/</span>
                  <span v-if="concert.time" class="artist-timeline-meta-item">{{ concert.time }}</span>
                  <span v-if="!concert.concertName && !concert.time" class="artist-timeline-meta-item">{{ concert.date }}</span>
                  <a
                    v-if="concert.videoUrl"
                    class="video-link-btn artist-video-link"
                    :href="concert.videoUrl"
                    :data-video-url="concert.videoUrl"
                    :aria-label="currentData.buttons.openVideo"
                    :title="currentData.buttons.openVideo"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i class="fas fa-video" aria-hidden="true"></i>
                  </a>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
