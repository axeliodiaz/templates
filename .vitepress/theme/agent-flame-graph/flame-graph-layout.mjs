export const FLAME_MODES = [
  { id: 'time', label: 'Time' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'cost', label: 'Cost' },
]

export function fmtSec(sec) {
  if (sec === 0) return '0s'
  const rounded = Math.round(sec * 10) / 10
  if (rounded >= 60) {
    const m = Math.floor(rounded / 60)
    const rem = Math.round(rounded - m * 60)
    if (rem === 0) return `${m}m`
    const secPart = Number.isInteger(rem) ? String(rem).padStart(2, '0') : rem.toFixed(1)
    return `${m}m ${secPart}s`
  }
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
  if (value === 0) return '0'
  if (value >= 60) return fmtSec(value)
  return fmtSec(value)
}

export function fmtKindLabel(kind) {
  if (kind === 'agent') return 'Agent'
  if (kind === 'model') return 'Model'
  if (kind === 'tool') return 'Tool'
  return 'Span'
}

export function fmtStatusLabel(status) {
  if (status === 'running') return 'Running'
  if (status === 'error' || status === 'failed') return 'Failed'
  return 'Complete'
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

function getDescendantIds(allSpans, rootId) {
  const ids = new Set([rootId])
  let grew = true
  while (grew) {
    grew = false
    for (const s of allSpans) {
      if (s.parentId && ids.has(s.parentId) && !ids.has(s.id)) {
        ids.add(s.id)
        grew = true
      }
    }
  }
  return ids
}

export function spanHasChildren(def, spanId) {
  return (def?.spans ?? []).some((s) => s.parentId === spanId)
}

function buildZoomTicks(axisMax, mode) {
  if (mode !== 'time') {
    const steps = 4
    const ticks = []
    for (let i = 0; i <= steps; i++) {
      ticks.push(Math.round((axisMax * i) / steps))
    }
    return ticks
  }
  const ticks = [0]
  const mid = axisMax / 2
  if (axisMax > 45) {
    ticks.push(30, 60, 90)
  } else if (axisMax > 20) {
    ticks.push(Math.round(axisMax * 0.25), Math.round(axisMax * 0.5), Math.round(axisMax * 0.75))
  }
  ticks.push(axisMax)
  return [...new Set(ticks)].sort((a, b) => a - b)
}

/**
 * Computes normalized desktop flame geometry, ruler ticks, and depth-first
 * mobile list rows for a given metric mode ('time' | 'tokens' | 'cost').
 * Optional zoomId reframes the axis to that span's subtree.
 */
export function computeFlameLayout(def, mode = 'time', zoomId = null) {
  const allSpans = def?.spans ?? []
  let spans = allSpans
  let zoomRoot = null

  if (zoomId) {
    zoomRoot = allSpans.find((s) => s.id === zoomId) ?? null
    if (zoomRoot) {
      const ids = getDescendantIds(allSpans, zoomId)
      spans = allSpans.filter((s) => ids.has(s.id))
    }
  }

  const byIdRaw = new Map(spans.map((s) => [s.id, s]))
  const childrenByParent = new Map()
  for (const s of spans) {
    const key = s.parentId ?? '__root__'
    if (!childrenByParent.has(key)) childrenByParent.set(key, [])
    childrenByParent.get(key).push(s)
  }
  for (const kids of childrenByParent.values()) {
    kids.sort((a, b) => a.startSec - b.startSec)
  }

  const runAxis = def?.run?.axis?.[mode] ?? {
    max: 124,
    ticks: [0, 30, 60, 90, 124],
    playhead: 124,
  }

  let axisMax = runAxis.max || 1
  let tickValues = runAxis.ticks ?? [0, axisMax]
  let playheadValue = runAxis.playhead ?? axisMax

  if (zoomRoot) {
    if (mode === 'time') {
      axisMax = zoomRoot.durationSec || 1
      playheadValue = Math.min(axisMax, (runAxis.playhead ?? axisMax) - zoomRoot.startSec)
      if (playheadValue < 0) playheadValue = axisMax
    } else {
      axisMax = metricValue(zoomRoot, mode) || 1
      playheadValue = axisMax
    }
    tickValues = buildZoomTicks(axisMax, mode)
  }

  const ticks = tickValues.map((value) => ({
    value,
    label: fmtTick(value, mode),
    leftPct: axisMax > 0 ? (value / axisMax) * 100 : 0,
  }))
  const playheadPct = Math.min(100, Math.max(0, (playheadValue / axisMax) * 100))

  const positions = new Map()
  const timeOrigin = zoomRoot ? zoomRoot.startSec : 0
  const timeSpanMax =
    (zoomRoot ? zoomRoot.durationSec : def?.run?.axis?.time?.max) || axisMax || 1

  for (const s of spans) {
    const startOnTimeAxis = s.startSec - timeOrigin
    const value = mode === 'time' ? s.durationSec : metricValue(s, mode)
    positions.set(s.id, { start: startOnTimeAxis, value })
  }

  const depthBase = zoomRoot ? zoomRoot.depth : 0
  const visibleRoots = spans.filter((s) =>
    zoomRoot ? s.id === zoomRoot.id : s.parentId === null,
  )
  const rootSpan = visibleRoots[0] ?? spans[0]
  const rootVal = rootSpan ? metricValue(rootSpan, mode) || 1 : 1

  const maxDepth = spans.reduce((m, s) => Math.max(m, s.depth - depthBase), 0)
  const rows = Array.from({ length: maxDepth + 1 }, () => [])

  const layoutById = new Map()
  for (const s of spans) {
    const pos = positions.get(s.id) ?? { start: 0, value: metricValue(s, mode) }
    const leftPct = timeSpanMax > 0 ? (pos.start / timeSpanMax) * 100 : 0
    let widthPct = axisMax > 0 ? (pos.value / axisMax) * 100 : 0
    if (mode !== 'time') {
      widthPct = Math.max(widthPct, 0.45)
      widthPct = Math.min(widthPct, Math.max(0.6, 100 - leftPct))
    } else if (widthPct < 0.35) {
      widthPct = 0.35
    }
    const ratio = Math.min(1, Math.max(0, pos.value / rootVal))
    const relDepth = Math.max(0, s.depth - depthBase)
    const item = {
      ...s,
      relDepth,
      leftPct,
      widthPct,
      ratio,
      density: classifyDensity(widthPct, s.kind),
      metricText: fmtMetric(s, mode),
    }
    layoutById.set(s.id, item)
    rows[relDepth]?.push(item)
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
  if (zoomRoot) {
    const walk = (id) => {
      const item = layoutById.get(id)
      if (item) treeList.push(item)
      for (const kid of childrenByParent.get(id) ?? []) walk(kid.id)
    }
    walk(zoomRoot.id)
  } else {
    visit(null)
  }

  return {
    mode,
    axisMax,
    ticks,
    playheadPct,
    rows,
    treeList,
    byId: layoutById,
    rawById: byIdRaw,
    zoomId,
    zoomRoot,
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