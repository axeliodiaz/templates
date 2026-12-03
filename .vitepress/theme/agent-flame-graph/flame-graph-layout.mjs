export const FLAME_MODES = [
  { id: 'time', label: 'Time' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'cost', label: 'Cost' },
]

export function fmtSec(sec) {
  if (sec === 0) return '0s'
  const rounded = Math.round(sec * 10) / 10
  return Number.isInteger(rounded) ? `${rounded}s` : `${rounded.toFixed(1)}s`
}

export function fmtTokens(tokens) {
  if (tokens === 0) return '0'
  if (tokens >= 1000) {
    const k = tokens / 1000
    const rounded = Math.round(k * 10) / 10
    return Number.isInteger(rounded) ? `${rounded}K` : `${rounded.toFixed(1)}K`
  }
  return String(Math.round(tokens))
}

export function fmtCost(cost) {
  if (cost === 0) return '$0'
  return `$${cost.toFixed(2)}`
}

export function fmtMetric(span, mode) {
  if (mode === 'tokens') return fmtTokens(span.tokens)
  if (mode === 'cost') return fmtCost(span.cost)
  return fmtSec(span.durationSec)
}

export function fmtTick(value, mode) {
  if (mode === 'tokens') return fmtTokens(value)
  if (mode === 'cost') return fmtCost(value)
  return fmtSec(value)
}

export function fmtKindLabel(kind) {
  if (kind === 'agent') return 'Agent'
  if (kind === 'model') return 'Model'
  if (kind === 'tool') return 'Tool'
  return 'Span'
}

export function fmtStatusLabel(status) {
  return status === 'running' ? 'Running' : 'Complete'
}

function metricValue(span, mode) {
  if (mode === 'tokens') return span.tokens
  if (mode === 'cost') return span.cost
  return span.durationSec
}

function classifyDensity(widthPct, kind) {
  if (kind === 'tool' && widthPct < 6.5) return 'chip'
  if (widthPct < 4.2) return 'chip'
  if (widthPct < 7.5) return 'narrow'
  if (widthPct < 14) return 'medium'
  return 'wide'
}

/**
 * Computes normalized desktop flame geometry, ruler ticks, and depth-first
 * mobile list rows for a given metric mode ('time' | 'tokens' | 'cost').
 */
export function computeFlameLayout(def, mode = 'time') {
  const spans = def?.spans ?? []
  const byId = new Map(spans.map((s) => [s.id, s]))
  const childrenByParent = new Map()
  for (const s of spans) {
    const key = s.parentId ?? '__root__'
    if (!childrenByParent.has(key)) childrenByParent.set(key, [])
    childrenByParent.get(key).push(s)
  }

  const axisCfg = def?.run?.axis?.[mode] ?? { max: 45, ticks: [0, 15, 30, 45], playhead: 32.4 }
  const axisMax = axisCfg.max || 1
  const ticks = (axisCfg.ticks ?? []).map((value) => ({
    value,
    label: fmtTick(value, mode),
    leftPct: (value / axisMax) * 100,
  }))
  const playheadPct = Math.min(100, Math.max(0, ((axisCfg.playhead ?? 0) / axisMax) * 100))

  const positions = new Map()
  if (mode === 'time') {
    for (const s of spans) {
      positions.set(s.id, { start: s.startSec, value: s.durationSec })
    }
  } else {
    const roots = childrenByParent.get('__root__') ?? []
    const placeSubtree = (span, startVal) => {
      const val = metricValue(span, mode)
      positions.set(span.id, { start: startVal, value: val })
      const kids = childrenByParent.get(span.id) ?? []
      let cursor = startVal
      for (const kid of kids) {
        placeSubtree(kid, cursor)
        cursor += metricValue(kid, mode)
      }
    }
    let rootCursor = 0
    for (const r of roots) {
      placeSubtree(r, rootCursor)
      rootCursor += metricValue(r, mode)
    }
  }

  const maxDepth = spans.reduce((m, s) => Math.max(m, s.depth), 0)
  const rows = Array.from({ length: maxDepth + 1 }, () => [])
  const rootSpan = spans.find((s) => s.parentId === null) ?? spans[0]
  const rootVal = rootSpan ? metricValue(rootSpan, mode) || 1 : 1

  const layoutById = new Map()
  for (const s of spans) {
    const pos = positions.get(s.id) ?? { start: 0, value: metricValue(s, mode) }
    const leftPct = (pos.start / axisMax) * 100
    const widthPct = (pos.value / axisMax) * 100
    const ratio = Math.min(1, Math.max(0, pos.value / rootVal))
    const item = {
      ...s,
      leftPct,
      widthPct,
      ratio,
      density: classifyDensity(widthPct, s.kind),
      metricText: fmtMetric(s, mode),
    }
    layoutById.set(s.id, item)
    rows[s.depth]?.push(item)
  }

  const treeList = []
  const visit = (parentId) => {
    const kids = childrenByParent.get(parentId ?? '__root__') ?? []
    for (const kid of kids) {
      const item = layoutById.get(kid.id)
      if (item) treeList.push(item)
      visit(kid.id)
    }
  }
  visit(null)

  return {
    mode,
    axisMax,
    ticks,
    playheadPct,
    rows,
    treeList,
    byId: layoutById,
    rawById: byId,
  }
}

export function getSpanAncestors(def, spanId) {
  const byId = new Map((def?.spans ?? []).map((s) => [s.id, s]))
  const chain = []
  let curr = byId.get(spanId)
  const seen = new Set()
  while (curr && !seen.has(curr.id)) {
    seen.add(curr.id)
    chain.unshift(curr)
    curr = curr.parentId ? byId.get(curr.parentId) : null
  }
  return chain
}

export function matchesSpanQuery(span, rawQuery) {
  const q = (rawQuery ?? '').trim().toLowerCase()
  if (!q) return true
  return (
    span.name.toLowerCase().includes(q) ||
    span.kind.toLowerCase().includes(q) ||
    span.status.toLowerCase().includes(q)
  )
}
