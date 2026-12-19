<script setup lang="ts">
/**
 * 城市列表模态 · City list modal（叠在足迹地图之上的第二层）
 * @description 由足迹地图内的城市点 / 票根 / 「城市列表」按钮打开（openCityModal）。
 *              关闭（× 或底部「返回足迹地图」）→ 回到足迹地图；点某个城市 → 收起列表并让地图定位到该城市。
 *              Opened from inside the tour map; closing returns to the map, picking a city focuses it on the map.
 */
import { onMounted, onUnmounted } from 'vue'
import { useNavigation } from '~/composables/useNavigation'
import { useKeyboard } from '~/composables/useKeyboard'
import { useData } from '~/composables/useData'
import { useAppI18n } from '~/composables/useI18n'

const { cityModalOpen, closeCityModal, focusTourMapCity, tourMapFocus } = useNavigation()
const { localizedCities, counts, stats } = useData()
const { currentData } = useAppI18n()
/** vue-i18n 原始 t（参数插值）· raw t for interpolated copy */
const { t } = useI18n()

/** 点选城市：收起列表并请求地图定位到该城市 · pick a city → close list + focus it on the map */
function pickCity(name: string): void {
  focusTourMapCity(name)
}

/** ESC 关闭城市弹窗（打开时才消费按键）· close on Escape */
const keyboard = useKeyboard()
let unregisterEsc: (() => void) | null = null
onMounted(() => {
  unregisterEsc = keyboard.register('Escape', () => {
    if (cityModalOpen.value) { closeCityModal(); return true }
    return false
  }, 20)
})
onUnmounted(() => {
  unregisterEsc?.()
  unregisterEsc = null
})
</script>

<template>
  <div class="city-modal" id="cityModal" :class="{ active: cityModalOpen }">
    <div class="city-modal-content">
      <div class="city-modal-header">
        <button class="city-modal-close" id="closeCityModal" @click="closeCityModal">&times;</button>
        <h2 class="city-modal-title" id="city-modal-title">{{ currentData.modalTitle }}</h2>
        <div class="city-modal-sub">
          {{ t('tourMap.cityListSub', { cities: localizedCities.length, shows: stats.totalConcerts }) }}
        </div>
      </div>
      <div class="city-list" id="cityList">
        <div
          v-for="city in localizedCities"
          :key="city.id"
          class="city-item"
          :class="{ focus: tourMapFocus?.city === city.name }"
          :data-city-id="city.id"
          role="button"
          tabindex="0"
          @click="pickCity(city.name)"
          @keydown.enter.prevent="pickCity(city.name)"
        >
          <span v-if="city.icon" class="city-icon">{{ city.icon }}</span>
          <span class="city-name">{{ city.name }}</span>
          <span class="city-concerts">{{ currentData.cityList.concertsPrefix }}{{ counts[city.id] ?? 0 }}{{ currentData.cityList.concertsSuffix }}</span>
        </div>
      </div>
      <div class="city-modal-foot">
        <button type="button" id="backToTourMap" class="city-back-btn" @click="closeCityModal">
          ← {{ t('tourMap.backToMap') }}
        </button>
      </div>
    </div>
  </div>
</template>

<style>
/* 城市弹窗关闭按钮 · city modal close button */
#closeCityModal {
  position: absolute;
  top: 8px;
  right: 12px;
  border: none;
  background: transparent;
  color: #fff;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
  z-index: 10;
  padding: 4px 8px;
  transition: opacity 0.2s, transform 0.15s;
}
#closeCityModal:hover {
  opacity: 0.7;
  transform: scale(1.1);
}

/* 叠在足迹地图之上：纵向 flex，列表区滚动、底部返回条固定 · stacked on the tour map: scrollable list + fixed back bar */
.city-modal-content {
  display: flex;
  flex-direction: column;
}
.city-modal-sub {
  margin-top: 5px;
  font-size: 12px;
  opacity: 0.8;
  letter-spacing: 0.4px;
}
.city-list {
  flex: 1 1 auto;
  min-height: 0;
  max-height: none;
}
.city-item.focus {
  background: rgba(255, 122, 42, 0.16);
  box-shadow: inset 0 0 0 1px rgba(255, 140, 74, 0.65);
}
.city-item:focus-visible {
  outline: 2px solid #ffb070;
  outline-offset: 2px;
}
.city-modal-foot {
  flex: 0 0 auto;
  padding: 10px 30px 20px;
  border-top: 1px solid rgba(150, 180, 220, 0.12);
  background: rgba(16, 22, 44, 0.55);
}
.city-back-btn {
  width: 100%;
  height: 38px;
  border-radius: 999px;
  cursor: pointer;
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 0.05em;
  color: #cfdcef;
  border: 1px solid rgba(160, 190, 235, 0.3);
  background: rgba(14, 22, 38, 0.9);
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.city-back-btn:hover {
  border-color: rgba(255, 138, 74, 0.65);
  color: #ffd9b8;
  background: rgba(34, 24, 18, 0.9);
}
@media (max-width: 768px) {
  .city-modal-foot {
    padding: 10px 20px 16px;
  }
}
</style>
