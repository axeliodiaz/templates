<script setup>
import { computed, getCurrentInstance, onMounted, onUnmounted, ref, useId } from 'vue'
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import defaultDefinition from './workflow-run-timeline.json'

const PHASE_KINDS = ['trigger', 'lookup', 'agent', 'approval', 'action', 'wait', 'record']
const DEFAULT_LABELS = {
  trigger: 'Trigger',
  lookup: 'Lookup',
  agent: 'Agent',
  approval: 'Approval',
  action: 'Send',
  wait: 'Waiting for reply',
  record: 'CRM',
}
const STATUS_TEXT = {
  completed: 'Completed',
  done: 'Completed',
  running: 'Running',
  'needs-you': 'Needs you',
  failed: 'Failed',
  scheduled: 'Scheduled',
}
const AGENT_CELLS = [
  { on: false, delay: 0 },
  { on: true, delay: 120 },
  { on: false, delay: 240 },
  { on: true, delay: 120 },
  { on: false, delay: 240 },
  { on: true, delay: 360 },
  { on: true, delay: 240 },
  { on: false, delay: 360 },
  { on: true, delay: 480 },
]
const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
const MIN_MS = 60_000
const LANE_HEIGHT = 64
const TOP_OFFSET = 8

const props = defineProps({
  runs: { type: Array, default: undefined },
  from: { type: [Number, Date, String], default: undefined },
  to: { type: [Number, Date, String], default: undefined },
  now: { type: [Number, Date, String], default: undefined },
  labels: { type: Object, default: () => ({}) },
  className: { type: String, default: '' },
  maxHeight: { type: String, default: '' },
  shiftable: { type: Boolean, default: false },
  definition: { type: Object, default: () => defaultDefinition },
})

const emit = defineEmits(['shift', 'open'])

const root = ref(null)
const scrollEl = ref(null)
useMarginExampleMotion(root)

const instance = getCurrentInstance()
const uid = useId()
const tooltipId = `wrtc-card-${uid}`

const hoveredId = ref(null)
const focusedId = ref(null)
const dismissedId = ref(null)
const fadeStart = ref(false)
const fadeEnd = ref(false)
const fadeBottom = ref(false)
const liveClock = ref(Date.now())

let clockTimer = null
let resizeObs = null

onMounted(() => {
  if (props.now === undefined && props.runs !== undefined) {
    liveClock.value = Date.now()
    clockTimer = setInterval(() => {
      liveClock.value = Date.now()
    }, 1000)
  }
  updateFades()
  if (typeof ResizeObserver === 'function' && scrollEl.value) {
    resizeObs = new ResizeObserver(() => updateFades())
    resizeObs.observe(scrollEl.value)
  }
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
  resizeObs?.disconnect()
})

function toMs(value, fallback) {
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

const mergedLabels = computed(() => ({
  ...DEFAULT_LABELS,
  ...(props.definition?.labels || {}),
  ...(props.labels || {}),
}))

const hasShift = computed(() =>
  Boolean(props.shiftable || instance?.vnode?.props?.onShift),
)

const fromMs = computed(() => toMs(props.from, props.definition?.from ?? 0))
const toMsValue = computed(() => {
  const candidate = toMs(props.to, props.definition?.to ?? fromMs.value + DAY_MS)
  return candidate > fromMs.value ? candidate : fromMs.value + HOUR_MS
})
const spanMs = computed(() => Math.max(1000, toMsValue.value - fromMs.value))

const nowMs = computed(() => {
  if (props.now !== undefined) return toMs(props.now, props.definition?.now ?? Date.now())
  if (props.runs !== undefined) return liveClock.value
  return toMs(props.definition?.now, Date.now())
})

const isLiveView = computed(() => spanMs.value < DAY_MS)

const sourceRuns = computed(() =>
  Array.isArray(props.runs) ? props.runs : props.definition?.runs || [],
)

function normalizePhaseStatus(phase, run) {
  if (run?.scheduled || run?.status === 'scheduled' || phase.status === 'scheduled' || phase.status === 'waiting') {
    if (phase.kind === 'approval' && run?.status === 'needs-you') return 'needs-you'
    return 'waiting'
  }
  if (phase.status === 'needs-you') return 'needs-you'
  if (phase.status === 'running') return 'running'
  if (phase.status === 'failed') return 'failed'
  return 'done'
}

function phaseEffectiveEnd(phase, run, normalizedStatus) {
  if (typeof phase.end === 'number' && Number.isFinite(phase.end)) return phase.end
  if (phase.end instanceof Date) return phase.end.getTime()
  if (normalizedStatus === 'running' || normalizedStatus === 'needs-you') {
    return Math.max(phase.start + MIN_MS, nowMs.value)
  }
  if (run?.status === 'running' || run?.status === 'needs-you') {
    return Math.max(phase.start + MIN_MS, nowMs.value)
  }
  return phase.start + 15 * MIN_MS
}

function runBounds(run) {
  const phases = Array.isArray(run.phases) ? run.phases : []
  if (!phases.length) return null
  let start = Infinity
  let elapsedEnd = -Infinity
  for (const phase of phases) {
    const pStart = toMs(phase.start, fromMs.value)
    const status = normalizePhaseStatus(phase, run)
    const pEnd = phaseEffectiveEnd({ ...phase, start: pStart }, run, status)
    if (pStart < start) start = pStart
    if (pEnd > elapsedEnd) elapsedEnd = pEnd
  }
  const untilMs = run.until !== undefined ? toMs(run.until, NaN) : NaN
  const visualEnd = Number.isFinite(untilMs) && untilMs > elapsedEnd ? untilMs : elapsedEnd
  return { start, end: elapsedEnd, visualEnd, untilMs }
}

const visibleRuns = computed(() => {
  const startAxis = fromMs.value
  const endAxis = toMsValue.value
  const span = spanMs.value
  const out = []

  for (const run of sourceRuns.value) {
    const bounds = runBounds(run)
    if (!bounds) continue
    if (bounds.visualEnd <= startAxis || bounds.start >= endAxis) continue

    const isScheduledRun = Boolean(run.scheduled || run.status === 'scheduled')
    const isLiveRun = run.status === 'running' || run.status === 'needs-you'
    const normalizedRunStatus = isScheduledRun
      ? 'scheduled'
      : run.status === 'completed'
        ? 'done'
        : run.status

    const phases = run.phases.map((phase) => {
      const pStart = toMs(phase.start, startAxis)
      const status = normalizePhaseStatus(phase, run)
      const pEnd = phaseEffectiveEnd({ ...phase, start: pStart }, run, status)
      const clippedStart = Math.max(startAxis, pStart)
      const clippedEnd = Math.min(endAxis, pEnd)
      const visible = clippedEnd > clippedStart
      const x0 = ((clippedStart - startAxis) / span) * 100
      const x1 = ((clippedEnd - startAxis) / span) * 100
      const widthPct = Math.max(0, x1 - x0)
      const isLivePhase = status === 'running' || status === 'needs-you'
      const isWaitingApproval = status === 'needs-you'
      return {
        ...phase,
        status,
        startMs: pStart,
        endMs: pEnd,
        durationMs: Math.max(0, pEnd - pStart),
        visible,
        x0,
        x1,
        widthPct,
        showInlineLabel: visible && !isScheduledRun && widthPct >= 14,
        isLivePhase,
        isRunning: status === 'running',
        isWaitingApproval,
        isFailed: status === 'failed',
        isScheduled: status === 'waiting',
      }
    })

    const trackStart = Math.max(startAxis, bounds.start)
    const trackEnd = Math.min(endAxis, bounds.visualEnd)
    const elapsedEnd = Math.min(endAxis, bounds.end)

    const spanStartPct = ((trackStart - startAxis) / span) * 100
    const spanEndPct = ((trackEnd - startAxis) / span) * 100
    const trackWidthPct = Math.max(0.6, spanEndPct - spanStartPct)
    const elapsedWidthPct = Math.max(0, ((elapsedEnd - trackStart) / span) * 100)
    const fillRatio = trackWidthPct > 0 ? Math.min(1, elapsedWidthPct / trackWidthPct) : 0
    const hasPendingTail = !isScheduledRun && bounds.visualEnd > bounds.end

    const fillStyle = isScheduledRun
      ? null
      : hasPendingTail
        ? { width: `calc(${(fillRatio * 100).toFixed(4)}% + ${(10 * (1 - fillRatio)).toFixed(2)}px)` }
        : { width: 'calc(100% - 4px)' }

    const statusLabel = STATUS_TEXT[run.status] || run.status
    const timeSummary = isLiveRun
      ? `${formatClock(bounds.start)} to now`
      : `${formatClock(bounds.start)} to ${formatClock(bounds.end)}`
    const ariaLead = isScheduledRun
      ? `${run.label} run`
      : run.label.startsWith('#')
        ? `Run ${run.label}`
        : run.label
    const ariaParts = [ariaLead]
    if (run.subject) ariaParts.push(run.subject)
    const ariaLabel = `${ariaParts.join(', ')} – ${statusLabel}, ${timeSummary}`

    const laneIndex = out.length
    out.push({
      ...run,
      laneIndex,
      laneTop: TOP_OFFSET + laneIndex * LANE_HEIGHT,
      normalizedStatus: normalizedRunStatus,
      phases,
      visiblePhases: phases.filter((p) => p.visible),
      bounds,
      spanStartPct,
      spanEndPct,
      trackWidthPct,
      elapsedEndPct: ((elapsedEnd - startAxis) / span) * 100,
      hasPendingTail,
      fillStyle,
      isScheduledRun,
      isLiveRun,
      statusLabel,
      timeSummary,
      ariaLabel,
      showFlag: run.status === 'needs-you' || run.status === 'failed',
    })
  }

  return out
})

const bodyHeight = computed(() =>
  visibleRuns.value.length ? visibleRuns.value.length * LANE_HEIGHT + 16 : 96,
)

const activeRunId = computed(() => {
  const candidate = focusedId.value || hoveredId.value
  if (!candidate || candidate === dismissedId.value) return null
  return visibleRuns.value.some((r) => r.id === candidate) ? candidate : null
})

const activeRun = computed(
  () => visibleRuns.value.find((r) => r.id === activeRunId.value) || null,
)

const cardPlacement = computed(() => {
  const run = activeRun.value
  if (!run) return null
  const estHeight = 62 + run.phases.length * 36
  const spaceBelow = bodyHeight.value - (run.laneTop + 46)
  const placeAbove = spaceBelow < estHeight && run.laneTop >= 48
  const topPx = placeAbove
    ? Math.max(4, run.laneTop - estHeight - 6)
    : Math.min(Math.max(4, bodyHeight.value - estHeight - 4), run.laneTop + 46)
  return {
    place: placeAbove ? 'above' : 'below',
    style: {
      left: `clamp(0px, calc(${run.spanStartPct}% - 10px), calc(100% - 264px))`,
      top: `${topPx}px`,
    },
  }
})

const nowPct = computed(() => {
  if (nowMs.value < fromMs.value || nowMs.value > toMsValue.value) return null
  return ((nowMs.value - fromMs.value) / spanMs.value) * 100
})

const activeChips = computed(() => {
  const chips = []
  const run = activeRun.value
  if (run) {
    chips.push({
      key: 'start',
      edge: 'start',
      pct: run.spanStartPct,
      label: formatClock(run.bounds.start),
    })
    const endsAtNow = nowPct.value !== null && Math.abs(run.elapsedEndPct - nowPct.value) < 1.2
    if (!endsAtNow && Math.abs(run.elapsedEndPct - run.spanStartPct) >= 6) {
      chips.push({
        key: 'end',
        edge: 'end',
        pct: run.elapsedEndPct,
        label: formatClock(run.bounds.end),
      })
    }
  }
  return chips
})

function isCoveredByChips(pct) {
  if (nowPct.value !== null && Math.abs(pct - nowPct.value) < 5.5) return true
  return activeChips.value.some((c) => Math.abs(pct - c.pct) < 5.5)
}

const axisTicks = computed(() => {
  const start = fromMs.value
  const end = toMsValue.value
  const span = spanMs.value

  let step
  if (isLiveView.value) {
    const candidates = [15_000, 30_000, MIN_MS, 5 * MIN_MS, 15 * MIN_MS, 30 * MIN_MS, HOUR_MS, 2 * HOUR_MS, 3 * HOUR_MS, 4 * HOUR_MS]
    step = candidates[candidates.length - 1]
    for (const c of candidates) {
      if (span / c <= 9) {
        step = c
        break
      }
    }
  } else {
    const candidates = [HOUR_MS, 2 * HOUR_MS, 3 * HOUR_MS, 4 * HOUR_MS, 6 * HOUR_MS, 12 * HOUR_MS, DAY_MS]
    step = candidates[candidates.length - 1]
    for (const c of candidates) {
      if (span / c <= 9) {
        step = c
        break
      }
    }
  }

  const firstTick = Math.ceil(start / step) * step
  const ticks = []
  for (let t = firstTick; t <= end + 1; t += step) {
    if (t > end) break
    const pct = ((t - start) / span) * 100
    ticks.push({
      ms: t,
      pct,
      label: step < MIN_MS ? formatClockSeconds(t) : formatClock(t),
      covered: isCoveredByChips(pct),
    })
  }
  return ticks
})

const dayMarkers = computed(() => {
  if (isLiveView.value) return []
  const start = fromMs.value
  const end = toMsValue.value
  const span = spanMs.value
  const list = []
  const d = new Date(start)
  let cursor = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  if (cursor < start) cursor += DAY_MS
  while (cursor < end) {
    const pct = ((cursor - start) / span) * 100
    if (pct <= 95) {
      list.push({
        key: cursor,
        pct,
        label: formatShortDay(cursor),
      })
    }
    cursor += DAY_MS
  }
  return list
})

const gridLines = computed(() => {
  if (isLiveView.value) {
    return axisTicks.value.map((t) => ({ key: t.ms, pct: t.pct }))
  }
  const start = fromMs.value
  const end = toMsValue.value
  const span = spanMs.value
  const lines = []
  const d = new Date(start)
  let cursor = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  if (cursor < start) cursor += DAY_MS
  while (cursor <= end) {
    lines.push({ key: cursor, pct: ((cursor - start) / span) * 100 })
    cursor += DAY_MS
  }
  return lines
})

const legendKinds = computed(() => {
  const present = new Set(
    visibleRuns.value.flatMap((r) => r.phases.map((p) => p.kind)),
  )
  const filtered = PHASE_KINDS.filter((k) => present.has(k))
  return filtered.length ? filtered : PHASE_KINDS
})

const rangeDates = computed(() => {
  if (isLiveView.value) {
    return `${formatMonthDay(fromMs.value)}, ${formatClock(fromMs.value)} – ${formatClock(toMsValue.value)}`
  }
  const endInclusive = toMsValue.value - 1
  const a = formatMonthDay(fromMs.value)
  const b = formatMonthDay(endInclusive)
  return a === b ? a : `${a} – ${b}`
})

const rootStyle = computed(() =>
  props.maxHeight ? { '--ui-wrtc-max-height': props.maxHeight } : undefined,
)

function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatClock(ms) {
  const d = new Date(ms)
  return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`
}

function formatClockSeconds(ms) {
  const d = new Date(ms)
  return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function formatShortDay(ms) {
  const d = new Date(ms)
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()}`
}

function formatMonthDay(ms) {
  const d = new Date(ms)
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`
}

function formatDuration(ms, ongoing = false) {
  const totalSec = Math.max(0, Math.round(ms / 1000))
  let base
  if (totalSec < 60) {
    base = `${totalSec}s`
  } else {
    const totalMin = Math.floor(totalSec / 60)
    const remSec = totalSec % 60
    if (totalMin < 60) {
      base = remSec ? `${totalMin}m ${remSec}s` : `${totalMin}m`
    } else {
      const hours = Math.floor(totalMin / 60)
      const remMin = totalMin % 60
      base = remMin ? `${hours}h ${remMin}m` : `${hours}h`
    }
  }
  return ongoing ? `${base} so far` : base
}

function onRunFocus(runId) {
  dismissedId.value = null
  focusedId.value = runId
}

function onRunBlur(runId) {
  if (focusedId.value === runId) focusedId.value = null
}

function onRunEnter(runId) {
  dismissedId.value = null
  hoveredId.value = runId
}

function onRunLeave(runId) {
  if (hoveredId.value === runId) hoveredId.value = null
}

function onRunKeydown(event, runId) {
  if (event.key === 'Escape') {
    dismissedId.value = runId
  }
}

function openRun(runId) {
  emit('open', runId)
}

function shiftRange(dir) {
  emit('shift', dir)
}

function updateFades() {
  const el = scrollEl.value
  if (!el) return
  fadeStart.value = el.scrollLeft > 4
  fadeEnd.value = el.scrollWidth - el.clientWidth - el.scrollLeft > 4
  fadeBottom.value = el.scrollHeight - el.clientHeight - el.scrollTop > 4
}
</script>

<template>
  <section
    ref="root"
    class="mg-wrtc ui-wrtc"
    :class="className"
    :style="rootStyle"
    aria-label="Workflow run timeline"
  >
    <span class="ui-wrtc__fade" data-side="start" :data-on="fadeStart ? '' : undefined" aria-hidden="true"></span>
    <span class="ui-wrtc__fade" data-side="end" :data-on="fadeEnd ? '' : undefined" aria-hidden="true"></span>
    <span class="ui-wrtc__fade" data-side="bottom" :data-on="fadeBottom ? '' : undefined" aria-hidden="true"></span>

    <div ref="scrollEl" class="ui-wrtc__scroll" @scroll="updateFades">
      <div class="ui-wrtc__chart">
        <div class="ui-wrtc__axis" :data-live="isLiveView ? '' : undefined" aria-hidden="true">
          <span
            v-for="line in gridLines"
            :key="`ag-${line.key}`"
            class="ui-wrtc__grid"
            :style="{ left: `${line.pct}%` }"
          ></span>
          <span
            v-if="activeRun"
            class="ui-wrtc__band"
            :style="{ left: `${activeRun.spanStartPct}%`, width: `${activeRun.trackWidthPct}%` }"
          ></span>
          <span
            v-if="nowPct !== null"
            class="ui-wrtc__now"
            :style="{ left: `${nowPct}%` }"
          ></span>

          <div v-if="!isLiveView" class="ui-wrtc__days">
            <i
              v-for="tick in axisTicks"
              :key="`tk-${tick.ms}`"
              class="ui-wrtc__tick"
              :style="{ left: `${tick.pct}%` }"
            ></i>
            <span
              v-for="day in dayMarkers"
              :key="`dy-${day.key}`"
              class="ui-wrtc__day"
              :style="{ left: `${day.pct}%` }"
            >{{ day.label }}</span>
          </div>

          <div class="ui-wrtc__hours">
            <span
              v-for="tick in axisTicks"
              :key="`hr-${tick.ms}`"
              class="ui-wrtc__hour"
              :data-covered="tick.covered ? 'true' : undefined"
              :style="{ left: `${tick.pct}%` }"
            >{{ tick.label }}</span>
            <span
              v-for="chip in activeChips"
              :key="chip.key"
              class="ui-wrtc__chip"
              :data-edge="chip.edge"
              :style="{ left: `${chip.pct}%` }"
            >{{ chip.label }}</span>
            <span
              v-if="nowPct !== null"
              class="ui-wrtc__chip ui-wrtc__chip--now"
              :style="{ left: `${nowPct}%` }"
            >{{ formatClock(nowMs) }}</span>
          </div>
        </div>

        <div class="ui-wrtc__body" :style="{ height: `${bodyHeight}px` }">
          <span
            v-for="line in gridLines"
            :key="`bg-${line.key}`"
            class="ui-wrtc__grid"
            aria-hidden="true"
            :style="{ left: `${line.pct}%` }"
          ></span>
          <span
            v-if="activeRun"
            class="ui-wrtc__band"
            aria-hidden="true"
            :style="{ left: `${activeRun.spanStartPct}%`, width: `${activeRun.trackWidthPct}%` }"
          ></span>
          <span
            v-if="nowPct !== null"
            class="ui-wrtc__now"
            aria-hidden="true"
            :style="{ left: `${nowPct}%` }"
          ></span>

          <ol v-if="visibleRuns.length" class="ui-wrtc__runs" aria-label="Runs">
            <li
              v-for="run in visibleRuns"
              :key="run.id"
              class="ui-wrtc__run ui-wrtc__lane"
              :data-status="run.normalizedStatus"
              :data-fade="activeRunId && activeRunId !== run.id ? 'true' : undefined"
              :style="{ top: `${run.laneTop}px` }"
            >
              <span
                class="ui-wrtc__label"
                :style="{ left: `clamp(0px, calc(${run.spanStartPct}% - 6px), calc(100% - ${run.showFlag ? 220 : 175}px))` }"
              >
                <bdi class="ui-wrtc__id">{{ run.label }}</bdi>
                <bdi v-if="run.subject" class="ui-wrtc__subject">{{ run.subject }}</bdi>
                <span v-if="run.showFlag" class="ui-wrtc__flag" :data-status="run.status">{{ run.statusLabel }}</span>
              </span>

              <button
                type="button"
                class="ui-wrtc__track"
                :title="run.subject ? `${run.label} · ${run.subject}` : run.label"
                :aria-label="run.ariaLabel"
                :aria-describedby="activeRunId === run.id ? tooltipId : undefined"
                :style="{
                  left: `calc(${run.spanStartPct}% - 10px)`,
                  width: `calc(${run.trackWidthPct}% + 20px)`,
                }"
                @click="openRun(run.id)"
                @focus="onRunFocus(run.id)"
                @blur="onRunBlur(run.id)"
                @mouseenter="onRunEnter(run.id)"
                @mouseleave="onRunLeave(run.id)"
                @keydown="onRunKeydown($event, run.id)"
              >
                <span class="ui-wrtc__rail" aria-hidden="true">
                  <span
                    v-if="run.fillStyle"
                    class="ui-wrtc__fill"
                    :data-live="run.isLiveRun ? 'true' : undefined"
                    :style="run.fillStyle"
                  ></span>
                </span>
              </button>

              <span
                v-for="phase in run.visiblePhases"
                :key="phase.id"
                class="ui-wrtc__phase"
                :data-kind="phase.kind"
                :data-status="phase.status"
                :style="{ '--x0': `${phase.x0}%`, '--x1': `${phase.x1}%` }"
                aria-hidden="true"
              >
                <span class="ui-wrtc__line"></span>
                <span class="ui-wrtc__dot"></span>
                <span v-if="phase.isLivePhase" class="ui-wrtc__head"></span>
                <span v-else class="ui-wrtc__end"></span>
                <bdi v-if="phase.showInlineLabel" class="ui-wrtc__name">{{ phase.label }}</bdi>
              </span>
            </li>
          </ol>

          <p v-else class="ui-wrtc__empty">
            No workflow runs fall inside this time range.
          </p>

          <div
            v-if="activeRun && cardPlacement"
            :id="tooltipId"
            role="tooltip"
            class="ui-wrtc__tip"
            :data-place="cardPlacement.place"
            :style="cardPlacement.style"
          >
            <span class="ui-wrtc__tip-head">
              <span class="ui-wrtc__tip-title">
                <bdi class="ui-wrtc__tip-id">{{ activeRun.label }}</bdi>
                <bdi v-if="activeRun.subject" class="ui-wrtc__tip-sub">{{ activeRun.subject }}</bdi>
              </span>
              <span class="ui-wrtc__pill" :data-status="activeRun.normalizedStatus">{{ activeRun.statusLabel }}</span>
            </span>

            <span class="ui-wrtc__tip-items">
              <span
                v-for="phase in activeRun.phases"
                :key="`item-${phase.id}`"
                class="ui-wrtc__tip-item"
                :data-kind="phase.kind"
                :data-status="phase.status"
              >
                <span
                  v-if="phase.kind === 'agent'"
                  class="ui-wrtc__agent"
                  :data-busy="phase.isLivePhase ? '' : undefined"
                  aria-hidden="true"
                >
                  <i
                    v-for="(cell, idx) in AGENT_CELLS"
                    :key="idx"
                    :data-on="cell.on ? '' : undefined"
                    :style="{ animationDelay: `${cell.delay}ms` }"
                  ></i>
                </span>
                <i v-else class="ui-wrtc__swatch" aria-hidden="true"></i>

                <span class="ui-wrtc__tip-name">
                  <bdi class="ui-wrtc__tip-title-line" :title="phase.label">{{ phase.label }}</bdi>
                  <bdi v-if="phase.note" class="ui-wrtc__tip-note" :title="phase.note">{{ phase.note }}</bdi>
                </span>
                <span class="ui-wrtc__tip-time">
                  {{ formatDuration(phase.durationMs, phase.isLivePhase) }}
                </span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <footer class="ui-wrtc__foot">
      <ul class="ui-wrtc__legend" aria-label="Phases">
        <li
          v-for="kind in legendKinds"
          :key="kind"
          class="ui-wrtc__key"
          :data-kind="kind"
        >
          <span
            v-if="kind === 'agent'"
            class="ui-wrtc__agent"
            aria-hidden="true"
          >
            <i
              v-for="(cell, idx) in AGENT_CELLS"
              :key="idx"
              :data-on="cell.on ? '' : undefined"
              :style="{ animationDelay: `${cell.delay}ms` }"
            ></i>
          </span>
          <i v-else class="ui-wrtc__swatch" aria-hidden="true"></i>
          <bdi>{{ mergedLabels[kind] }}</bdi>
        </li>
      </ul>

      <span class="ui-wrtc__range">
        <button
          v-if="hasShift"
          type="button"
          class="ui-wrtc__nav"
          aria-label="Shift range earlier"
          @click="shiftRange(-1)"
        >
          <span aria-hidden="true">‹</span>
        </button>
        <span class="ui-wrtc__dates">{{ rangeDates }}</span>
        <button
          v-if="hasShift"
          type="button"
          class="ui-wrtc__nav"
          aria-label="Shift range later"
          @click="shiftRange(1)"
        >
          <span aria-hidden="true">›</span>
        </button>
      </span>
    </footer>
  </section>
</template>
