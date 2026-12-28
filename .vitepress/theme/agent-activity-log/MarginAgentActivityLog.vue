<script setup>
import {
  computed,
  getCurrentInstance,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue'
import defaultDefinition from './agent-activity-log.json'
import {
  KIND_SR_LABEL,
  agentMarkCells,
  defaultFormatTime,
  groupDisplayBlocks,
  hasRunningEntry,
  headerCountLabel,
  threadMeta,
  toIsoDatetime,
} from './agent-activity-log-logic.mjs'

const MAIN_LANE_X = 11
const LANE_STEP = 32

const props = defineProps({
  entries: { type: Array, default: undefined },
  agents: { type: Array, default: undefined },
  task: { type: String, default: undefined },
  formatTime: { type: Function, default: undefined },
  title: { type: String, default: undefined },
  empty: { type: String, default: undefined },
  className: { type: String, default: '' },
  definition: { type: Object, default: () => defaultDefinition },
})

const emit = defineEmits(['answer'])

const instance = getCurrentInstance()
const hasAnswerListener = computed(() => Boolean(instance?.vnode?.props?.onAnswer))

const scrollEl = ref(null)
const rootEl = ref(null)
const rowEls = ref({})
const dotEls = ref({})
const userPinnedScroll = ref(false)
const reducedMotion = ref(false)
const liveStatus = ref('')
const animatedEntryIds = ref(new Set())

const localEntries = ref([])

function hydrateEntries(source) {
  return source.map((e) => ({ ...e, status: e.status ?? 'done' }))
}

function syncFromProps() {
  const list = Array.isArray(props.entries)
    ? props.entries
    : props.definition?.entries ?? []
  localEntries.value = hydrateEntries(list)
}

watch(() => [props.entries, props.definition], syncFromProps, { deep: true, immediate: true })

const resolvedAgents = computed(() =>
  Array.isArray(props.agents) ? props.agents : props.definition?.agents ?? [],
)
const resolvedTitle = computed(() => props.title ?? props.definition?.title ?? 'Activity')
const resolvedTask = computed(() => props.task ?? props.definition?.task ?? '')
const resolvedEmpty = computed(() => props.empty ?? props.definition?.empty ?? 'Nothing happened yet')
const formatTimeFn = computed(() => props.formatTime ?? defaultFormatTime)

const singleAgentBlue = computed(() => resolvedAgents.value.length <= 1)

const threadBundle = computed(() => threadMeta(localEntries.value))
const threadLanes = computed(() => threadBundle.value.lanes)
const threadMetaMap = computed(() => threadBundle.value.meta)

const displayBlocks = computed(() => groupDisplayBlocks(localEntries.value))

const headerStatus = computed(() => headerCountLabel(localEntries.value))

const isWorking = computed(() => hasRunningEntry(localEntries.value))

watch(
  headerStatus,
  (value) => {
    liveStatus.value = value
  },
  { immediate: true },
)

function laneXForEntry(entry) {
  const t = entry.thread
  if (!t) return MAIN_LANE_X
  const lane = threadLanes.value.get(t) ?? 1
  return MAIN_LANE_X + lane * LANE_STEP
}

function agentById(id) {
  return resolvedAgents.value.find((a) => a.id === id)
}

function markTone(agent) {
  if (agent?.person) return 'ink'
  if (singleAgentBlue.value) return 'blue'
  return 'agent'
}

function setRowRef(id, el) {
  if (el) rowEls.value[id] = el
  else delete rowEls.value[id]
}

function setDotRef(id, el) {
  if (el) dotEls.value[id] = el
  else delete dotEls.value[id]
}

function onScroll() {
  const el = scrollEl.value
  if (!el) return
  const dist = el.scrollHeight - el.scrollTop - el.clientHeight
  userPinnedScroll.value = dist > 48
}

function scrollToEnd(force = false) {
  const el = scrollEl.value
  if (!el || (userPinnedScroll.value && !force)) return
  el.scrollTop = el.scrollHeight
}

const railSegments = ref([])
const railForks = ref([])

function measureRail() {
  const scroll = scrollEl.value
  if (!scroll || typeof scroll.getBoundingClientRect !== 'function') return
  const origin = scroll.getBoundingClientRect()
  const entries = localEntries.value
  /** @type {{ x1:number,y1:number,x2:number,y2:number, key:string, animate?:boolean }[]} */
  const segs = []
  /** @type {{ d:string, key:string }[]} */
  const forks = []

  const pos = (id) => {
    const dot = dotEls.value[id]
    if (!dot) return null
    const r = dot.getBoundingClientRect()
    return { x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 }
  }

  for (let i = 1; i < entries.length; i += 1) {
    const prev = entries[i - 1]
    const cur = entries[i]
    const p0 = pos(prev.id)
    const p1 = pos(cur.id)
    if (!p0 || !p1) continue
    const sameLane =
      (prev.thread ?? '') === (cur.thread ?? '')
    if (sameLane) {
      segs.push({
        key: `v-${prev.id}-${cur.id}`,
        x1: p0.x,
        y1: p0.y,
        x2: p1.x,
        y2: p1.y,
        animate: animatedEntryIds.value.has(cur.id),
      })
    }
  }

  for (const [thread, info] of threadMetaMap.value.entries()) {
    const forkEntry = entries[info.firstIndex]
    const forkAnchor =
      info.forkAfterIndex >= 0 ? entries[info.forkAfterIndex] : null
  const forkFrom = forkAnchor ? pos(forkAnchor.id) : null
    const forkTo = forkEntry ? pos(forkEntry.id) : null
    if (forkFrom && forkTo) {
      const stem = forkFrom.y + 10
      const d = `M ${forkFrom.x} ${forkFrom.y} L ${forkFrom.x} ${stem} C ${forkFrom.x} ${stem + 16}, ${forkTo.x} ${forkTo.y - 16}, ${forkTo.x} ${forkTo.y}`
      forks.push({ key: `fork-${thread}`, d })
    }
    if (info.merged) {
      const mergeIndex = entries.findIndex((e) => e.merges?.includes(thread))
      if (mergeIndex >= 0) {
        let lastThreadId = forkEntry?.id
        for (let j = info.firstIndex; j < mergeIndex; j += 1) {
          if (entries[j].thread === thread) lastThreadId = entries[j].id
        }
        const from = lastThreadId ? pos(lastThreadId) : null
        const to = pos(entries[mergeIndex].id)
        if (from && to) {
          const d = `M ${from.x} ${from.y} C ${from.x} ${from.y + 20}, ${to.x} ${to.y - 20}, ${to.x} ${to.y}`
          forks.push({ key: `merge-${thread}`, d })
        }
      }
    }
  }

  railSegments.value = segs
  railForks.value = forks
}

let resizeObs = null
let mediaQuery = null

onMounted(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.value = mediaQuery.matches
    mediaQuery.addEventListener('change', onMotionPref)
  }
  nextTick(() => {
    measureRail()
    scrollToEnd(true)
    if (typeof ResizeObserver === 'function' && scrollEl.value) {
      resizeObs = new ResizeObserver(() => {
        measureRail()
      })
      resizeObs.observe(scrollEl.value)
    }
  })
})

function onMotionPref(e) {
  reducedMotion.value = e.matches
}

onUnmounted(() => {
  resizeObs?.disconnect()
  mediaQuery?.removeEventListener('change', onMotionPref)
})

watch(localEntries, async () => {
  await nextTick()
  measureRail()
  scrollToEnd()
}, { deep: true })

function noteAnimated(id) {
  if (reducedMotion.value) return
  animatedEntryIds.value = new Set([...animatedEntryIds.value, id])
  window.setTimeout(() => {
    const next = new Set(animatedEntryIds.value)
    next.delete(id)
    animatedEntryIds.value = next
    measureRail()
  }, 900)
}

defineExpose({ appendEntry, replayEntries, noteAnimated, measureRail, scrollToEnd })

function appendEntry(entry) {
  localEntries.value = [...localEntries.value, { ...entry, status: entry.status ?? 'done' }]
  noteAnimated(entry.id)
}

function replayEntries(list) {
  userPinnedScroll.value = false
  animatedEntryIds.value = new Set()
  localEntries.value = hydrateEntries(list ?? [])
}

function answerEntry(entry, choice) {
  emit('answer', entry, choice)
  const idx = localEntries.value.findIndex((e) => e.id === entry.id)
  if (idx < 0) return
  const next = [...localEntries.value]
  next[idx] = {
    ...next[idx],
    answer: choice === 'approved' ? 'Approved' : 'Not now',
  }
  localEntries.value = next
}

function onKeydownRoot(event) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const el = scrollEl.value
  if (!el || document.activeElement !== rootEl.value) return
  event.preventDefault()
  const delta = event.key === 'ArrowDown' ? 72 : -72
  el.scrollBy({ top: delta, behavior: reducedMotion.value ? 'auto' : 'smooth' })
}

function activateChip(event, href) {
  if (!href) return
  if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return
  if (event.type === 'keydown') event.preventDefault()
  window.open(href, '_blank', 'noopener,noreferrer')
}

function sentenceParts(entry) {
  const agent = agentById(entry.agent)
  const name = agent?.name ?? entry.agent ?? 'Agent'
  return { name, sr: KIND_SR_LABEL[entry.kind] ?? entry.kind }
}
</script>

<template>
  <article
    ref="rootEl"
    class="mg-aal"
    :class="[className, { 'mg-aal--working': isWorking }]"
    :data-reduced="reducedMotion ? 'true' : undefined"
    tabindex="0"
    role="region"
    :aria-label="`${resolvedTitle} log`"
    @keydown="onKeydownRoot"
  >
    <header class="mg-aal__head">
      <div class="mg-aal__titles">
        <h3 class="mg-aal__title">{{ resolvedTitle }}</h3>
        <p v-if="resolvedTask" class="mg-aal__task">{{ resolvedTask }}</p>
      </div>
      <span class="mg-aal__count" role="status" aria-live="polite" aria-atomic="true">{{ liveStatus }}</span>
    </header>

    <div
      v-if="!localEntries.length"
      class="mg-aal__empty"
    >
      {{ resolvedEmpty }}
    </div>

    <div
      v-else
      ref="scrollEl"
      class="mg-aal__scroll"
      data-fade="true"
      @scroll="onScroll"
    >
      <svg class="mg-aal__rail-svg" aria-hidden="true">
        <line
          v-for="seg in railSegments"
          :key="seg.key"
          class="mg-aal__rail-line"
          :class="{ 'is-new': seg.animate && !reducedMotion }"
          :x1="seg.x1"
          :y1="seg.y1"
          :x2="seg.x2"
          :y2="seg.y2"
        />
        <path
          v-for="path in railForks"
          :key="path.key"
          class="mg-aal__rail-fork"
          :d="path.d"
          fill="none"
        />
      </svg>

      <template v-for="block in displayBlocks" :key="block.kind === 'group' ? `g-${block.label}` : block.entry.id">
        <h4 v-if="block.kind === 'group'" class="mg-aal__group">{{ block.label }}</h4>
        <div
          v-else
          :ref="(el) => setRowRef(block.entry.id, el)"
          class="mg-aal__row"
          :class="{
            'is-running': (block.entry.status ?? 'done') === 'running',
            'is-error': block.entry.kind === 'error' || block.entry.status === 'failed',
            'is-new': animatedEntryIds.has(block.entry.id) && !reducedMotion,
          }"
          :data-thread="block.entry.thread || undefined"
        >
          <span
            :ref="(el) => setDotRef(block.entry.id, el)"
            class="mg-aal__dot"
            :class="{
              'is-running': (block.entry.status ?? 'done') === 'running',
              'is-error': block.entry.kind === 'error' || block.entry.status === 'failed',
            }"
            :style="{ '--lane-x': `${laneXForEntry(block.entry)}px` }"
            aria-hidden="true"
          ></span>
          <div class="mg-aal__content">
            <p class="mg-aal__line">
              <span class="mg-aal__sr">{{ sentenceParts(block.entry).sr }}:</span>
              <span
                v-if="block.entry.agent"
                class="mg-aal__mark"
                :class="`mg-aal__mark--${markTone(agentById(block.entry.agent))}`"
                :style="agentById(block.entry.agent)?.color ? { '--mark-accent': agentById(block.entry.agent).color } : undefined"
                aria-hidden="true"
              >
                <i
                  v-for="(on, ci) in agentMarkCells(block.entry.agent)"
                  :key="ci"
                  :data-on="on ? 'true' : undefined"
                ></i>
              </span>
              <span class="mg-aal__agent">{{ sentenceParts(block.entry).name }}</span>
              {{ block.entry.action }}
              <component
                :is="block.entry.chip?.href ? 'a' : 'span'"
                v-if="block.entry.chip"
                class="mg-aal__chip"
                :href="block.entry.chip.href"
                :target="block.entry.chip.href ? '_blank' : undefined"
                :rel="block.entry.chip.href ? 'noopener noreferrer' : undefined"
                @keydown="block.entry.chip.href && activateChip($event, block.entry.chip.href)"
              >{{ block.entry.chip.label }}</component>
              <template v-if="block.entry.after"> {{ block.entry.after }}</template>
              <time
                class="mg-aal__time"
                :datetime="toIsoDatetime(block.entry.at)"
              >{{ formatTimeFn(block.entry.at) }}</time>
            </p>

            <blockquote v-if="block.entry.quote" class="mg-aal__quote">{{ block.entry.quote }}</blockquote>

            <p v-if="block.entry.badge" class="mg-aal__badge" role="status">{{ block.entry.badge }}</p>
            <p v-if="block.entry.answer" class="mg-aal__answer">{{ block.entry.answer }}</p>

            <div
              v-if="block.entry.kind === 'ask' && hasAnswerListener && !block.entry.answer"
              class="mg-aal__ask"
              role="group"
              :aria-label="`Answer: ${block.entry.quote || block.entry.action}`"
            >
              <button type="button" @click="answerEntry(block.entry, 'approved')">Approve</button>
              <button type="button" class="mg-aal__ask-secondary" @click="answerEntry(block.entry, 'denied')">Not now</button>
            </div>
          </div>
        </div>
      </template>
    </div>
  </article>
</template>