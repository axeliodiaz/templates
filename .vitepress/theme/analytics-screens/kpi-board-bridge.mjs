/**
 * Seam for the KPI Board block from PR #595 (`/margin/kpi-board`).
 * These screens keep local stat tiles so they do not import the unmerged module.
 * After that block lands, a host can swap the tile row for MarginKpiBoard / FelixKpiBoard
 * using the same period ids: 7d, 30d, 90d.
 */
export const KPI_BOARD_ROUTE = '/margin/kpi-board'
export const KPI_BOARD_PERIODS = ['7d', '30d', '90d']

export function kpiBoardReady() {
  return false
}
