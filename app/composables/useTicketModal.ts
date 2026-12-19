/**
 * 票根模态框 composable · Ticket modal
 *
 * @description 从 main.js 的 initTicketModal 迁移而来。
 *              纯状态管理：点击「场次」统计卡片打开票根展示模态框，渲染交给模板（声明式）。
 *              搜索词同样放在共享状态：页头全局搜索可按关键词打开票根模态并预填过滤。
 */
import { useSharedState } from './useSharedState'

function getTicketModalOpen() {
  return useSharedState<boolean>('ticket:open', () => false)
}

/** 票根模态搜索词（共享态，供页头全局搜索预填）· shared search query of the ticket modal */
function getTicketSearch() {
  return useSharedState<string>('ticket:search', () => '')
}

/** 打开票根模态框 · Open ticket modal */
function openTicketModal(query: unknown = ''): void {
  // 兼容模板 `@click="openTicketModal"` 直接传事件对象的情况 · tolerate a click event passed as query
  getTicketSearch().value = typeof query === 'string' ? query : ''
  getTicketModalOpen().value = true
}

/** 关闭票根模态框 · Close ticket modal */
function closeTicketModal(): void {
  getTicketModalOpen().value = false
}

/**
 * useTicketModal 组合式入口 · Composable entry
 */
export function useTicketModal() {
  const ticketModalOpen = getTicketModalOpen()
  const ticketSearch = getTicketSearch()

  return {
    ticketModalOpen,
    ticketSearch,
    openTicketModal,
    closeTicketModal
  }
}
