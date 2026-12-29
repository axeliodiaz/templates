/** Shared Agent Activity Log helpers (SSR-safe; no DOM). */

export const KIND_SR_LABEL = {
  read: 'Read',
  edit: 'Edit',
  tool: 'Tool',
  message: 'Message',
  test: 'Test',
  ask: 'Question',
  done: 'Done',
  error: 'Error',
}

/** @param {string} id */
export function hashAgentId(id) {
  let h = 2166136261
  const s = String(id)
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

/** 3×3 pixel mark from agent id (boolean cells row-major). */
export function agentMarkCells(id) {
  const h = hashAgentId(id)
  return Array.from({ length: 9 }, (_, i) => Boolean((h >> (i % 16)) & 1))
}

/** @param {Date | string | number | undefined} at */
export function defaultFormatTime(at) {
  const d = at instanceof Date ? at : new Date(at ?? Date.now())
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/** @param {Date | string | number | undefined} at */
export function toIsoDatetime(at) {
  const d = at instanceof Date ? at : new Date(at ?? Date.now())
  return Number.isFinite(d.getTime()) ? d.toISOString() : ''
}

/**
 * Display blocks: optional group headings then entry rows in input order.
 * @param {import('./agent-activity-log-types').ActivityEntry[]} entries
 */
export function groupDisplayBlocks(entries) {
  /** @type {{ kind: 'group', label: string } | { kind: 'entry', entry: import('./agent-activity-log-types').ActivityEntry, index: number }}[]} */
  const blocks = []
  let lastGroup
  entries.forEach((entry, index) => {
    if (entry.group && entry.group !== lastGroup) {
      blocks.push({ kind: 'group', label: entry.group })
      lastGroup = entry.group
    }
    blocks.push({ kind: 'entry', entry, index })
  })
  return blocks
}

/**
 * Lane indices for threads (1-based column offset from main).
 * @param {import('./agent-activity-log-types').ActivityEntry[]} entries
 */
export function threadLaneMap(entries) {
  /** @type {Map<string, number>} */
  const map = new Map()
  let lane = 0
  for (const entry of entries) {
    const t = entry.thread
    if (t && !map.has(t)) {
      lane += 1
      map.set(t, lane)
    }
  }
  return map
}

/** First global index of each thread; fork attaches to previous main-line entry index. */
export function threadMeta(entries) {
  const lanes = threadLaneMap(entries)
  /** @type {Map<string, { firstIndex: number, forkAfterIndex: number, merged: boolean }>} */
  const meta = new Map()
  const mergedThreads = new Set()
  entries.forEach((entry, index) => {
    if (entry.merges?.length) {
      for (const t of entry.merges) mergedThreads.add(t)
    }
  })
  entries.forEach((entry, index) => {
    const t = entry.thread
    if (!t || meta.has(t)) return
    let forkAfterIndex = -1
    for (let i = index - 1; i >= 0; i -= 1) {
      if (!entries[i].thread) {
        forkAfterIndex = i
        break
      }
    }
    meta.set(t, { firstIndex: index, forkAfterIndex, merged: mergedThreads.has(t) })
  })
  return { lanes, meta, mergedThreads }
}

export function hasRunningEntry(entries) {
  return entries.some((e) => (e.status ?? 'done') === 'running')
}

/** @param {import('./agent-activity-log-types').ActivityEntry[]} entries */
export function headerCountLabel(entries, { workingLabel = 'Working' } = {}) {
  if (hasRunningEntry(entries)) return workingLabel
  const n = entries.length
  return n === 1 ? '1 step' : `${n} steps`
}