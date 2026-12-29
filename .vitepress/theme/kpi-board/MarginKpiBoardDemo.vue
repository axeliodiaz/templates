<script setup>
import { computed, inject, ref } from 'vue'
import MarginKpiBoard from './MarginKpiBoard.vue'
import definition from './kpi-board.json'

const dark = inject('marginGuidePreviewDark', ref(false))

const selectedRange = ref(definition.defaultRange)
const selectedSegment = ref(definition.defaultSegment)
const variant = ref('default')
const widthMode = ref('full')
const lastEvent = ref('Interactive KPI board · switch ranges, filter overview segments, or scrub charts with pointer/arrows')

// Edge-case dataset: demonstrates series gaps (null), previous = 0 (omits badge), negative trend, and singular unitOne
const edgeCaseData = {
  '30d': {
    dates: ['13 Sep', '18 Sep', '23 Sep', '28 Sep', '3 Oct', '8 Oct', 'Today'],
    stats: [
      {
        id: 'revenue',
        label: 'Total revenue',
        format: 'money',
        previous: 0,
        series: [210, 240, null, 265, 290, 315, 340],
      },
      {
        id: 'emails',
        label: 'Emails sent',
        format: 'number',
        previous: 18400,
        series: [2400, 2250, 2100, 1980, 1900, 1820, 1750],
      },
      {
        id: 'refunds',
        label: 'Refunds',
        format: 'number',
        lowerIsBetter: true,
        previous: 42,
        series: [6, 7, 8, 9, 10, 11, 12],
      },
    ],
    overview: {
      label: 'Sales overview',
      format: 'money',
      segments: {
        all: {
          previous: 1420,
          series: [190, 215, null, 240, 255, 280, 310],
          previousSeries: [180, 195, 200, 205, 210, 212, 218],
        },
        pro: {
          previous: 920,
          series: [120, 140, null, 155, 165, 180, 200],
          previousSeries: [115, 125, 130, 132, 136, 139, 143],
        },
        team: {
          previous: 500,
          series: [70, 75, null, 85, 90, 100, 110],
          previousSeries: [65, 70, 70, 73, 74, 73, 75],
        },
      },
    },
    focus: {
      name: 'Enterprise seat',
      subtitle: 'Annual',
      label: 'Licenses sold',
      unit: 'licenses',
      unitOne: 'license',
      previous: 2,
      series: [0, 0, 0, 1, 0, 0, 0],
    },
  },
  '7d': definition.data['7d'],
  '90d': definition.data['90d'],
}

const activeData = computed(() => (variant.value === 'edge' ? edgeCaseData : definition.data))

const stageStyle = computed(() => {
  if (widthMode.value === 'tablet') return { maxWidth: '760px' }
  if (widthMode.value === 'narrow') return { maxWidth: '460px' }
  return {}
})

function setPreset(id) {
  if (id === 'edge') {
    variant.value = 'edge'
    selectedRange.value = '30d'
    selectedSegment.value = 'all'
    lastEvent.value = 'Edge cases: null gap in line, previous = 0 omits badge, bad trend badge, and "1 license" singular unit'
    return
  }
  variant.value = 'default'
  selectedRange.value = id
  const label = definition.ranges.find((r) => r.id === id)?.label || id
  lastEvent.value = `Range switched to ${label} · numbers rolled and lines glided`
}

function onRangeChange(id) {
  selectedRange.value = id
  const label = definition.ranges.find((r) => r.id === id)?.label || id
  lastEvent.value = `Range changed to ${label}`
}

function onSegmentChange(id) {
  selectedSegment.value = id
  const label = definition.segments.find((s) => s.id === id)?.label || id
  lastEvent.value = `Overview filtered to ${label} (other cards stayed still)`
}

function onSetup() {
  lastEvent.value = 'Setup clicked · configure Pro license tracking'
}

function onAction() {
  lastEvent.value = 'Action clicked · navigate to full analytics'
}
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-kbc-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-kbc-demo__bar">
      <div class="mg-kbc-demo__controls" role="group" aria-label="Dataset presets">
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(variant === 'default' && selectedRange === '30d')"
          @click="setPreset('30d')"
        >
          30 days
        </button>
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(variant === 'default' && selectedRange === '7d')"
          @click="setPreset('7d')"
        >
          7 days
        </button>
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(variant === 'default' && selectedRange === '90d')"
          @click="setPreset('90d')"
        >
          90 days (13w)
        </button>
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(variant === 'edge')"
          @click="setPreset('edge')"
        >
          Gaps &amp; edge cases
        </button>
      </div>

      <div class="mg-kbc-demo__controls" role="group" aria-label="Container width preview">
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(widthMode === 'full')"
          @click="widthMode = 'full'"
        >
          Full
        </button>
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(widthMode === 'tablet')"
          @click="widthMode = 'tablet'"
        >
          760px
        </button>
        <button
          type="button"
          class="mg-kbc-demo__btn"
          :aria-pressed="String(widthMode === 'narrow')"
          @click="widthMode = 'narrow'"
        >
          460px
        </button>
      </div>
    </div>

    <p class="mg-kbc-demo__status" style="margin: 0 0 12px">{{ lastEvent }}</p>

    <div class="mg-kbc-demo__stage" :style="stageStyle">
      <MarginKpiBoard
        v-model:range="selectedRange"
        v-model:segment="selectedSegment"
        :data="activeData"
        :ranges="definition.ranges"
        :segments="definition.segments"
        :title="definition.title"
        :compare-label="definition.compareLabel"
        :current-label="definition.currentLabel"
        :previous-label="definition.previousLabel"
        :setup="definition.setup"
        :action="definition.action"
        @range-change="onRangeChange"
        @segment-change="onSegmentChange"
        @setup="onSetup"
        @action="onAction"
      />
    </div>
  </div>
</template>
