<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import { computed, onMounted, ref } from 'vue'
import {
  FLAME_GRAPH_DEF,
  FLAME_MODES,
  computeFlameLayout,
  fmtCost,
  fmtKindLabel,
  fmtSec,
  fmtStatusLabel,
  fmtTokens,
  getSpanAncestors,
  matchesSpanQuery,
  spanHasChildren,
} from './flame-graph-data.mjs'

const props = defineProps({
  definition: { type: Object, default: () => FLAME_GRAPH_DEF },
  initialMode: { type: String, default: 'time' },
  motion: { type: Boolean, default: true },
  layout: { type: String, default: 'auto' },
})

const activeMode = ref(FLAME_MODES.some((m) => m.id === props.initialMode) ? props.initialMode : 'time')
const searchQuery = ref('')
const selectedId = ref(props.definition?.run?.defaultSelectedId ?? 'orchestrator')
const zoomId = ref(null)
const hoveredId = ref(null)
const hasUserNavigated = ref(false)
const sheetOpen = ref(true)
const reducedMotion = ref(false)
const root = ref(null)
useMarginExampleMotion(root)

onMounted(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
})

const run = computed(() => props.definition?.run ?? FLAME_GRAPH_DEF.run)
const layoutData = computed(() =>
  computeFlameLayout(props.definition, activeMode.value, zoomId.value),
)

const activeSpan = computed(() => {
  const id = hoveredId.value ?? selectedId.value
  return (
    layoutData.value.byId.get(id) ??
    layoutData.value.byId.get(run.value.defaultSelectedId) ??
    layoutData.value.treeList[0] ??
    null
  )
})

const queryTrimmed = computed(() => searchQuery.value.trim())
const hasQuery = computed(() => queryTrimmed.value.length > 0)

const matchedIds = computed(() => {
  const set = new Set()
  for (const span of layoutData.value.treeList) {
    if (matchesSpanQuery(span, queryTrimmed.value)) {
      set.add(span.id)
    }
  }
  return set
})

const mobileRows = computed(() => {
  if (!hasQuery.value) return layoutData.value.treeList
  return layoutData.value.treeList.filter((s) => matchedIds.value.has(s.id))
})

const breadcrumbs = computed(() => {
  const items = [{ id: '__root__', label: 'Run', spanId: run.value.defaultSelectedId }]
  const trailId =
    zoomId.value ??
    (hasUserNavigated.value ? selectedId.value : run.value.defaultSelectedId)
  const chain = getSpanAncestors(props.definition, trailId)
  for (const span of chain) {
    items.push({ id: span.id, label: span.name, spanId: span.id })
  }
  return items
})

const showZoomHint = computed(() => !zoomId.value && !hasQuery.value)

const activeIsRootDefault = computed(() => activeSpan.value?.id === run.value.defaultSelectedId)

const detailHeading = computed(() => {
  const s = activeSpan.value
  if (!s) return ''
  return `${fmtKindLabel(s.kind)} · ${fmtStatusLabel(s.status)}`
})

function zoomOutOne() {
  if (!zoomId.value) return
  const current = props.definition?.spans?.find((s) => s.id === zoomId.value)
  const parentId = current?.parentId ?? null
  zoomId.value = parentId
  if (parentId) selectedId.value = parentId
  else {
    selectedId.value = run.value.defaultSelectedId
    hasUserNavigated.value = false
  }
}

function selectSpan(spanId, openSheet = true) {
  if (zoomId.value === spanId) {
    zoomOutOne()
  } else if (spanHasChildren(props.definition, spanId)) {
    zoomId.value = spanId
  }
  selectedId.value = spanId
  hasUserNavigated.value = true
  if (openSheet) sheetOpen.value = true
}

function selectBreadcrumb(crumb) {
  if (crumb.id === '__root__') {
    zoomId.value = null
    selectedId.value = run.value.defaultSelectedId
    hasUserNavigated.value = false
    sheetOpen.value = true
    return
  }
  zoomId.value = crumb.spanId
  selectedId.value = crumb.spanId
  hasUserNavigated.value = true
  sheetOpen.value = true
}

function onFlameKeydown(event) {
  if (event.key === 'Escape' && zoomId.value) {
    event.preventDefault()
    zoomOutOne()
  }
}

function setMode(modeId) {
  activeMode.value = modeId
}

function clearSearch() {
  searchQuery.value = ''
}

function blockStyle(span) {
  return {
    left: `${span.leftPct.toFixed(4)}%`,
    width: `calc(${span.widthPct.toFixed(4)}% - 2px)`,
  }
}

function mobileBarStyle(span) {
  return {
    '--mg-fg-ratio': span.ratio.toFixed(4),
  }
}

function spanAriaLabel(span) {
  return `${span.name}, ${fmtKindLabel(span.kind)}, ${fmtStatusLabel(span.status)}, ${span.metricText}`
}

function isRunningHighlight(span) {
  if (span.id === selectedId.value) return true
  if (!hasUserNavigated.value && span.id === run.value.defaultSelectedId) return true
  return false
}

function isErrorSpan(span) {
  return span.status === 'error' || span.status === 'failed'
}
</script>

<template>
  <div
    ref="root"
    class="mg-fg-wrap"
    :class="{
      'mg-fg-wrap--force-desktop': layout === 'desktop',
      'mg-fg-wrap--force-mobile': layout === 'mobile',
    }"
  >
    <article
      class="mg-fg"
      :class="{ 'mg-fg--motion-off': !motion || reducedMotion }"
      aria-label="Agent flame graph"
      @keydown="onFlameKeydown"
    >
      <!-- Header -->
      <header class="mg-fg__header">
        <div class="mg-fg__title-block">
          <div class="mg-fg__title-row">
            <h3 class="mg-fg__title">{{ run.title }}</h3>
            <span class="mg-fg__live-pill" :aria-label="`Run status: ${run.statusLabel}`">
              <span class="mg-fg__live-dot" aria-hidden="true" />
              {{ run.statusLabel }}
            </span>
          </div>
          <p class="mg-fg__summary">
            {{ run.durationSummary }} · {{ run.tokensSummary }} · {{ run.costSummary }}
          </p>
        </div>

        <div class="mg-fg__segment" role="group" aria-label="Flame graph metric">
          <button
            v-for="mode in FLAME_MODES"
            :key="mode.id"
            type="button"
            class="mg-fg__seg-btn"
            :class="{ 'is-active': activeMode === mode.id }"
            :aria-pressed="activeMode === mode.id"
            @click="setMode(mode.id)"
          >
            {{ mode.label }}
          </button>
        </div>
      </header>

      <!-- Breadcrumb + Search toolbar -->
      <div class="mg-fg__toolbar">
        <nav class="mg-fg__crumbs" aria-label="Span path">
          <template v-for="(crumb, idx) in breadcrumbs" :key="crumb.id">
            <span v-if="idx > 0" class="mg-fg__crumb-sep" aria-hidden="true">›</span>
            <button
              type="button"
              class="mg-fg__crumb"
              :class="{ 'is-current': idx === breadcrumbs.length - 1, 'mg-fg__crumb--root': idx === 0 }"
              :aria-current="idx === breadcrumbs.length - 1 ? 'location' : undefined"
              @click="selectBreadcrumb(crumb)"
            >
              <svg
                v-if="idx === 0"
                class="mg-fg__crumb-play"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M5.5 4.2v7.6L12 8 5.5 4.2z" />
              </svg>
              {{ crumb.label }}
            </button>
          </template>
          <span v-if="showZoomHint" class="mg-fg__zoom-hint">Click a block to zoom in</span>
        </nav>

        <div class="mg-fg__search">
          <svg
            class="mg-fg__search-icon"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="M10.5 10.5l3 3" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            class="mg-fg__search-input"
            placeholder="Search"
            aria-label="Search spans"
          />
          <button
            v-if="hasQuery"
            type="button"
            class="mg-fg__search-clear"
            aria-label="Clear search"
            @click="clearSearch"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- DESKTOP FLAME GRAPH -->
      <section class="mg-fg__desktop" aria-label="Multi-agent flame graph">
        <!-- Time / Metric Ruler -->
        <div class="mg-fg__ruler" aria-hidden="true">
          <span
            v-for="(tick, idx) in layoutData.ticks"
            :key="tick.label"
            class="mg-fg__tick-label"
            :class="{
              'is-first': idx === 0,
              'is-last': idx === layoutData.ticks.length - 1,
            }"
            :style="{ left: `${tick.leftPct}%` }"
          >
            {{ tick.label }}
          </span>
        </div>

        <!-- Flame Canvas -->
        <div class="mg-fg__canvas-wrap">
        <div class="mg-fg__canvas" tabindex="0" aria-label="Flame graph spans. Click a block to zoom in.">
          <!-- Subtle vertical gridlines -->
          <div class="mg-fg__grid" aria-hidden="true">
            <span
              v-for="(tick, idx) in layoutData.ticks"
              :key="`g-${tick.label}`"
              class="mg-fg__grid-line"
              :class="{ 'is-last': idx === layoutData.ticks.length - 1 }"
              :style="{ left: `${tick.leftPct}%` }"
            />
          </div>

          <!-- Playhead -->
          <div
            class="mg-fg__playhead"
            :style="{ left: `${layoutData.playheadPct}%` }"
            aria-hidden="true"
          >
            <span class="mg-fg__playhead-dot" />
            <span class="mg-fg__playhead-line" />
          </div>

          <!-- Span Rows -->
          <div class="mg-fg__rows">
            <div
              v-for="(rowSpans, depth) in layoutData.rows"
              :key="`row-${depth}`"
              class="mg-fg__row"
            >
              <button
                v-for="span in rowSpans"
                :key="span.id"
                type="button"
                class="mg-fg__block"
                :class="[
                  `mg-fg__block--${span.kind}`,
                  `mg-fg__block--${span.density}`,
                  {
                    'is-running': span.status === 'running' && span.relDepth === 0,
                    'is-selected': isRunningHighlight(span),
                    'is-dimmed': hasQuery && !matchedIds.has(span.id),
                    'is-match': hasQuery && matchedIds.has(span.id),
                    'mg-fg__block--error': isErrorSpan(span),
                  },
                ]"
                :style="blockStyle(span)"
                :title="`${span.name} · ${span.metricText}`"
                :aria-label="spanAriaLabel(span)"
                :aria-pressed="selectedId === span.id"
                @click="selectSpan(span.id, true)"
                @mouseenter="hoveredId = span.id"
                @mouseleave="hoveredId = null"
                @focus="hoveredId = span.id"
                @blur="hoveredId = null"
              >
                <!-- Agent icon -->
                <svg
                  v-if="span.kind === 'agent' && span.density !== 'narrow'"
                  class="mg-fg__icon"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.2" y="2.2" width="4.4" height="4.4" rx="1" />
                  <rect x="9.4" y="2.2" width="4.4" height="4.4" rx="1" />
                  <rect x="2.2" y="9.4" width="4.4" height="4.4" rx="1" />
                  <rect x="9.4" y="9.4" width="4.4" height="4.4" rx="1" />
                </svg>

                <!-- Model icon -->
                <svg
                  v-else-if="span.kind === 'model' && span.density !== 'narrow'"
                  class="mg-fg__icon mg-fg__icon--model"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M8 1.8l1.35 4.25L13.6 7.4l-4.25 1.35L8 13l-1.35-4.25L2.4 7.4l4.25-1.35L8 1.8z"
                  />
                </svg>

                <!-- Tool icon -->
                <svg
                  v-else-if="span.kind === 'tool'"
                  class="mg-fg__icon mg-fg__icon--tool"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 3.5H4a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 4 13.5h7a1.5 1.5 0 0 0 1.5-1.5V9.5"
                  />
                  <path d="M9.5 2.5h4v4" />
                  <path d="M7.5 8.5l6-6" />
                </svg>

                <span v-if="span.density !== 'chip'" class="mg-fg__block-label">
                  {{ span.name }}
                </span>

                <span v-if="span.density === 'wide'" class="mg-fg__block-metric">
                  {{ span.metricText }}
                </span>
              </button>
            </div>
          </div>

          <!-- Right-gutter tooltip card (never covers span labels) -->
          <aside
            v-if="activeSpan"
            class="mg-fg__tooltip"
            aria-label="Selected span metrics"
          >
            <div class="mg-fg__tooltip-head">
              <strong v-if="!activeIsRootDefault" class="mg-fg__tooltip-name">
                {{ activeSpan.name }}
              </strong>
              <span
                :class="activeIsRootDefault ? 'mg-fg__tooltip-title' : 'mg-fg__tooltip-sub'"
              >
                {{ detailHeading }}
              </span>
            </div>

            <dl class="mg-fg__metrics-grid">
              <div class="mg-fg__metric-cell">
                <dt>Total</dt>
                <dd>{{ fmtSec(activeSpan.durationSec) }}</dd>
              </div>
              <div class="mg-fg__metric-cell">
                <dt>Self</dt>
                <dd>
                  {{ fmtSec(activeSpan.selfSec) }}
                  <span class="mg-fg__metric-pct">{{ activeSpan.selfPct }}%</span>
                </dd>
              </div>
              <div class="mg-fg__metric-cell">
                <dt>Tokens</dt>
                <dd>{{ fmtTokens(activeSpan.tokens) }}</dd>
              </div>
              <div class="mg-fg__metric-cell">
                <dt>Cost</dt>
                <dd>{{ fmtCost(activeSpan.cost) }}</dd>
              </div>
            </dl>
          </aside>

          <p v-if="hasQuery && matchedIds.size === 0" class="mg-fg__empty-note">
            No spans match “{{ queryTrimmed }}”.
          </p>
        </div>
        </div>
      </section>

      <!-- MOBILE INDENTED LIST + BOTTOM SHEET -->
      <section class="mg-fg__mobile" aria-label="Span hierarchy">
        <ul v-if="mobileRows.length > 0" class="mg-fg__list">
          <li v-for="span in mobileRows" :key="`m-${span.id}`" class="mg-fg__list-item">
            <button
              type="button"
              class="mg-fg__list-row"
              :class="{ 'is-selected': selectedId === span.id }"
              :style="{ '--mg-fg-depth': span.relDepth ?? span.depth }"
              :aria-label="spanAriaLabel(span)"
              :aria-pressed="selectedId === span.id"
              @click="selectSpan(span.id, true)"
            >
              <span class="mg-fg__list-left">
                <svg
                  v-if="span.kind === 'agent'"
                  class="mg-fg__icon mg-fg__icon--agent"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.2" y="2.2" width="4.4" height="4.4" rx="1" />
                  <rect x="9.4" y="2.2" width="4.4" height="4.4" rx="1" />
                  <rect x="2.2" y="9.4" width="4.4" height="4.4" rx="1" />
                  <rect x="9.4" y="9.4" width="4.4" height="4.4" rx="1" />
                </svg>
                <svg
                  v-else-if="span.kind === 'model'"
                  class="mg-fg__icon mg-fg__icon--model"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M8 1.8l1.35 4.25L13.6 7.4l-4.25 1.35L8 13l-1.35-4.25L2.4 7.4l4.25-1.35L8 1.8z"
                  />
                </svg>
                <svg
                  v-else
                  class="mg-fg__icon mg-fg__icon--tool"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 3.5H4a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 4 13.5h7a1.5 1.5 0 0 0 1.5-1.5V9.5"
                  />
                  <path d="M9.5 2.5h4v4" />
                  <path d="M7.5 8.5l6-6" />
                </svg>

                <span class="mg-fg__list-name">{{ span.name }}</span>
              </span>

              <span class="mg-fg__list-bar-track" aria-hidden="true">
                <span
                  class="mg-fg__list-bar"
                  :class="[
                    `mg-fg__list-bar--${span.kind}`,
                    {
                      'is-active-bar': isRunningHighlight(span),
                      'mg-fg__list-bar--error': isErrorSpan(span),
                    },
                  ]"
                  :style="mobileBarStyle(span)"
                />
              </span>

              <span class="mg-fg__list-metric">{{ span.metricText }}</span>
            </button>
          </li>
        </ul>

        <div v-else class="mg-fg__empty-mobile">
          <p>No spans match “{{ queryTrimmed }}”.</p>
          <button type="button" class="mg-fg__empty-reset" @click="clearSearch">
            Clear search
          </button>
        </div>

        <!-- Mobile Span details bottom sheet -->
        <section
          v-if="sheetOpen && activeSpan"
          class="mg-fg__sheet"
          aria-label="Span details"
        >
          <span class="mg-fg__sheet-handle" aria-hidden="true" />
          <div class="mg-fg__sheet-head">
            <h4 class="mg-fg__sheet-title">Span details</h4>
            <button
              type="button"
              class="mg-fg__sheet-close"
              aria-label="Close span details"
              @click="sheetOpen = false"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
              </svg>
            </button>
          </div>

          <div class="mg-fg__sheet-sub">
            <strong v-if="!activeIsRootDefault" class="mg-fg__sheet-span-name">
              {{ activeSpan.name }}
            </strong>
            <span :class="activeIsRootDefault ? 'mg-fg__sheet-kind' : 'mg-fg__sheet-kind-muted'">
              {{ detailHeading }}
            </span>
          </div>

          <dl class="mg-fg__sheet-rows">
            <div class="mg-fg__sheet-row">
              <dt>Total</dt>
              <dd>{{ fmtSec(activeSpan.durationSec) }}</dd>
            </div>
            <div class="mg-fg__sheet-row">
              <dt>Self</dt>
              <dd>
                {{ fmtSec(activeSpan.selfSec) }}
                <span class="mg-fg__metric-pct">{{ activeSpan.selfPct }}%</span>
              </dd>
            </div>
            <div class="mg-fg__sheet-row">
              <dt>Tokens</dt>
              <dd>{{ fmtTokens(activeSpan.tokens) }}</dd>
            </div>
            <div class="mg-fg__sheet-row">
              <dt>Cost</dt>
              <dd>{{ fmtCost(activeSpan.cost) }}</dd>
            </div>
          </dl>
        </section>
      </section>
    </article>
  </div>
</template>
