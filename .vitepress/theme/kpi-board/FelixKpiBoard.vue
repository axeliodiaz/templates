<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import defaultDefinition from './kpi-board.json'

const props = defineProps({
  data: { type: Object, default: () => defaultDefinition.data },
  ranges: { type: Array, default: () => defaultDefinition.ranges },
  range: { type: String, default: undefined },
  defaultRange: { type: String, default: defaultDefinition.defaultRange },
  segments: { type: Array, default: () => defaultDefinition.segments },
  segment: { type: String, default: undefined },
  defaultSegment: { type: String, default: defaultDefinition.defaultSegment },
  compareLabel: { type: String, default: defaultDefinition.compareLabel || 'vs. last period' },
  currentLabel: { type: String, default: defaultDefinition.currentLabel || 'This period' },
  previousLabel: { type: String, default: defaultDefinition.previousLabel || 'Last period' },
  formatMoney: { type: Function, default: undefined },
  title: { type: String, default: defaultDefinition.title },
  setup: { type: Object, default: () => defaultDefinition.setup },
  action: { type: Object, default: () => defaultDefinition.action },
  className: { type: String, default: '' },
})

const emit = defineEmits(['update:range', 'range-change', 'update:segment', 'segment-change', 'setup', 'action'])

const instanceId = `kbc-${Math.random().toString(36).slice(2, 9)}`
const rootRef = ref(null)

// Controlled / uncontrolled range & segment
const internalRange = ref(props.range ?? props.defaultRange ?? props.ranges?.[0]?.id ?? '')
const internalSegment = ref(props.segment ?? props.defaultSegment ?? props.segments?.[0]?.id ?? '')

const activeRange = computed(() => (props.range !== undefined ? props.range : internalRange.value))
const activeSegment = computed(() => (props.segment !== undefined ? props.segment : internalSegment.value))

watch(
  () => props.range,
  (v) => {
    if (v !== undefined) internalRange.value = v
  },
)
watch(
  () => props.segment,
  (v) => {
    if (v !== undefined) internalSegment.value = v
  },
)
watch(
  () => props.ranges,
  (list) => {
    if (props.range === undefined && list?.length && !list.some((r) => r.id === internalRange.value)) {
      internalRange.value = list[0].id
    }
  },
)
watch(
  () => props.segments,
  (list) => {
    if (props.segment === undefined && list?.length && !list.some((s) => s.id === internalSegment.value)) {
      internalSegment.value = list[0].id
    }
  },
)

const currentDataset = computed(() => {
  const map = props.data || {}
  return map[activeRange.value] || map[props.ranges?.[0]?.id] || Object.values(map)[0] || null
})

const hasSegments = computed(() => Array.isArray(props.segments) && props.segments.length > 0)

const activeRangeObj = computed(
  () => (props.ranges || []).find((r) => r.id === activeRange.value) || props.ranges?.[0] || { id: '', label: '' },
)
const activeSegmentObj = computed(
  () => (props.segments || []).find((s) => s.id === activeSegment.value) || props.segments?.[0] || { id: '', label: '' },
)

// Formatting helpers
const numFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const moneyFmt = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function defaultFormatMoney(v) {
  return moneyFmt.format(Number.isFinite(v) ? v : 0)
}

function formatMoneyValue(v) {
  if (typeof props.formatMoney === 'function') return props.formatMoney(v)
  return defaultFormatMoney(v)
}

function formatIntValue(v) {
  return numFmt.format(Math.round(Number.isFinite(v) ? v : 0))
}

function formatMetric(v, format) {
  return format === 'money' ? formatMoneyValue(v) : formatIntValue(v)
}

function isValidNumber(v) {
  return typeof v === 'number' && Number.isFinite(v)
}

function sumSeries(series) {
  if (!Array.isArray(series)) return 0
  let total = 0
  for (const v of series) {
    if (isValidNumber(v)) total += v
  }
  return total
}

function formatChange(current, previous, lowerIsBetter = false) {
  if (!isValidNumber(previous) || previous <= 0) return null
  const raw = ((current - previous) / previous) * 100
  const abs = Math.abs(raw)
  const pct = abs >= 100 ? String(Math.round(abs)) : String(Number(abs.toFixed(1)))
  const dir = raw > 0.05 ? 'up' : raw < -0.05 ? 'down' : 'flat'
  const good =
    dir === 'flat'
      ? 'flat'
      : lowerIsBetter
        ? dir === 'down'
          ? 'yes'
          : 'no'
        : dir === 'up'
          ? 'yes'
          : 'no'
  const dirWord = dir === 'up' ? 'up' : dir === 'down' ? 'down' : 'unchanged'
  return {
    pct: `${pct}%`,
    dir,
    good,
    sr: `${dirWord} ${pct}% ${props.compareLabel}`,
  }
}

function unitForCount(count, unit = '', unitOne) {
  if (!unit) return ''
  if (Math.round(count) === 1) {
    if (unitOne) return unitOne
    return unit.endsWith('s') ? unit.slice(0, -1) : unit
  }
  return unit
}

// Series normalization & SVG geometry
const RESAMPLE_N = 56

function computeScale(seriesList, padTop = 12, padBottom = 12) {
  let min = Infinity
  let max = -Infinity
  for (const arr of seriesList) {
    if (!Array.isArray(arr)) continue
    for (const v of arr) {
      if (isValidNumber(v)) {
        if (v < min) min = v
        if (v > max) max = v
      }
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { min: 0, max: 1, padTop, padBottom }
  }
  return { min, max, padTop, padBottom }
}

function toY(v, scale) {
  if (!isValidNumber(v)) return null
  const span = scale.max - scale.min
  if (span === 0) return 50
  const norm = (v - scale.min) / span
  return scale.padTop + (1 - norm) * (100 - scale.padTop - scale.padBottom)
}

function seriesToPoints(series, scale) {
  if (!Array.isArray(series) || series.length === 0) return []
  const denom = Math.max(1, series.length - 1)
  return series.map((v, i) => {
    const valid = isValidNumber(v)
    const x = series.length === 1 ? 50 : (i / denom) * 100
    const y = valid ? toY(v, scale) : null
    return { x, y, valid, value: valid ? v : 0, index: i }
  })
}

function hasGaps(points) {
  return points.some((p) => !p.valid)
}

function resampleY(points, n = RESAMPLE_N) {
  if (!points.length) return Array(n).fill(50)
  const validPts = points.filter((p) => p.valid)
  if (!validPts.length) return Array(n).fill(50)
  if (validPts.length === 1) return Array(n).fill(validPts[0].y)
  const out = []
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * (points.length - 1)
    const lo = Math.floor(u)
    const hi = Math.min(points.length - 1, Math.ceil(u))
    const frac = u - lo
    const pLo = points[lo]
    const pHi = points[hi]
    if (pLo.valid && pHi.valid) {
      out.push(pLo.y + (pHi.y - pLo.y) * frac)
    } else if (pLo.valid) {
      out.push(pLo.y)
    } else if (pHi.valid) {
      out.push(pHi.y)
    } else {
      out.push(null)
    }
  }
  return out
}

function buildSvgPaths(points) {
  const lineParts = []
  const fillParts = []
  let segment = []

  const flush = () => {
    if (!segment.length) return
    const cmds = segment.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    lineParts.push(cmds.join(''))
    if (segment.length >= 2) {
      const first = segment[0]
      const last = segment[segment.length - 1]
      fillParts.push(`${cmds.join('')}L${last.x.toFixed(2)},100.00L${first.x.toFixed(2)},100.00Z`)
    }
    segment = []
  }

  for (const p of points) {
    if (p.valid && p.y !== null) {
      segment.push(p)
    } else {
      flush()
    }
  }
  flush()

  return {
    line: lineParts.join(' '),
    fill: fillParts.join(' '),
  }
}

function ysToPoints(ys) {
  const denom = Math.max(1, ys.length - 1)
  return ys.map((y, i) => ({
    x: ys.length === 1 ? 50 : (i / denom) * 100,
    y,
    valid: y !== null && Number.isFinite(y),
  }))
}

// Target computed models
const targetStats = computed(() => {
  const ds = currentDataset.value
  if (!ds?.stats) return []
  return ds.stats.map((st, idx) => {
    const series = Array.isArray(st.series) ? st.series : []
    const total = sumSeries(series)
    const scale = computeScale([series], 12, 12)
    const points = seriesToPoints(series, scale)
    return {
      ...st,
      key: st.id || `stat-${idx}`,
      total,
      change: formatChange(total, st.previous, Boolean(st.lowerIsBetter)),
      points,
      paths: buildSvgPaths(points),
    }
  })
})

const targetOverview = computed(() => {
  const ds = currentDataset.value
  const ov = ds?.overview
  if (!ov) return null
  const segMap = ov.segments || {}
  const segData =
    (hasSegments.value && segMap[activeSegment.value]) ||
    segMap[props.defaultSegment] ||
    Object.values(segMap)[0] ||
    ov
  const series = Array.isArray(segData.series) ? segData.series : []
  const previousSeries = Array.isArray(segData.previousSeries) ? segData.previousSeries : []
  const total = sumSeries(series)
  const prevTotal = isValidNumber(segData.previous) ? segData.previous : sumSeries(previousSeries)
  const scale = computeScale([series, previousSeries], 12, 12)
  const currentPoints = seriesToPoints(series, scale)
  const previousPoints = seriesToPoints(previousSeries, scale)
  return {
    label: ov.label || 'Overview',
    format: ov.format || 'money',
    total,
    prevTotal,
    change: formatChange(total, prevTotal, Boolean(ov.lowerIsBetter)),
    currentPoints,
    previousPoints,
    currentPaths: buildSvgPaths(currentPoints),
    previousPaths: buildSvgPaths(previousPoints),
  }
})

const targetFocus = computed(() => {
  const ds = currentDataset.value
  const foc = ds?.focus
  if (!foc) return null
  const series = Array.isArray(foc.series) ? foc.series : []
  const total = sumSeries(series)
  const previous = isValidNumber(foc.previous) ? foc.previous : 0
  const scale = computeScale([series], 10, 10)
  const points = seriesToPoints(series, scale)
  return {
    ...foc,
    total,
    previous,
    change: formatChange(total, previous, Boolean(foc.lowerIsBetter)),
    points,
    paths: buildSvgPaths(points),
  }
})

const xAxisLabels = computed(() => {
  const dates = currentDataset.value?.dates || []
  if (!dates.length) return { start: '', mid: '', end: '' }
  const start = dates[0] || ''
  const end = dates[dates.length - 1] || ''
  const mid = dates.length >= 3 ? dates[Math.floor((dates.length - 1) / 2)] : ''
  return { start, mid, end }
})

// Smooth rolling numbers & line gliding
const displayState = reactive({
  statTotals: [],
  statPaths: [],
  overviewTotal: 0,
  overviewCurrentPaths: { line: '', fill: '' },
  overviewPreviousPaths: { line: '', fill: '' },
  focusTotal: 0,
  focusPrevious: 0,
  focusPaths: { line: '', fill: '' },
})

function syncDisplayImmediate(scope = 'all') {
  if (scope === 'all' || scope === 'stats') {
    displayState.statTotals = targetStats.value.map((s) => s.total)
    displayState.statPaths = targetStats.value.map((s) => s.paths)
  }
  if ((scope === 'all' || scope === 'overview') && targetOverview.value) {
    displayState.overviewTotal = targetOverview.value.total
    displayState.overviewCurrentPaths = targetOverview.value.currentPaths
    displayState.overviewPreviousPaths = targetOverview.value.previousPaths
  }
  if ((scope === 'all' || scope === 'focus') && targetFocus.value) {
    displayState.focusTotal = targetFocus.value.total
    displayState.focusPrevious = targetFocus.value.previous
    displayState.focusPaths = targetFocus.value.paths
  }
}

syncDisplayImmediate('all')

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let boardRaf = 0
let overviewRaf = 0

function interpolateYs(fromYs, toYs, t) {
  return toYs.map((targetY, i) => {
    const startY = fromYs[i]
    if (targetY === null) return null
    if (startY === null || startY === undefined) return targetY
    return startY + (targetY - startY) * t
  })
}

function animateBoardTransition(prevSnapshot) {
  if (boardRaf) cancelAnimationFrame(boardRaf)
  if (overviewRaf) cancelAnimationFrame(overviewRaf)

  if (prefersReducedMotion()) {
    syncDisplayImmediate('all')
    return
  }

  const startTime = performance.now()
  const duration = 380

  const toStats = targetStats.value
  const toStatYs = toStats.map((s) => resampleY(s.points))
  const fromStatYs = toStats.map((_, i) => prevSnapshot.statYs[i] || toStatYs[i])
  const fromStatTotals = toStats.map((s, i) => (prevSnapshot.statTotals[i] ?? s.total))

  const toOv = targetOverview.value
  const toOvCurrYs = toOv ? resampleY(toOv.currentPoints) : []
  const toOvPrevYs = toOv ? resampleY(toOv.previousPoints) : []
  const fromOvCurrYs = prevSnapshot.ovCurrYs.length ? prevSnapshot.ovCurrYs : toOvCurrYs
  const fromOvPrevYs = prevSnapshot.ovPrevYs.length ? prevSnapshot.ovPrevYs : toOvPrevYs
  const fromOvTotal = prevSnapshot.ovTotal

  const toFoc = targetFocus.value
  const toFocYs = toFoc ? resampleY(toFoc.points) : []
  const fromFocYs = prevSnapshot.focYs.length ? prevSnapshot.focYs : toFocYs
  const fromFocTotal = prevSnapshot.focTotal
  const fromFocPrev = prevSnapshot.focPrev

  const step = (now) => {
    const raw = Math.min(1, (now - startTime) / duration)
    const ease = 1 - Math.pow(1 - raw, 3)

    if (raw >= 1) {
      boardRaf = 0
      syncDisplayImmediate('all')
      return
    }

    displayState.statTotals = toStats.map((s, i) => fromStatTotals[i] + (s.total - fromStatTotals[i]) * ease)
    displayState.statPaths = toStats.map((s, i) => {
      if (hasGaps(s.points)) return s.paths
      return buildSvgPaths(ysToPoints(interpolateYs(fromStatYs[i], toStatYs[i], ease)))
    })

    if (toOv) {
      displayState.overviewTotal = fromOvTotal + (toOv.total - fromOvTotal) * ease
      displayState.overviewCurrentPaths = hasGaps(toOv.currentPoints)
        ? toOv.currentPaths
        : buildSvgPaths(ysToPoints(interpolateYs(fromOvCurrYs, toOvCurrYs, ease)))
      displayState.overviewPreviousPaths = hasGaps(toOv.previousPoints)
        ? toOv.previousPaths
        : buildSvgPaths(ysToPoints(interpolateYs(fromOvPrevYs, toOvPrevYs, ease)))
    }

    if (toFoc) {
      displayState.focusTotal = fromFocTotal + (toFoc.total - fromFocTotal) * ease
      displayState.focusPrevious = fromFocPrev + (toFoc.previous - fromFocPrev) * ease
      displayState.focusPaths = hasGaps(toFoc.points)
        ? toFoc.paths
        : buildSvgPaths(ysToPoints(interpolateYs(fromFocYs, toFocYs, ease)))
    }

    boardRaf = requestAnimationFrame(step)
  }

  boardRaf = requestAnimationFrame(step)
}

function animateOverviewOnly(prevSnapshot) {
  if (overviewRaf) cancelAnimationFrame(overviewRaf)
  if (prefersReducedMotion() || !targetOverview.value) {
    syncDisplayImmediate('overview')
    return
  }

  const startTime = performance.now()
  const duration = 360
  const toOv = targetOverview.value
  const toCurrYs = resampleY(toOv.currentPoints)
  const toPrevYs = resampleY(toOv.previousPoints)
  const fromCurrYs = prevSnapshot.ovCurrYs.length ? prevSnapshot.ovCurrYs : toCurrYs
  const fromPrevYs = prevSnapshot.ovPrevYs.length ? prevSnapshot.ovPrevYs : toPrevYs
  const fromTotal = prevSnapshot.ovTotal

  const step = (now) => {
    const raw = Math.min(1, (now - startTime) / duration)
    const ease = 1 - Math.pow(1 - raw, 3)

    if (raw >= 1) {
      overviewRaf = 0
      syncDisplayImmediate('overview')
      return
    }

    displayState.overviewTotal = fromTotal + (toOv.total - fromTotal) * ease
    displayState.overviewCurrentPaths = hasGaps(toOv.currentPoints)
      ? toOv.currentPaths
      : buildSvgPaths(ysToPoints(interpolateYs(fromCurrYs, toCurrYs, ease)))
    displayState.overviewPreviousPaths = hasGaps(toOv.previousPoints)
      ? toOv.previousPaths
      : buildSvgPaths(ysToPoints(interpolateYs(fromPrevYs, toPrevYs, ease)))

    overviewRaf = requestAnimationFrame(step)
  }

  overviewRaf = requestAnimationFrame(step)
}

function captureSnapshot() {
  return {
    statTotals: [...displayState.statTotals],
    statYs: targetStats.value.map((s) => resampleY(s.points)),
    ovTotal: displayState.overviewTotal,
    ovCurrYs: targetOverview.value ? resampleY(targetOverview.value.currentPoints) : [],
    ovPrevYs: targetOverview.value ? resampleY(targetOverview.value.previousPoints) : [],
    focTotal: displayState.focusTotal,
    focPrev: displayState.focusPrevious,
    focYs: targetFocus.value ? resampleY(targetFocus.value.points) : [],
  }
}

let lastSnapshot = captureSnapshot()

watch(
  [activeRange, () => props.data],
  () => {
    const prev = lastSnapshot
    clearAllChartHover()
    animateBoardTransition(prev)
    lastSnapshot = captureSnapshot()
  },
  { flush: 'sync' },
)

watch(
  activeSegment,
  () => {
    const prev = lastSnapshot
    overviewActiveIdx.value = null
    animateOverviewOnly(prev)
    lastSnapshot = captureSnapshot()
  },
  { flush: 'sync' },
)

// Interactive hover & keyboard scrubbing state
const statActiveIdx = reactive({})
const overviewActiveIdx = ref(null)
const focusActiveIdx = ref(null)

function clearAllChartHover() {
  for (const k of Object.keys(statActiveIdx)) statActiveIdx[k] = null
  overviewActiveIdx.value = null
  focusActiveIdx.value = null
}

function nearestIndexFromPointer(event, len) {
  if (len <= 0) return null
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width <= 0) return 0
  const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
  return Math.round(ratio * (len - 1))
}

function stepIndexByKey(e, currentIdx, len) {
  if (len <= 0) return { handled: false, next: null }
  if (e.key === 'ArrowRight') {
    const next = currentIdx === null ? 0 : Math.min(len - 1, currentIdx + 1)
    return { handled: true, next }
  }
  if (e.key === 'ArrowLeft') {
    const next = currentIdx === null ? len - 1 : Math.max(0, currentIdx - 1)
    return { handled: true, next }
  }
  if (e.key === 'Home') {
    return { handled: true, next: 0 }
  }
  if (e.key === 'End') {
    return { handled: true, next: len - 1 }
  }
  if (e.key === 'Escape') {
    return { handled: true, next: null }
  }
  return { handled: false, next: currentIdx }
}

function onStatPointerMove(key, len, e) {
  statActiveIdx[key] = nearestIndexFromPointer(e, len)
}
function onStatPointerLeave(key) {
  statActiveIdx[key] = null
}
function onStatKeydown(key, len, e) {
  const res = stepIndexByKey(e, statActiveIdx[key] ?? null, len)
  if (res.handled) {
    e.preventDefault()
    statActiveIdx[key] = res.next
  }
}

function onOverviewPointerMove(len, e) {
  overviewActiveIdx.value = nearestIndexFromPointer(e, len)
}
function onOverviewPointerLeave() {
  overviewActiveIdx.value = null
}
function onOverviewKeydown(len, e) {
  const res = stepIndexByKey(e, overviewActiveIdx.value, len)
  if (res.handled) {
    e.preventDefault()
    overviewActiveIdx.value = res.next
  }
}

function onFocusPointerMove(len, e) {
  focusActiveIdx.value = nearestIndexFromPointer(e, len)
}
function onFocusPointerLeave() {
  focusActiveIdx.value = null
}
function onFocusKeydown(len, e) {
  const res = stepIndexByKey(e, focusActiveIdx.value, len)
  if (res.handled) {
    e.preventDefault()
    focusActiveIdx.value = res.next
  }
}

const focusStatusAnnouncement = computed(() => {
  const foc = targetFocus.value
  const idx = focusActiveIdx.value
  if (!foc || idx === null) return ''
  const pt = foc.points[idx]
  if (!pt) return ''
  const date = currentDataset.value?.dates?.[idx] || `Day ${idx + 1}`
  if (!pt.valid) return `${date}: no data`
  const unit = unitForCount(pt.value, foc.unit, foc.unitOne)
  return `${date}: ${formatIntValue(pt.value)}${unit ? ` ${unit}` : ''}`
})

// Accessible Combobox Pickers (Range & Segment)
const rangeOpen = ref(false)
const rangeHighlight = ref(0)
const rangeTriggerRef = ref(null)
const rangeMenuId = `${instanceId}-range-menu`

const segmentOpen = ref(false)
const segmentHighlight = ref(0)
const segmentTriggerRef = ref(null)
const segmentMenuId = `${instanceId}-segment-menu`

function openRangeMenu() {
  segmentOpen.value = false
  rangeOpen.value = true
  const idx = (props.ranges || []).findIndex((r) => r.id === activeRange.value)
  rangeHighlight.value = idx >= 0 ? idx : 0
}

function closeRangeMenu(restoreFocus = false) {
  rangeOpen.value = false
  if (restoreFocus) nextTick(() => rangeTriggerRef.value?.focus())
}

function toggleRangeMenu() {
  if (rangeOpen.value) closeRangeMenu(false)
  else openRangeMenu()
}

function selectRange(id) {
  closeRangeMenu(true)
  if (id === activeRange.value) return
  if (props.range === undefined) internalRange.value = id
  emit('update:range', id)
  emit('range-change', id)
}

function onRangeKeydown(e) {
  const list = props.ranges || []
  if (!list.length) return
  if (!rangeOpen.value) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      openRangeMenu()
    }
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    rangeHighlight.value = (rangeHighlight.value + 1) % list.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    rangeHighlight.value = (rangeHighlight.value - 1 + list.length) % list.length
  } else if (e.key === 'Home') {
    e.preventDefault()
    rangeHighlight.value = 0
  } else if (e.key === 'End') {
    e.preventDefault()
    rangeHighlight.value = list.length - 1
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    const chosen = list[rangeHighlight.value]
    if (chosen) selectRange(chosen.id)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    closeRangeMenu(true)
  } else if (e.key === 'Tab') {
    rangeOpen.value = false
  }
}

function openSegmentMenu() {
  rangeOpen.value = false
  segmentOpen.value = true
  const idx = (props.segments || []).findIndex((s) => s.id === activeSegment.value)
  segmentHighlight.value = idx >= 0 ? idx : 0
}

function closeSegmentMenu(restoreFocus = false) {
  segmentOpen.value = false
  if (restoreFocus) nextTick(() => segmentTriggerRef.value?.focus())
}

function toggleSegmentMenu() {
  if (segmentOpen.value) closeSegmentMenu(false)
  else openSegmentMenu()
}

function selectSegment(id) {
  closeSegmentMenu(true)
  if (id === activeSegment.value) return
  if (props.segment === undefined) internalSegment.value = id
  emit('update:segment', id)
  emit('segment-change', id)
}

function onSegmentKeydown(e) {
  const list = props.segments || []
  if (!list.length) return
  if (!segmentOpen.value) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      openSegmentMenu()
    }
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    segmentHighlight.value = (segmentHighlight.value + 1) % list.length
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    segmentHighlight.value = (segmentHighlight.value - 1 + list.length) % list.length
  } else if (e.key === 'Home') {
    e.preventDefault()
    segmentHighlight.value = 0
  } else if (e.key === 'End') {
    e.preventDefault()
    segmentHighlight.value = list.length - 1
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    const chosen = list[segmentHighlight.value]
    if (chosen) selectSegment(chosen.id)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    closeSegmentMenu(true)
  } else if (e.key === 'Tab') {
    segmentOpen.value = false
  }
}

function onDocumentPointerDown(e) {
  const root = rootRef.value
  if (!root) return
  if (rangeOpen.value) {
    const pickEl = root.querySelector('[data-picker="range"]')
    if (pickEl && !pickEl.contains(e.target)) rangeOpen.value = false
  }
  if (segmentOpen.value) {
    const pickEl = root.querySelector('[data-picker="segment"]')
    if (pickEl && !pickEl.contains(e.target)) segmentOpen.value = false
  }
}

function onSetupClick() {
  if (typeof props.setup?.onClick === 'function') props.setup.onClick()
  emit('setup')
}

function onActionClick() {
  if (typeof props.action?.onClick === 'function') props.action.onClick()
  emit('action')
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  if (boardRaf) cancelAnimationFrame(boardRaf)
  if (overviewRaf) cancelAnimationFrame(overviewRaf)
})
</script>

<template>
  <div ref="rootRef" class="ui-kbc" :class="className">
    <div class="ui-kbc__grid">
      <!-- Top header bar: Title + Date range picker -->
      <header class="ui-kbc__bar">
        <h3 v-if="title" class="ui-kbc__heading" :title="title">{{ title }}</h3>

        <div
          v-if="ranges && ranges.length"
          class="ui-kbc__pick"
          data-picker="range"
          :data-open="rangeOpen ? '' : undefined"
        >
          <button
            ref="rangeTriggerRef"
            type="button"
            class="ui-kbc__pick-button"
            role="combobox"
            aria-haspopup="listbox"
            aria-label="Date range"
            :aria-expanded="String(rangeOpen)"
            :aria-controls="rangeMenuId"
            :aria-activedescendant="rangeOpen ? `${rangeMenuId}-opt-${rangeHighlight}` : undefined"
            @click="toggleRangeMenu"
            @keydown="onRangeKeydown"
          >
            <span class="ui-kbc__pick-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="2" y="3" width="10" height="9" rx="2" stroke="currentColor" stroke-width="1.25" />
                <path d="M2 5.75h10M4.75 1.75v2M9.25 1.75v2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
              </svg>
            </span>
            <span :title="activeRangeObj.label">{{ activeRangeObj.label }}</span>
            <svg class="ui-kbc__pick-chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <ul
            v-if="rangeOpen"
            :id="rangeMenuId"
            class="ui-kbc__menu"
            role="listbox"
            aria-label="Date range"
          >
            <li
              v-for="(opt, idx) in ranges"
              :id="`${rangeMenuId}-opt-${idx}`"
              :key="opt.id"
              class="ui-kbc__option"
              role="option"
              :aria-selected="String(opt.id === activeRange)"
              :data-active="idx === rangeHighlight ? '' : undefined"
              @mouseenter="rangeHighlight = idx"
              @mousedown.prevent="selectRange(opt.id)"
            >
              <span :title="opt.label">{{ opt.label }}</span>
              <svg
                v-if="opt.id === activeRange"
                class="ui-kbc__option-check"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <path d="M3 7.2 5.7 9.9 11 4.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </li>
          </ul>
        </div>
      </header>

      <!-- Row 1: Three small trend stat cards -->
      <div
        v-for="(stat, sIdx) in targetStats"
        :key="stat.key"
        class="ui-kbc__slot"
        :style="{ '--n': sIdx }"
      >
        <section class="ui-statc" :aria-label="stat.label">
          <div class="ui-statc__body">
            <div class="ui-statc__text">
              <p class="ui-statc__label">
                <span :title="stat.label">{{ stat.label }}</span>
              </p>
              <p class="ui-statc__value">
                {{ formatMetric(displayState.statTotals[sIdx] ?? stat.total, stat.format) }}
              </p>
              <div v-if="stat.change" class="ui-statc__meta">
                <span class="ui-statc__change" :data-good="stat.change.good">
                  <svg v-if="stat.change.dir === 'up'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                    <path d="M4 1.2 7.2 6.4H.8L4 1.2Z" fill="currentColor" />
                  </svg>
                  <svg v-else-if="stat.change.dir === 'down'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                    <path d="M4 6.8.8 1.6h6.4L4 6.8Z" fill="currentColor" />
                  </svg>
                  {{ stat.change.pct }}
                  <span class="ui-statc__sr">{{ stat.change.sr }}</span>
                </span>
                <span class="ui-statc__vs" :title="compareLabel">{{ compareLabel }}</span>
              </div>
            </div>

            <div class="ui-statc__chart">
              <div class="ui-trc" data-variant="sparkline" data-axis="x">
                <div
                  class="ui-trc__plot"
                  tabindex="0"
                  role="group"
                  :aria-label="`${stat.label}, by day – use the arrow keys to read the values`"
                  @pointermove="onStatPointerMove(stat.key, stat.points.length, $event)"
                  @pointerleave="onStatPointerLeave(stat.key)"
                  @keydown="onStatKeydown(stat.key, stat.points.length, $event)"
                  @blur="onStatPointerLeave(stat.key)"
                >
                  <svg class="ui-trc__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient :id="`${instanceId}-stat-${sIdx}`" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stop-color="var(--ui-kbc-accent)" stop-opacity="0.18" />
                        <stop offset="1" stop-color="var(--ui-kbc-accent)" stop-opacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      v-if="(displayState.statPaths[sIdx] || stat.paths).fill"
                      class="ui-trc__fill"
                      :d="(displayState.statPaths[sIdx] || stat.paths).fill"
                      :fill="`url(#${instanceId}-stat-${sIdx})`"
                    />
                    <path
                      v-if="(displayState.statPaths[sIdx] || stat.paths).line"
                      class="ui-trc__line"
                      :d="(displayState.statPaths[sIdx] || stat.paths).line"
                    />
                  </svg>

                  <!-- Active dot marker -->
                  <div
                    class="ui-trc__marker"
                    aria-hidden="true"
                    :data-open="statActiveIdx[stat.key] != null && stat.points[statActiveIdx[stat.key]]?.valid ? 'true' : undefined"
                  >
                    <span
                      v-if="statActiveIdx[stat.key] != null && stat.points[statActiveIdx[stat.key]]?.valid"
                      class="ui-trc__dot"
                      :style="{
                        left: `${stat.points[statActiveIdx[stat.key]].x}%`,
                        top: `${stat.points[statActiveIdx[stat.key]].y}%`,
                      }"
                    />
                  </div>

                  <!-- Active compact value + date tag -->
                  <div
                    class="ui-trc__tag"
                    role="status"
                    aria-live="polite"
                    :data-open="statActiveIdx[stat.key] != null ? 'true' : undefined"
                    :data-side="statActiveIdx[stat.key] != null && (stat.points[statActiveIdx[stat.key]]?.x ?? 0) > 55 ? 'left' : 'right'"
                    :style="statActiveIdx[stat.key] != null && stat.points[statActiveIdx[stat.key]] ? {
                      left: `${stat.points[statActiveIdx[stat.key]].x}%`,
                      top: `${stat.points[statActiveIdx[stat.key]].valid ? stat.points[statActiveIdx[stat.key]].y : 50}%`,
                    } : undefined"
                  >
                    <template v-if="statActiveIdx[stat.key] != null && stat.points[statActiveIdx[stat.key]]">
                      <b>{{ stat.points[statActiveIdx[stat.key]].valid ? formatMetric(stat.points[statActiveIdx[stat.key]].value, stat.format) : 'No data' }}</b>
                      <span dir="auto">{{ currentDataset?.dates?.[statActiveIdx[stat.key]] || '' }}</span>
                    </template>
                  </div>
                </div>

                <div class="ui-trc__xaxis" aria-hidden="true">
                  <span data-edge="start">{{ xAxisLabels.start }}</span>
                  <span data-edge="end">{{ xAxisLabels.end }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Row 2 Left: Overview comparison chart -->
      <section
        v-if="targetOverview"
        class="ui-kbc__card ui-kbc__overview"
        :aria-label="targetOverview.label"
        style="--n: 3"
      >
        <header class="ui-kbc__row">
          <div class="ui-kbc__overview-head">
            <div class="ui-kbc__label" :title="targetOverview.label">{{ targetOverview.label }}</div>
            <div class="ui-kbc__figure">
              <b>{{ formatMetric(displayState.overviewTotal, targetOverview.format) }}</b>
            </div>
            <div v-if="targetOverview.change" class="ui-statc__meta">
              <span class="ui-kbc__change" :data-good="targetOverview.change.good">
                <svg v-if="targetOverview.change.dir === 'up'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                  <path d="M4 1.2 7.2 6.4H.8L4 1.2Z" fill="currentColor" />
                </svg>
                <svg v-else-if="targetOverview.change.dir === 'down'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                  <path d="M4 6.8.8 1.6h6.4L4 6.8Z" fill="currentColor" />
                </svg>
                {{ targetOverview.change.pct }}
                <span class="ui-kbc__sr">{{ targetOverview.change.sr }}</span>
              </span>
              <span class="ui-kbc__vs-text" :title="compareLabel">{{ compareLabel }}</span>
            </div>
          </div>

          <!-- Optional segment filter picker -->
          <div
            v-if="hasSegments"
            class="ui-kbc__pick"
            data-picker="segment"
            :data-open="segmentOpen ? '' : undefined"
          >
            <button
              ref="segmentTriggerRef"
              type="button"
              class="ui-kbc__pick-button"
              role="combobox"
              aria-haspopup="listbox"
              aria-label="Segment filter"
              :aria-expanded="String(segmentOpen)"
              :aria-controls="segmentMenuId"
              :aria-activedescendant="segmentOpen ? `${segmentMenuId}-opt-${segmentHighlight}` : undefined"
              @click="toggleSegmentMenu"
              @keydown="onSegmentKeydown"
            >
              <span class="ui-kbc__pick-icon" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.25 4h9.5M4 7h6M5.75 10h2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
                </svg>
              </span>
              <span :title="activeSegmentObj.label">{{ activeSegmentObj.label }}</span>
              <svg class="ui-kbc__pick-chev" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>

            <ul
              v-if="segmentOpen"
              :id="segmentMenuId"
              class="ui-kbc__menu"
              role="listbox"
              aria-label="Segment filter"
            >
              <li
                v-for="(opt, idx) in segments"
                :id="`${segmentMenuId}-opt-${idx}`"
                :key="opt.id"
                class="ui-kbc__option"
                role="option"
                :aria-selected="String(opt.id === activeSegment)"
                :data-active="idx === segmentHighlight ? '' : undefined"
                @mouseenter="segmentHighlight = idx"
                @mousedown.prevent="selectSegment(opt.id)"
              >
                <span :title="opt.label">{{ opt.label }}</span>
                <svg
                  v-if="opt.id === activeSegment"
                  class="ui-kbc__option-check"
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M3 7.2 5.7 9.9 11 4.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </li>
            </ul>
          </div>
        </header>

        <div class="ui-kbc__overview-chart">
          <div class="ui-trc" data-axis="x">
            <div
              class="ui-trc__plot"
              tabindex="0"
              role="group"
              :aria-label="`${targetOverview.label}, comparing ${currentLabel} and ${previousLabel} – use the arrow keys to read the values`"
              @pointermove="onOverviewPointerMove(targetOverview.currentPoints.length, $event)"
              @pointerleave="onOverviewPointerLeave"
              @keydown="onOverviewKeydown(targetOverview.currentPoints.length, $event)"
              @blur="onOverviewPointerLeave"
            >
              <span class="ui-trc__grid" style="top: 0%" aria-hidden="true" />
              <span class="ui-trc__grid" style="top: 50%" aria-hidden="true" />
              <span class="ui-trc__grid" style="top: 100%" aria-hidden="true" />

              <svg class="ui-trc__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient :id="`${instanceId}-ov-fill`" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="var(--ui-kbc-accent)" stop-opacity="0.18" />
                    <stop offset="1" stop-color="var(--ui-kbc-accent)" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <path
                  v-if="displayState.overviewCurrentPaths.fill"
                  class="ui-trc__fill"
                  :d="displayState.overviewCurrentPaths.fill"
                  :fill="`url(#${instanceId}-ov-fill)`"
                />
                <path
                  v-if="displayState.overviewPreviousPaths.line"
                  class="ui-trc__line"
                  data-previous=""
                  :d="displayState.overviewPreviousPaths.line"
                />
                <path
                  v-if="displayState.overviewCurrentPaths.line"
                  class="ui-trc__line"
                  :d="displayState.overviewCurrentPaths.line"
                />
              </svg>

              <!-- Vertical guide + dual dots -->
              <div
                class="ui-trc__marker"
                aria-hidden="true"
                :data-open="overviewActiveIdx != null ? 'true' : undefined"
              >
                <template v-if="overviewActiveIdx != null && targetOverview.currentPoints[overviewActiveIdx]">
                  <span
                    class="ui-trc__guide"
                    :style="{ left: `${targetOverview.currentPoints[overviewActiveIdx].x}%` }"
                  />
                  <span
                    v-if="targetOverview.currentPoints[overviewActiveIdx].valid"
                    class="ui-trc__dot"
                    :style="{
                      left: `${targetOverview.currentPoints[overviewActiveIdx].x}%`,
                      top: `${targetOverview.currentPoints[overviewActiveIdx].y}%`,
                    }"
                  />
                  <span
                    v-if="targetOverview.previousPoints[overviewActiveIdx]?.valid"
                    class="ui-trc__dot"
                    data-previous=""
                    :style="{
                      left: `${targetOverview.previousPoints[overviewActiveIdx].x}%`,
                      top: `${targetOverview.previousPoints[overviewActiveIdx].y}%`,
                    }"
                  />
                </template>
              </div>

              <!-- Comparison tooltip -->
              <div
                class="ui-trc__tooltip"
                role="status"
                aria-live="polite"
                :data-open="overviewActiveIdx != null ? 'true' : undefined"
                :data-side="overviewActiveIdx != null && (targetOverview.currentPoints[overviewActiveIdx]?.x ?? 0) > 55 ? 'left' : 'right'"
                :style="overviewActiveIdx != null && targetOverview.currentPoints[overviewActiveIdx] ? {
                  left: `${targetOverview.currentPoints[overviewActiveIdx].x}%`,
                } : undefined"
              >
                <template v-if="overviewActiveIdx != null && targetOverview.currentPoints[overviewActiveIdx]">
                  <p class="ui-trc__date" dir="auto">{{ currentDataset?.dates?.[overviewActiveIdx] || '' }}</p>
                  <ul>
                    <li>
                      <span class="ui-trc__swatch" />
                      <span class="ui-trc__label" dir="auto">{{ currentLabel }}</span>
                      <span class="ui-trc__num">
                        {{ targetOverview.currentPoints[overviewActiveIdx].valid ? formatMetric(targetOverview.currentPoints[overviewActiveIdx].value, targetOverview.format) : '—' }}
                      </span>
                    </li>
                    <li v-if="targetOverview.previousPoints[overviewActiveIdx]">
                      <span class="ui-trc__swatch" data-previous="" />
                      <span class="ui-trc__label" dir="auto">{{ previousLabel }}</span>
                      <span class="ui-trc__num">
                        {{ targetOverview.previousPoints[overviewActiveIdx].valid ? formatMetric(targetOverview.previousPoints[overviewActiveIdx].value, targetOverview.format) : '—' }}
                      </span>
                    </li>
                  </ul>
                </template>
              </div>
            </div>

            <div class="ui-trc__xaxis" aria-hidden="true">
              <span data-edge="start">{{ xAxisLabels.start }}</span>
              <span v-if="xAxisLabels.mid" data-mid="">{{ xAxisLabels.mid }}</span>
              <span data-edge="end">{{ xAxisLabels.end }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Row 2 Right: Focus card -->
      <section
        v-if="targetFocus"
        class="ui-kbc__card ui-kbc__focus"
        :aria-label="targetFocus.name"
        style="--n: 4"
      >
        <header class="ui-kbc__row ui-kbc__row--top">
          <div class="ui-kbc__product">
            <span class="ui-kbc__icon" aria-hidden="true">
              <slot name="icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1.9 13.3 4.8v6.4L8 14.1 2.7 11.2V4.8L8 1.9Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
                  <path d="M2.9 4.9 8 7.7l5.1-2.8M8 7.7V14" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
                </svg>
              </slot>
            </span>
            <span class="ui-kbc__pair">
              <b :title="targetFocus.name">{{ targetFocus.name }}</b>
              <span v-if="targetFocus.subtitle" :title="targetFocus.subtitle">{{ targetFocus.subtitle }}</span>
            </span>
          </div>

          <button
            v-if="setup?.label"
            type="button"
            class="ui-kbc__setup"
            @click="onSetupClick"
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 4.2h5.2M10.2 4.2H12M2 9.8h1.8M6.8 9.8H12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
              <circle cx="8.7" cy="4.2" r="1.5" stroke="currentColor" stroke-width="1.3" />
              <circle cx="5.3" cy="9.8" r="1.5" stroke="currentColor" stroke-width="1.3" />
            </svg>
            <span :title="setup.label">{{ setup.label }}</span>
          </button>
        </header>

        <div class="ui-kbc__label" :title="targetFocus.label">{{ targetFocus.label }}</div>
        <div class="ui-kbc__figure ui-kbc__figure--small">
          <b>{{ formatIntValue(displayState.focusTotal) }}<template v-if="targetFocus.unit">{{ ' ' + unitForCount(displayState.focusTotal, targetFocus.unit, targetFocus.unitOne) }}</template></b>
          <span v-if="targetFocus.change" class="ui-kbc__vs">
            <span class="ui-kbc__change" :data-good="targetFocus.change.good">
              <svg v-if="targetFocus.change.dir === 'up'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                <path d="M4 1.2 7.2 6.4H.8L4 1.2Z" fill="currentColor" />
              </svg>
              <svg v-else-if="targetFocus.change.dir === 'down'" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
                <path d="M4 6.8.8 1.6h6.4L4 6.8Z" fill="currentColor" />
              </svg>
              {{ targetFocus.change.pct }}
              <span class="ui-kbc__sr">{{ targetFocus.change.sr }}</span>
            </span>
            <span class="ui-kbc__vs-text" :title="compareLabel">{{ compareLabel }}</span>
          </span>
        </div>

        <span class="ui-kbc__sr" role="status" aria-live="polite">{{ focusStatusAnnouncement }}</span>

        <div class="ui-kbc__trend">
          <div class="ui-trc" data-variant="sparkline">
            <div
              class="ui-trc__plot"
              tabindex="0"
              role="group"
              :aria-label="`${targetFocus.label}, by day – use the arrow keys to read the values`"
              @pointermove="onFocusPointerMove(targetFocus.points.length, $event)"
              @pointerleave="onFocusPointerLeave"
              @keydown="onFocusKeydown(targetFocus.points.length, $event)"
              @blur="onFocusPointerLeave"
            >
              <svg class="ui-trc__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient :id="`${instanceId}-foc-fill`" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="var(--ui-kbc-accent)" stop-opacity="0.18" />
                    <stop offset="1" stop-color="var(--ui-kbc-accent)" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <path
                  v-if="displayState.focusPaths.fill"
                  class="ui-trc__fill"
                  :d="displayState.focusPaths.fill"
                  :fill="`url(#${instanceId}-foc-fill)`"
                />
                <path
                  v-if="displayState.focusPaths.line"
                  class="ui-trc__line"
                  :d="displayState.focusPaths.line"
                />
              </svg>

              <div
                class="ui-trc__marker"
                aria-hidden="true"
                :data-open="focusActiveIdx != null && targetFocus.points[focusActiveIdx]?.valid ? 'true' : undefined"
              >
                <span
                  v-if="focusActiveIdx != null && targetFocus.points[focusActiveIdx]?.valid"
                  class="ui-trc__dot"
                  :style="{
                    left: `${targetFocus.points[focusActiveIdx].x}%`,
                    top: `${targetFocus.points[focusActiveIdx].y}%`,
                  }"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="ui-kbc__legend">
          <span>{{ previousLabel }}</span>
          <b data-soft="">{{ formatIntValue(displayState.focusPrevious) }}</b>
          <span>{{ currentLabel }}</span>
          <b>{{ formatIntValue(displayState.focusTotal) }}</b>
        </div>

        <button
          v-if="action?.label"
          type="button"
          class="ui-kbc__action"
          @click="onActionClick"
        >
          <span :title="action.label">{{ action.label }}</span>
        </button>
      </section>
    </div>
  </div>
</template>
