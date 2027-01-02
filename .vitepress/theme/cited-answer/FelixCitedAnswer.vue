<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import defaultDefinition from './cited-answer.json'

const props = defineProps({
  segments: { type: Array, default: undefined },
  sources: { type: Array, default: undefined },
  pagesRead: { type: Number, default: undefined },
  defaultOpen: { type: String, default: undefined },
  action: { type: Object, default: undefined },
  framed: { type: Boolean, default: true },
  className: { type: String, default: '' },
  definition: { type: Object, default: () => defaultDefinition },
})

const emit = defineEmits(['open-source', 'preview-change', 'action', 'copy-quote'])

const uid = useId()
const previewId = `ca-preview-${uid}`
const liveId = `ca-live-${uid}`

const rootEl = ref(null)
const chipsEl = ref(null)
const previewEl = ref(null)
const chipButtons = ref([])

const openId = ref(props.defaultOpen || null)
const hoverSource = ref(null)
const focusSource = ref(null)
const hoverSegment = ref(null)
const focusSegment = ref(null)
const chipsExpanded = ref(false)
const visibleChipCount = ref(99)
const copied = ref(false)
const liveAnnouncement = ref('')
const captionKey = ref(0)
const previewKey = ref(0)
const reducedMotion = ref(false)
const isCompact = ref(false)
const isNarrow = ref(false)

let resizeObs = null
let motionQuery = null
let copyTimer = null
let lastTrigger = null

const resolvedSources = computed(() =>
  Array.isArray(props.sources) ? props.sources : (props.definition?.sources ?? []),
)
const resolvedSegments = computed(() =>
  Array.isArray(props.segments) ? props.segments : (props.definition?.segments ?? []),
)
const resolvedPagesRead = computed(() =>
  props.pagesRead !== undefined ? props.pagesRead : (props.definition?.pagesRead ?? null),
)
const resolvedAction = computed(() => {
  if (props.action === null) return null
  if (props.action !== undefined) return props.action
  return props.definition?.action ?? null
})

const sourceById = computed(() => {
  const map = new Map()
  resolvedSources.value.forEach((source, index) => {
    map.set(source.id, { ...source, index, number: index + 1 })
  })
  return map
})

const numberedSources = computed(() =>
  resolvedSources.value.map((source, index) => ({
    ...source,
    index,
    number: index + 1,
    icon: source.icon || String(source.site || source.title || '?').slice(0, 1).toUpperCase(),
    tone: source.tone || (index % 2 === 0 ? 'gray' : 'green'),
  })),
)

function splitEdges(text) {
  const raw = String(text ?? '')
  const lead = raw.match(/^\s*/)?.[0] ?? ''
  const trail = raw.match(/\s*$/)?.[0] ?? ''
  const core = raw.slice(lead.length, raw.length - trail.length)
  return { lead, core, trail }
}

function splitKeep(core) {
  if (!core) return { head: '', keep: '' }
  const match = core.match(/^(.*?)(\S+)$/s)
  if (!match) return { head: '', keep: core }
  return { head: match[1], keep: match[2] }
}

const paragraphs = computed(() => {
  const groups = []
  resolvedSegments.value.forEach((segment, index) => {
    const cites = (segment.cite || []).filter((id) => sourceById.value.has(id))
    const { lead, core, trail } = splitEdges(segment.text)
    const { head, keep } = splitKeep(core)
    const item = {
      index,
      lead,
      head,
      keep,
      trail,
      cites: cites.map((id) => sourceById.value.get(id)),
      cited: cites.length > 0,
    }
    if (!groups.length || segment.paragraph) groups.push([])
    groups[groups.length - 1].push(item)
  })
  return groups
})

const sentenceCount = computed(() => resolvedSegments.value.length)
const backedCount = computed(
  () =>
    resolvedSegments.value.filter((segment) =>
      (segment.cite || []).some((id) => sourceById.value.has(id)),
    ).length,
)

const coverageCaption = computed(() => {
  const backed = backedCount.value
  const total = sentenceCount.value
  const noun = total === 1 ? 'sentence' : 'sentences'
  return `${backed} of ${total} ${noun} backed by a source`
})

const activeSourceId = computed(
  () => hoverSource.value || focusSource.value || openId.value || null,
)
const activeSegmentIndex = computed(() =>
  hoverSegment.value !== null ? hoverSegment.value : focusSegment.value,
)
const chipHoverActive = computed(() => Boolean(hoverSource.value || focusSource.value) && activeSegmentIndex.value === null)

const openSource = computed(() => (openId.value ? sourceById.value.get(openId.value) : null))

function sourceLabel(source) {
  if (!source) return 'Source'
  return `Source ${source.number}: ${source.site} – ${source.title}`
}

function domainOf(source) {
  if (!source?.url) return source?.site || ''
  try {
    return new URL(source.url).hostname.replace(/^www\./, '')
  } catch {
    return source.site || ''
  }
}

function citingSentences(sourceId) {
  return resolvedSegments.value.filter((segment) => (segment.cite || []).includes(sourceId)).length
}

const captionParts = computed(() => {
  const hovered = hoverSource.value || focusSource.value
  if (hovered && sourceById.value.has(hovered)) {
    const source = sourceById.value.get(hovered)
    if (chipHoverActive.value) {
      const n = citingSentences(hovered)
      return { strong: source.site, rest: `cited in ${n} sentence${n === 1 ? '' : 's'}` }
    }
    return { strong: source.site, rest: source.title }
  }
  if (openId.value && sourceById.value.has(openId.value)) {
    const source = sourceById.value.get(openId.value)
    return { strong: source.site, rest: source.title }
  }
  return { strong: '', rest: coverageCaption.value }
})

function announce(message) {
  liveAnnouncement.value = message
}

function setOpen(id, trigger) {
  const next = id && sourceById.value.has(id) ? id : null
  if (openId.value === next) {
    openId.value = null
    emit('preview-change', null)
    previewKey.value += 1
    captionKey.value += 1
    return
  }
  openId.value = next
  lastTrigger = trigger || lastTrigger
  emit('preview-change', next)
  previewKey.value += 1
  captionKey.value += 1
  if (next) {
    const source = sourceById.value.get(next)
    announce(`${sourceLabel(source)} preview opened`)
  }
}

function closePreview(restoreFocus = true) {
  if (!openId.value) return
  const source = sourceById.value.get(openId.value)
  openId.value = null
  emit('preview-change', null)
  previewKey.value += 1
  captionKey.value += 1
  announce('Source preview closed')
  if (restoreFocus) {
    nextTick(() => {
      const chip = chipButtons.value[source?.index]
      if (chip && typeof chip.focus === 'function') chip.focus()
      else if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus()
    })
  }
}

function onMarkerActivate(source, event) {
  setOpen(source.id, event?.currentTarget)
}

function onMarkerPointerUp(source, event) {
  if (event.button != null && event.button !== 0) return
  onMarkerActivate(source, event)
}

function onMarkerClick(source, event) {
  // Pointer activation is handled on pointerup so expanded ::after hit areas still
  // open the citation when the subsequent click is retargeted to the paragraph.
  if (!event.detail) onMarkerActivate(source, event)
}

function onChipActivate(source, event) {
  setOpen(source.id, event?.currentTarget)
}

function onChipKeydown(event, index) {
  const count = visibleSources.value.length + (showMore.value ? 1 : 0)
  if (!count) return
  let next = index
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % count
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + count) % count
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = count - 1
  else if (event.key === 'Escape') {
    event.preventDefault()
    closePreview(true)
    return
  } else return
  event.preventDefault()
  const buttons = chipsEl.value?.querySelectorAll?.('[data-ca-chip]') || []
  const target = buttons[next]
  if (target && typeof target.focus === 'function') target.focus()
}

function onRootKeydown(event) {
  if (event.key === 'Escape' && openId.value) {
    event.preventDefault()
    closePreview(true)
  }
}

function highlightParts(source) {
  const quote = String(source?.quote || '')
  if (!quote) return [{ text: '', mark: false }]
  let phrases = Array.isArray(source.highlight) ? source.highlight.filter(Boolean) : []
  if (!phrases.length) {
    const citing = resolvedSegments.value
      .filter((segment) => (segment.cite || []).includes(source.id))
      .map((segment) => segment.text)
      .join(' ')
    const words = new Set(
      (citing.match(/[A-Za-z0-9%]+/g) || [])
        .filter((word) => word.length >= 5 || /\d/.test(word))
        .map((word) => word.toLowerCase()),
    )
    phrases = (quote.match(/[A-Za-z0-9%]+/g) || []).filter((word) => words.has(word.toLowerCase()))
  }
  if (!phrases.length) return [{ text: quote, mark: false }]
  const escaped = phrases
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((phrase) => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = []
  let last = 0
  let match
  while ((match = re.exec(quote))) {
    if (match.index > last) parts.push({ text: quote.slice(last, match.index), mark: false })
    parts.push({ text: match[0], mark: true })
    last = match.index + match[0].length
  }
  if (last < quote.length) parts.push({ text: quote.slice(last), mark: false })
  return parts
}

const quoteParts = computed(() => (openSource.value ? highlightParts(openSource.value) : []))

async function copyQuote() {
  const quote = openSource.value?.quote
  if (!quote) return
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(quote)
    }
  } catch {
    /* preview hosts may block clipboard; still confirm the action */
  }
  copied.value = true
  announce('Quote copied')
  emit('copy-quote', quote)
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 1600)
}

function openExternal(event) {
  const source = openSource.value
  if (!source) return
  emit('open-source', source)
  if (event) event.preventDefault()
}

function onAction() {
  emit('action')
  announce(resolvedAction.value?.label || 'Follow up')
}

const visibleSources = computed(() => {
  if (chipsExpanded.value) return numberedSources.value
  return numberedSources.value.slice(0, Math.max(1, visibleChipCount.value))
})
const hiddenCount = computed(() =>
  chipsExpanded.value ? 0 : Math.max(0, numberedSources.value.length - visibleSources.value.length),
)
const showMore = computed(() => hiddenCount.value > 0)

function measureChips() {
  const root = rootEl.value
  if (!root || typeof root.getBoundingClientRect !== 'function') return
  const width = root.getBoundingClientRect().width || 460
  isCompact.value = width < 360
  isNarrow.value = width < 400
  if (chipsExpanded.value) {
    visibleChipCount.value = numberedSources.value.length
    return
  }
  const chips = chipsEl.value
  if (!chips || typeof chips.querySelectorAll !== 'function') {
    visibleChipCount.value = numberedSources.value.length
    return
  }
  const items = [...chips.querySelectorAll('[data-ca-measure]')]
  if (!items.length) {
    visibleChipCount.value = numberedSources.value.length
    return
  }
  const maxRows = width < 360 ? 1 : 2
  const rowTops = []
  let fit = 0
  for (let i = 0; i < items.length; i++) {
    const top = Math.round(items[i].offsetTop || 0)
    if (!rowTops.includes(top)) rowTops.push(top)
    if (rowTops.length > maxRows) break
    fit = i + 1
  }
  if (fit < numberedSources.value.length) {
    visibleChipCount.value = Math.max(1, Math.min(fit, numberedSources.value.length - 1))
  } else {
    visibleChipCount.value = numberedSources.value.length
  }
  if (numberedSources.value.length > 4) {
    visibleChipCount.value = Math.min(visibleChipCount.value, 4)
  }
}

function expandChips() {
  chipsExpanded.value = true
  visibleChipCount.value = numberedSources.value.length
  announce(`Showing all ${numberedSources.value.length} sources`)
}

function segmentState(segment) {
  const activeId = activeSourceId.value
  const citesActive = activeId ? segment.cites.some((source) => source.id === activeId) : false
  const isActiveSegment = activeSegmentIndex.value === segment.index
  if (activeSegmentIndex.value !== null) {
    return {
      lit: isActiveSegment,
      dim: !isActiveSegment && Boolean(activeId),
    }
  }
  if (activeId) {
    return { lit: citesActive, dim: !citesActive }
  }
  return { lit: false, dim: false }
}

function chipLit(source) {
  return activeSourceId.value === source.id
}
function chipDim(source) {
  return Boolean(activeSourceId.value) && activeSourceId.value !== source.id
}
function markerLit(source, segmentIndex) {
  if (activeSegmentIndex.value !== null) {
    return activeSegmentIndex.value === segmentIndex && source.id === (hoverSource.value || focusSource.value || source.id)
      ? sourceById.value.get(hoverSource.value || focusSource.value)?.id === source.id ||
          resolvedSegments.value[segmentIndex]?.cite?.includes(source.id)
      : false
  }
  return activeSourceId.value === source.id
}

function onMarkerEnter(source, index) {
  hoverSource.value = source.id
  hoverSegment.value = index
  captionKey.value += 1
}
function onMarkerLeave() {
  hoverSource.value = null
  hoverSegment.value = null
  captionKey.value += 1
}
function onMarkerFocus(source, index) {
  focusSource.value = source.id
  focusSegment.value = index
  captionKey.value += 1
}
function onMarkerBlur() {
  focusSource.value = null
  focusSegment.value = null
  captionKey.value += 1
}
function onChipEnter(source) {
  hoverSource.value = source.id
  hoverSegment.value = null
  captionKey.value += 1
}
function onChipLeave() {
  hoverSource.value = null
  captionKey.value += 1
}
function onChipFocus(source) {
  focusSource.value = source.id
  focusSegment.value = null
  captionKey.value += 1
}
function onChipBlur() {
  focusSource.value = null
  captionKey.value += 1
}

function onMotionChange(event) {
  reducedMotion.value = Boolean(event.matches)
}

onMounted(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.value = motionQuery.matches
    motionQuery.addEventListener?.('change', onMotionChange)
  }
  measureChips()
  if (typeof ResizeObserver !== 'undefined' && rootEl.value) {
    resizeObs = new ResizeObserver(() => measureChips())
    resizeObs.observe(rootEl.value)
  }
  if (props.defaultOpen && sourceById.value.has(props.defaultOpen)) {
    openId.value = props.defaultOpen
  }
})

onUnmounted(() => {
  resizeObs?.disconnect()
  motionQuery?.removeEventListener?.('change', onMotionChange)
  clearTimeout(copyTimer)
})

watch(
  () => props.defaultOpen,
  (id) => {
    if (id && sourceById.value.has(id)) openId.value = id
  },
)

watch(captionParts, () => {
  captionKey.value += 1
})

function setChipRef(el, index) {
  if (el) chipButtons.value[index] = el
}
</script>

<template>
  <article
    ref="rootEl"
    class="ui-ca"
    :class="[
      className,
      {
        'ui-ca--framed': framed,
        'ui-ca--open': Boolean(openId),
        'ui-ca--compact': isCompact,
        'ui-ca--narrow': isNarrow,
        'ui-ca--reduced': reducedMotion,
        'ui-ca--chip-hot': chipHoverActive,
      },
    ]"
    role="group"
    aria-label="Answer with sources"
    @keydown="onRootKeydown"
  >
    <div class="ui-ca__body">
      <header class="ui-ca__head">
        <span class="ui-ca__stack" aria-hidden="true">
          <span
            v-for="source in numberedSources.slice(0, 3)"
            :key="source.id"
            class="ui-ca__glyph"
            :data-tone="source.tone"
          >{{ source.icon }}</span>
        </span>
        <span class="ui-ca__meta">
          <span>{{ numberedSources.length }} source{{ numberedSources.length === 1 ? '' : 's' }}</span>
          <span v-if="resolvedPagesRead != null">
            <span class="ui-ca__dot"> · </span>{{ resolvedPagesRead }} pages read
          </span>
        </span>
      </header>

      <div class="ui-ca__text">
        <div v-for="(paragraph, pIndex) in paragraphs" :key="pIndex" class="ui-ca__p">
          <span
            v-for="segment in paragraph"
            :key="segment.index"
            class="ui-ca__seg"
            :class="{
              'is-lit': segmentState(segment).lit,
              'is-dim': segmentState(segment).dim,
            }"
          >
            <span v-if="segment.lead">{{ segment.lead }}</span>
            <span>{{ segment.head }}</span>
            <span class="ui-ca__keep">{{ segment.keep }}<button
              v-for="source in segment.cites"
              :key="`${segment.index}-${source.id}`"
              type="button"
              class="ui-ca__marker"
              :class="{ 'is-lit': chipLit(source) }"
              :data-source="source.id"
              :aria-expanded="String(openId === source.id)"
              :aria-controls="previewId"
              :aria-label="sourceLabel(source)"
              @mouseenter="onMarkerEnter(source, segment.index)"
              @mouseleave="onMarkerLeave"
              @focus="onMarkerFocus(source, segment.index)"
              @blur="onMarkerBlur"
              @pointerup="onMarkerPointerUp(source, $event)"
              @click="onMarkerClick(source, $event)"
            >{{ source.number }}</button></span>
            <span v-if="segment.trail">{{ segment.trail }}</span>
          </span>
        </div>
      </div>

      <div
        ref="chipsEl"
        class="ui-ca__chips"
        role="list"
        aria-label="Sources"
      >
        <span
          v-for="source in visibleSources"
          :key="source.id"
          class="ui-ca__chip-item"
          role="listitem"
        >
          <button
            :ref="(el) => setChipRef(el, source.index)"
            type="button"
            class="ui-ca__chip"
            data-ca-chip
            :class="{ 'is-lit': chipLit(source), 'is-dim': chipDim(source) }"
            :data-source="source.id"
            :aria-expanded="String(openId === source.id)"
            :aria-controls="previewId"
            :aria-label="sourceLabel(source)"
            @mouseenter="onChipEnter(source)"
            @mouseleave="onChipLeave"
            @focus="onChipFocus(source)"
            @blur="onChipBlur"
            @click="onChipActivate(source, $event)"
            @keydown="onChipKeydown($event, source.index)"
          >
            <span class="ui-ca__glyph" :data-tone="source.tone" aria-hidden="true">{{ source.icon }}</span>
            <span class="ui-ca__chip-name" :title="source.site">{{ source.site }}</span>
            <span class="ui-ca__chip-num">{{ source.number }}</span>
          </button>
        </span>
        <span v-if="showMore" class="ui-ca__chip-item" role="listitem">
          <button
            type="button"
            class="ui-ca__more"
            data-ca-chip
            :aria-expanded="String(chipsExpanded)"
            :aria-label="`Show ${hiddenCount} more sources`"
            @click="expandChips"
            @keydown="onChipKeydown($event, visibleSources.length)"
          >+{{ hiddenCount }}</button>
        </span>
      </div>

      <div class="ui-ca__ruler" aria-hidden="true">
        <span
          v-for="source in numberedSources"
          :key="`measure-${source.id}`"
          class="ui-ca__chip"
          data-ca-measure
        >
          <span class="ui-ca__glyph" :data-tone="source.tone">{{ source.icon }}</span>
          <span class="ui-ca__chip-name">{{ source.site }}</span>
          <span class="ui-ca__chip-num">{{ source.number }}</span>
        </span>
        <span class="ui-ca__more">+{{ numberedSources.length }}</span>
      </div>

      <div
        :id="previewId"
        ref="previewEl"
        class="ui-ca__fold"
        role="region"
        :aria-label="openSource ? sourceLabel(openSource) : 'Source preview'"
        :inert="!openId"
        :aria-hidden="openId ? undefined : 'true'"
      >
        <div class="ui-ca__clip">
          <div v-if="openSource" :key="previewKey" class="ui-ca__preview">
            <div class="ui-ca__pv-head">
              <span class="ui-ca__glyph" :data-tone="openSource.tone" aria-hidden="true">{{ openSource.icon }}</span>
              <span class="ui-ca__pv-meta">
                <span class="ui-ca__pv-domain" :title="openSource.url">{{ domainOf(openSource) }}</span>
                <span v-if="openSource.date" class="ui-ca__pv-date">
                  <span class="ui-ca__dot"> · </span>{{ openSource.date }}
                </span>
              </span>
              <span class="ui-ca__pv-num">{{ openSource.number }}</span>
              <button
                type="button"
                class="ui-ca__close"
                aria-label="Close source"
                @click="closePreview(true)"
              >
                <svg viewBox="0 0 16 16" class="ui-ca__icon" aria-hidden="true">
                  <path d="M4.75 4.75l6.5 6.5m0-6.5-6.5 6.5" />
                </svg>
              </button>
            </div>
            <div class="ui-ca__pv-title" :title="openSource.title">{{ openSource.title }}</div>
            <blockquote class="ui-ca__quote">
              <template v-for="(part, i) in quoteParts" :key="i">
                <mark v-if="part.mark">{{ part.text }}</mark>
                <template v-else>{{ part.text }}</template>
              </template>
            </blockquote>
            <div class="ui-ca__pv-actions">
              <a
                v-if="openSource.url"
                class="ui-ca__btn ui-ca__btn--main"
                :href="openSource.url"
                target="_blank"
                rel="noreferrer noopener"
                @click="openExternal"
              >
                <svg viewBox="0 0 16 16" class="ui-ca__icon" aria-hidden="true">
                  <path d="M6.5 4.5h5v5M11.25 4.75 4.5 11.5" />
                </svg>
                Open source
              </a>
              <button
                type="button"
                class="ui-ca__btn ui-ca__copy"
                :aria-label="copied ? 'Quote copied' : 'Copy quote'"
                @click="copyQuote"
              >
                <span class="ui-ca__btn-icon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" class="ui-ca__icon">
                    <path d="M6.75 5.5h5c.69 0 1.25.56 1.25 1.25v5c0 .69-.56 1.25-1.25 1.25h-5c-.69 0-1.25-.56-1.25-1.25v-5c0-.69.56-1.25 1.25-1.25ZM10.5 3.5A1.25 1.25 0 0 0 9.25 3h-5C3.56 3 3 3.56 3 4.25v5c0 .54.34 1 .82 1.17" />
                  </svg>
                </span>
                <span class="ui-ca__btn-text">{{ copied ? 'Copied' : 'Copy quote' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <footer class="ui-ca__foot">
      <span class="ui-ca__caption" aria-live="polite">
        <span :key="captionKey" class="ui-ca__swap">
          <b v-if="captionParts.strong">{{ captionParts.strong }}</b>
          <span v-if="captionParts.strong" class="ui-ca__dot"> · </span>
          <span>{{ captionParts.rest }}</span>
        </span>
      </span>
      <button
        v-if="resolvedAction?.label"
        type="button"
        class="ui-ca__action"
        :title="resolvedAction.label"
        @click="onAction"
      >
        <span class="ui-ca__action-label">{{ resolvedAction.label }}</span>
        <svg viewBox="0 0 16 16" class="ui-ca__icon" aria-hidden="true">
          <path d="M3.5 8h9M8.75 4.25 12.5 8l-3.75 3.75" />
        </svg>
      </button>
    </footer>

    <span :id="liveId" class="ui-ca__live" aria-live="polite">{{ liveAnnouncement }}</span>
  </article>
</template>
