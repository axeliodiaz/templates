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
  action: 'Action',
  wait: 'Wait',
  record: 'Record',
}
const STATUS_TEXT = {
  completed: 'Completed',
  running: 'Running',
  'needs-you': 'Needs you',
  failed: 'Failed',
  scheduled: 'Scheduled',
}
const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
const MIN_MS = 60_000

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
const scrollBody = ref(null)
useMarginExampleMotion(root)

const instance = getCurrentInstance()
const uid = useId()
const tooltipId = `wrtc-tip-${uid}`

const hoveredId = ref(null)
const focusedId = ref(null)
const dismissedId = ref(null)
const hasMoreBelow = ref(false)
const liveClock = ref(Date.now())

let clockTimer = null
onMounted(() => {
  if (props.now === undefined && props.runs !== undefined) {
    liveClock.value = Date.now()
    clockTimer = setInterval(() => {
      liveClock.value = Date.now()
    }, 1000)
  }
  updateScrollFade()
})
onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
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

function phaseEffectiveEnd(phase, run) {
  if (typeof phase.end === 'number' && Number.isFinite(phase.end)) return phase.end
  if (phase.end instanceof Date) return phase.end.getTime()
  if (phase.status === 'running' || phase.status === 'waiting') {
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
  let end = -Infinity
  for (const phase of phases) {
    const pStart = toMs(phase.start, fromMs.value)
    const pEnd = phaseEffectiveEnd({ ...phase, start: pStart }, run)
    if (pStart < start) start = pStart
    if (pEnd > end) end = pEnd
  }
  const untilMs = run.until !== undefined ? toMs(run.until, NaN) : NaN
  const visualEnd = Number.isFinite(untilMs) && untilMs > end ? untilMs : end
  return { start, end, visualEnd, untilMs }
}

const visibleRuns = computed(() => {
  const startAxis = fromMs.value
  const endAxis = toMsValue.value
  const out = []
  for (const run of sourceRuns.value) {
    const bounds = runBounds(run)
    if (!bounds) continue
    if (bounds.visualEnd <= startAxis || bounds.start >= endAxis) continue
    const phases = run.phases.map((phase) => {
      const pStart = toMs(phase.start, startAxis)
      const pEnd = phaseEffectiveEnd({ ...phase, start: pStart }, run)
      const clippedStart = Math.max(startAxis, pStart)
      const clippedEnd = Math.min(endAxis, pEnd)
      const visible = clippedEnd > clippedStart
      const leftPct = ((clippedStart - startAxis) / spanMs.value) * 100
      const rawWidthPct = ((clippedEnd - clippedStart) / spanMs.value) * 100
      const widthPct = visible ? Math.max(0.8, rawWidthPct) : 0
      const isRunning = phase.status === 'running'
      const isWaitingApproval = phase.kind === 'approval' && phase.status === 'waiting'
      const isFailed = phase.status === 'failed'
      const isScheduled = Boolean(run.scheduled || run.status === 'scheduled' || phase.status === 'scheduled')
      return {
        ...phase,
        startMs: pStart,
        endMs: pEnd,
        durationMs: Math.max(0, pEnd - pStart),
        visible,
        leftPct,
        widthPct,
        showInlineLabel: visible && rawWidthPct >= 10.5,
        isRunning,
        isWaitingApproval,
        isFailed,
        isScheduled,
      }
    })
    const activeUntil =
      Number.isFinite(bounds.untilMs) &&
      bounds.untilMs > nowMs.value &&
      (run.status === 'running' || run.status === 'needs-you')
    const untilStart = Math.max(startAxis, nowMs.value)
    const untilEnd = activeUntil ? Math.min(endAxis, bounds.untilMs) : untilStart
    const untilSegment =
      activeUntil && untilEnd > untilStart
        ? {
            leftPct: ((untilStart - startAxis) / spanMs.value) * 100,
            widthPct: ((untilEnd - untilStart) / spanMs.value) * 100,
            untilMs: bounds.untilMs,
          }
        : null
    const spanStartPct = Math.max(0, ((bounds.start - startAxis) / spanMs.value) * 100)
    const spanEndPct = Math.min(100, ((bounds.visualEnd - startAxis) / spanMs.value) * 100)
    const isScheduledRun = Boolean(run.scheduled || run.status === 'scheduled')
    const statusLabel = STATUS_TEXT[run.status] || run.status
    const isLiveRun = run.status === 'running' || run.status === 'needs-you'
    const timeSummary = isLiveRun
      ? `${formatClock(bounds.start)} to now`
      : `${formatClock(bounds.start)} to ${formatClock(bounds.end)}`
    const ariaParts = [run.label]
    if (run.subject) ariaParts.push(run.subject)
    const ariaLabel = `${ariaParts.join(', ')} — ${statusLabel}, ${timeSummary}`

    out.push({
      ...run,
      phases,
      visiblePhases: phases.filter((p) => p.visible),
      bounds,
      untilSegment,
      spanStartPct,
      spanWidthPct: Math.max(0.8, spanEndPct - spanStartPct),
      isScheduledRun,
      isLiveRun,
      statusLabel,
      timeSummary,
      ariaLabel,
    })
  }
  return out
})

const activeRunId = computed(() => {
  const candidate = focusedId.value || hoveredId.value
  if (!candidate || candidate === dismissedId.value) return null
  return visibleRuns.value.some((r) => r.id === candidate) ? candidate : null
})

const activeRun = computed(
  () => visibleRuns.value.find((r) => r.id === activeRunId.value) || null,
)

const nowPct = computed(() => {
  if (nowMs.value < fromMs.value || nowMs.value > toMsValue.value) return null
  return ((nowMs.value - fromMs.value) / spanMs.value) * 100
})

const nowPillPct = computed(() => {
  if (nowPct.value === null) return null
  return Math.min(91, Math.max(9, nowPct.value))
})

const counts = computed(() => {
  const list = visibleRuns.value
  return {
    total: list.length,
    running: list.filter((r) => r.status === 'running').length,
    needsYou: list.filter((r) => r.status === 'needs-you').length,
    failed: list.filter((r) => r.status === 'failed').length,
    scheduled: list.filter((r) => r.isScheduledRun).length,
  }
})

const axisTicks = computed(() => {
  const start = fromMs.value
  const end = toMsValue.value
  const span = spanMs.value
  const candidates = isLiveView.value
    ? [15_000, 30_000, MIN_MS, 5 * MIN_MS, 15 * MIN_MS, 30 * MIN_MS, HOUR_MS, 2 * HOUR_MS, 3 * HOUR_MS, 4 * HOUR_MS]
    : [HOUR_MS, 2 * HOUR_MS, 3 * HOUR_MS, 4 * HOUR_MS, 6 * HOUR_MS, 8 * HOUR_MS, 12 * HOUR_MS, DAY_MS]
  let step = candidates[candidates.length - 1]
  for (const c of candidates) {
    const count = span / c
    if (count <= 9) {
      step = c
      break
    }
  }
  const firstTick = Math.ceil(start / step) * step
  const pillPct = nowPillPct.value
  const ticks = []
  for (let t = firstTick; t <= end; t += step) {
    const pct = ((t - start) / span) * 100
    if (pct < 3 || pct > 97) continue
    ticks.push({
      ms: t,
      pct,
      label: step < MIN_MS ? formatClockSeconds(t) : formatClock(t),
      hideLabel: pillPct !== null && Math.abs(pct - pillPct) < 11,
    })
  }
  return ticks
})

const daySegments = computed(() => {
  if (isLiveView.value) return []
  const start = fromMs.value
  const end = toMsValue.value
  const span = spanMs.value
  const segments = []
  const d = new Date(start)
  let cursor = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  while (cursor < end) {
    const nextDay = cursor + DAY_MS
    const segStart = Math.max(start, cursor)
    const segEnd = Math.min(end, nextDay)
    if (segEnd > segStart) {
      segments.push({
        key: cursor,
        label: formatDay(cursor),
        leftPct: ((segStart - start) / span) * 100,
        widthPct: ((segEnd - segStart) / span) * 100,
      })
    }
    cursor = nextDay
  }
  return segments
})

const rangeLabel = computed(() => {
  if (isLiveView.value) {
    return `${formatDay(fromMs.value)} · ${formatClock(fromMs.value)} – ${formatClock(toMsValue.value)} UTC`
  }
  return `${formatDay(fromMs.value)}, ${formatClock(fromMs.value)} – ${formatDay(toMsValue.value)}, ${formatClock(toMsValue.value)} UTC`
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

function formatDay(ms) {
  const d = new Date(ms)
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round(ms / 1000))
  if (totalSec < 60) return `${totalSec}s`
  const totalMin = Math.floor(totalSec / 60)
  const remSec = totalSec % 60
  if (totalMin < 60) return remSec ? `${totalMin}m ${remSec}s` : `${totalMin}m`
  const hours = Math.floor(totalMin / 60)
  const remMin = totalMin % 60
  return remMin ? `${hours}h ${remMin}m` : `${hours}h`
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

function updateScrollFade() {
  const el = scrollBody.value
  if (!el) return
  hasMoreBelow.value = el.scrollHeight - el.clientHeight - el.scrollTop > 8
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
    <header class="ui-wrtc__head">
      <div class="ui-wrtc__range-wrap">
        <div class="ui-wrtc__range-bar">
          <span class="ui-wrtc__range-text">{{ rangeLabel }}</span>
          <span v-if="isLiveView" class="ui-wrtc__live-tag">Live view</span>
        </div>
        <div v-if="hasShift" class="ui-wrtc__shift" role="group" aria-label="Shift time range">
          <button
            type="button"
            class="ui-wrtc__shift-btn btn-outline theme-primary"
            aria-label="Shift range earlier"
            @click="shiftRange(-1)"
          >
            <span aria-hidden="true">‹</span>
            <span>Earlier</span>
          </button>
          <button
            type="button"
            class="ui-wrtc__shift-btn btn-outline theme-primary"
            aria-label="Shift range later"
            @click="shiftRange(1)"
          >
            <span>Later</span>
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </div>

      <div class="ui-wrtc__summary" aria-label="Visible runs summary">
        <span class="ui-wrtc__stat"><strong>{{ counts.total }}</strong> runs</span>
        <span v-if="counts.running" class="ui-wrtc__pill" data-status="running">{{ counts.running }} running</span>
        <span v-if="counts.needsYou" class="ui-wrtc__pill" data-status="needs-you">{{ counts.needsYou }} needs you</span>
        <span v-if="counts.failed" class="ui-wrtc__pill" data-status="failed">{{ counts.failed }} failed</span>
        <span v-if="counts.scheduled" class="ui-wrtc__pill" data-status="scheduled">{{ counts.scheduled }} scheduled</span>
      </div>
    </header>

    <div class="ui-wrtc__card">
      <div class="ui-wrtc__xscroll">
        <div
          ref="scrollBody"
          class="ui-wrtc__yscroll"
          :class="{ 'has-more': hasMoreBelow }"
          @scroll="updateScrollFade"
        >
          <div class="ui-wrtc__canvas" :class="{ 'is-live': isLiveView, 'has-active': Boolean(activeRunId) }">
            <div class="ui-wrtc__axis" aria-hidden="true">
              <div class="ui-wrtc__axis-rail">Run / status</div>
              <div class="ui-wrtc__axis-scale">
                <div v-if="!isLiveView && daySegments.length" class="ui-wrtc__days">
                  <span
                    v-for="seg in daySegments"
                    :key="seg.key"
                    class="ui-wrtc__day"
                    :style="{ left: `${seg.leftPct}%`, width: `${seg.widthPct}%` }"
                  >
                    {{ seg.label }}
                  </span>
                </div>
                <div class="ui-wrtc__ticks">
                  <span
                    v-for="tick in axisTicks"
                    :key="tick.ms"
                    v-show="!tick.hideLabel"
                    class="ui-wrtc__tick"
                    :style="{ left: `${tick.pct}%` }"
                  >
                    {{ tick.label }}
                  </span>
                  <span
                    v-if="nowPillPct !== null"
                    class="ui-wrtc__now-pill"
                    :style="{ left: `${nowPillPct}%` }"
                  >
                    Now · {{ formatClock(nowMs) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="ui-wrtc__body">
              <div class="ui-wrtc__overlay" aria-hidden="true">
                <div class="ui-wrtc__overlay-spacer"></div>
                <div class="ui-wrtc__overlay-grid">
                  <span
                    v-for="tick in axisTicks"
                    :key="`grid-${tick.ms}`"
                    class="ui-wrtc__gridline"
                    :class="{ 'is-dashed': isLiveView }"
                    :style="{ left: `${tick.pct}%` }"
                  ></span>
                  <span
                    v-if="activeRun"
                    class="ui-wrtc__span-shade"
                    :style="{ left: `${activeRun.spanStartPct}%`, width: `${activeRun.spanWidthPct}%` }"
                  ></span>
                  <span
                    v-if="nowPct !== null"
                    class="ui-wrtc__now-line"
                    :style="{ left: `${nowPct}%` }"
                  ></span>
                </div>
              </div>

              <ul v-if="visibleRuns.length" class="ui-wrtc__list" role="list">
                <li v-for="run in visibleRuns" :key="run.id" class="ui-wrtc__item">
                  <button
                    type="button"
                    class="ui-wrtc__run"
                    :class="{
                      'is-active': activeRunId === run.id,
                      'is-dimmed': Boolean(activeRunId) && activeRunId !== run.id,
                      'is-scheduled': run.isScheduledRun,
                      'is-needs-you': run.status === 'needs-you',
                    }"
                    :data-status="run.status"
                    :aria-label="run.ariaLabel"
                    :aria-describedby="activeRunId === run.id ? tooltipId : undefined"
                    @click="openRun(run.id)"
                    @focus="onRunFocus(run.id)"
                    @blur="onRunBlur(run.id)"
                    @mouseenter="onRunEnter(run.id)"
                    @mouseleave="onRunLeave(run.id)"
                    @keydown="onRunKeydown($event, run.id)"
                  >
                    <span class="ui-wrtc__meta">
                      <span class="ui-wrtc__run-top">
                        <strong class="ui-wrtc__run-label" :title="run.label">{{ run.label }}</strong>
                        <span class="ui-wrtc__status-badge" :data-status="run.status">{{ run.statusLabel }}</span>
                      </span>
                      <span v-if="run.subject" class="ui-wrtc__run-subject" :title="run.subject">{{ run.subject }}</span>
                    </span>

                    <span class="ui-wrtc__bars" aria-hidden="true">
                      <span
                        v-if="run.untilSegment"
                        class="ui-wrtc__until"
                        :style="{ left: `${run.untilSegment.leftPct}%`, width: `${run.untilSegment.widthPct}%` }"
                      >
                        <span class="ui-wrtc__until-cap"></span>
                      </span>

                      <span
                        v-for="phase in run.visiblePhases"
                        :key="phase.id"
                        class="ui-wrtc__phase"
                        :class="{
                          'is-running': phase.isRunning,
                          'is-waiting-approval': phase.isWaitingApproval,
                          'is-failed': phase.isFailed,
                          'is-scheduled': phase.isScheduled,
                        }"
                        :data-kind="phase.kind"
                        :style="{ left: `${phase.leftPct}%`, width: `${phase.widthPct}%` }"
                        :title="`${phase.label} (${mergedLabels[phase.kind] || phase.kind}) · ${formatDuration(phase.durationMs)}`"
                      >
                        <span class="ui-wrtc__seg">
                          <span v-if="phase.isRunning" class="ui-wrtc__sheen"></span>
                          <span v-if="phase.kind === 'agent' && !phase.isRunning" class="ui-wrtc__agent-mark">✦</span>
                          <span v-if="phase.isRunning" class="ui-wrtc__ring-head ui-wrtc__ring-head--running">
                            <span class="ui-wrtc__halo"></span>
                          </span>
                          <span v-else-if="phase.isWaitingApproval" class="ui-wrtc__ring-head ui-wrtc__ring-head--approval">
                            <span class="ui-wrtc__halo ui-wrtc__halo--fast"></span>
                          </span>
                          <span v-else-if="phase.isFailed" class="ui-wrtc__fail-mark">×</span>
                        </span>
                        <span v-if="phase.showInlineLabel" class="ui-wrtc__seg-label">{{ phase.label }}</span>
                      </span>
                    </span>
                  </button>
                </li>
              </ul>

              <p v-else class="ui-wrtc__empty">
                No workflow runs fall inside this time range. Shift earlier or later to inspect adjacent runs.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div v-if="hasMoreBelow" class="ui-wrtc__scroll-fade" aria-hidden="true"></div>
    </div>

    <div class="ui-wrtc__detail-slot">
      <div
        v-if="activeRun"
        :id="tooltipId"
        role="tooltip"
        class="ui-wrtc__tooltip"
      >
        <div class="ui-wrtc__tooltip-head">
          <div class="ui-wrtc__tooltip-title">
            <strong>{{ activeRun.label }}</strong>
            <span v-if="activeRun.subject" class="ui-wrtc__tooltip-subject">{{ activeRun.subject }}</span>
          </div>
          <div class="ui-wrtc__tooltip-right">
            <span class="ui-wrtc__status-badge" :data-status="activeRun.status">{{ activeRun.statusLabel }}</span>
            <span class="ui-wrtc__tooltip-time">
              {{ activeRun.timeSummary }} · {{ formatDuration(activeRun.bounds.end - activeRun.bounds.start) }}
            </span>
          </div>
        </div>

        <p v-if="activeRun.untilSegment" class="ui-wrtc__tooltip-until">
          Planned completion / follow-up until {{ formatDay(activeRun.untilSegment.untilMs) }}, {{ formatClock(activeRun.untilSegment.untilMs) }} UTC.
        </p>

        <ol class="ui-wrtc__tooltip-phases">
          <li v-for="phase in activeRun.phases" :key="`tip-${phase.id}`" class="ui-wrtc__tooltip-phase">
            <span
              class="ui-wrtc__swatch"
              :class="{ 'is-running': phase.isRunning, 'is-waiting-approval': phase.isWaitingApproval }"
              :data-kind="phase.kind"
              aria-hidden="true"
            ></span>
            <span class="ui-wrtc__tooltip-kind">{{ mergedLabels[phase.kind] || phase.kind }}</span>
            <strong class="ui-wrtc__tooltip-name">{{ phase.label }}</strong>
            <span class="ui-wrtc__tooltip-dur">{{ formatDuration(phase.durationMs) }}</span>
            <span v-if="phase.note" class="ui-wrtc__tooltip-note">{{ phase.note }}</span>
          </li>
        </ol>

        <p class="ui-wrtc__tooltip-hint">Click the track or press Enter / Space to open {{ activeRun.label }}.</p>
      </div>
      <p v-else class="ui-wrtc__tooltip-idle">
        Hover or Tab to any run to highlight its span on the axis and inspect every phase.
      </p>
    </div>

    <footer class="ui-wrtc__foot">
      <ul class="ui-wrtc__legend" role="list" aria-label="Phase kinds legend">
        <li v-for="kind in PHASE_KINDS" :key="kind" class="ui-wrtc__legend-item">
          <span class="ui-wrtc__swatch" :data-kind="kind" aria-hidden="true"></span>
          <span>{{ mergedLabels[kind] }}</span>
        </li>
      </ul>
      <span class="ui-wrtc__foot-note">UTC axis · hover or Tab to inspect</span>
    </footer>
  </section>
</template>
