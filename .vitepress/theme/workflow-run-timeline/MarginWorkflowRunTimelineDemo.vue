<script setup>
import { computed, inject, onUnmounted, ref } from 'vue'
import MarginWorkflowRunTimeline from './MarginWorkflowRunTimeline.vue'
import definition from './workflow-run-timeline.json'

const dark = inject('marginGuidePreviewDark', ref(false))

const viewMode = ref('overview') // 'overview' (36h multi-day) | 'live' (6h sub-day)
const shiftOffsetMs = ref(0)
const nowMs = ref(definition.now)
const liveClockRunning = ref(false)
const lastOpened = ref('')
const notice = ref('Synthetic invoice automation · click a run or press Enter to emit open.')

let tickTimer = null

const baseFrom = computed(() =>
  viewMode.value === 'live' ? definition.liveRange.from : definition.from,
)
const baseTo = computed(() =>
  viewMode.value === 'live' ? definition.liveRange.to : definition.to,
)
const fromMs = computed(() => baseFrom.value + shiftOffsetMs.value)
const toMs = computed(() => baseTo.value + shiftOffsetMs.value)

function setMode(mode) {
  viewMode.value = mode
  shiftOffsetMs.value = 0
  notice.value =
    mode === 'live'
      ? 'Switched to 6-hour live view (under a day: minute ticks, no day row, dashed gridlines).'
      : 'Switched to 36-hour multi-day overview with day headers.'
}

function handleShift(dir) {
  const step = viewMode.value === 'live' ? 2 * 3_600_000 : 12 * 3_600_000
  shiftOffsetMs.value += dir * step
  notice.value = `Shifted time range ${dir < 0 ? 'earlier' : 'later'} by ${viewMode.value === 'live' ? '2 hours' : '12 hours'}.`
}

function handleOpen(id) {
  const run = definition.runs.find((r) => r.id === id)
  lastOpened.value = id
  notice.value = run
    ? `Opened ${run.label} (${run.subject}) — status: ${run.status}. Synthetic preview only.`
    : `Opened ${id}.`
}

function toggleClock() {
  if (liveClockRunning.value) {
    stopClock()
    notice.value = 'Paused simulated clock.'
    return
  }
  liveClockRunning.value = true
  notice.value = 'Simulating clock (+5 min/sec) so running phases grow with the now line.'
  tickTimer = setInterval(() => {
    const cap = definition.to - 15 * 60_000
    nowMs.value = nowMs.value + 5 * 60_000 >= cap ? definition.now : nowMs.value + 5 * 60_000
  }, 1000)
}

function stopClock() {
  liveClockRunning.value = false
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
}

function resetDemo() {
  stopClock()
  viewMode.value = 'overview'
  shiftOffsetMs.value = 0
  nowMs.value = definition.now
  lastOpened.value = ''
  notice.value = 'Reset timeline to default 36-hour range and clock.'
}

onUnmounted(stopClock)
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-wrtc-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-wrtc-demo__bar">
      <div class="mg-wrtc-demo__heading">
        <p class="mg-wrtc-demo__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p class="mg-wrtc-demo__subtitle">{{ definition.meta.subtitle }}</p>
      </div>
      <div class="mg-wrtc-demo__controls" role="group" aria-label="Timeline range and clock controls">
        <button
          type="button"
          class="btn-outline theme-primary"
          :aria-pressed="viewMode === 'overview'"
          @click="setMode('overview')"
        >
          36h overview
        </button>
        <button
          type="button"
          class="btn-outline theme-primary"
          :aria-pressed="viewMode === 'live'"
          @click="setMode('live')"
        >
          6h live view
        </button>
        <button
          type="button"
          class="btn-outline theme-primary"
          :aria-pressed="liveClockRunning"
          @click="toggleClock"
        >
          {{ liveClockRunning ? 'Pause clock' : 'Advance now' }}
        </button>
        <button
          type="button"
          class="btn-outline theme-primary"
          @click="resetDemo"
        >
          Reset
        </button>
      </div>
    </div>

    <MarginWorkflowRunTimeline
      :runs="definition.runs"
      :from="fromMs"
      :to="toMs"
      :now="nowMs"
      :labels="definition.labels"
      @shift="handleShift"
      @open="handleOpen"
    />

    <p class="mg-wrtc-demo__status" role="status" aria-live="polite" aria-atomic="true">
      <span>{{ notice }}</span>
      <span v-if="lastOpened" class="mg-wrtc-demo__opened">Last opened: <code>{{ lastOpened }}</code></span>
    </p>
  </div>
</template>
