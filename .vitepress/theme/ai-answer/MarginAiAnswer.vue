<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import defaultDefinition from './ai-answer.json'

const DEFAULT_REASONS = ['Not accurate', 'Wrong source', 'Too long', 'Out of date']

const props = defineProps({
  question: { type: String, default: undefined },
  sources: { type: Array, default: undefined },
  answer: { type: String, default: undefined },
  streaming: { type: Boolean, default: false },
  animate: { type: Boolean, default: true },
  speed: { type: Number, default: 38 },
  followUps: { type: Array, default: undefined },
  feedbackReasons: { type: Array, default: undefined },
  framed: { type: Boolean, default: false },
  initialExpandedSources: { type: Boolean, default: false },
  initialFeedbackOpen: { type: Boolean, default: false },
  className: { type: String, default: '' },
  definition: { type: Object, default: () => defaultDefinition },
})

const emit = defineEmits(['follow-up', 'regenerate', 'stop', 'feedback', 'copy'])

const uid = useId()
const popoverId = `aia-tip-${uid}`
const sourcesGridId = `aia-sources-${uid}`
const feedbackPanelId = `aia-feedback-${uid}`

const rootEl = ref(null)
const bodyEl = ref(null)

const isCompact = ref(false)
const sourcesExpanded = ref(props.initialExpandedSources)
const revealedTokens = ref(0)
const stopped = ref(false)
const copied = ref(false)
const feedbackValue = ref(null)
const feedbackOpen = ref(props.initialFeedbackOpen)
const selectedReason = ref('')
const feedbackNote = ref('')
const submittedReason = ref('')
const liveAnnouncement = ref('')

// Hover / focus / pinned states for citations & cross-highlighting
const hoveredCiteKey = ref(null)
const focusedCiteKey = ref(null)
const pinnedCiteKey = ref(null)
const hoveredSourceIdx = ref(null)
const hoveredOverflowTile = ref(false)
const activePopoverStyle = ref({ left: '0px', top: '0px' })
const activePopoverPlace = ref('below')

const reducedMotion = ref(false)
const manualStreaming = ref(false)
let streamTimer = null
let copyTimer = null
let resizeObs = null
let mediaQuery = null
let lastAnswerText = ''

const resolvedQuestion = computed(() =>
  props.question !== undefined ? props.question : (props.definition?.question ?? ''),
)
const resolvedSources = computed(() =>
  Array.isArray(props.sources) ? props.sources : (props.definition?.sources ?? []),
)
const resolvedAnswer = computed(() =>
  props.answer !== undefined ? props.answer : (props.definition?.answer ?? ''),
)
const resolvedFollowUps = computed(() =>
  Array.isArray(props.followUps) ? props.followUps : (props.definition?.followUps ?? []),
)
const resolvedReasons = computed(() =>
  Array.isArray(props.feedbackReasons) && props.feedbackReasons.length
    ? props.feedbackReasons
    : (props.definition?.feedbackReasons ?? DEFAULT_REASONS),
)

/**
 * Parse markdown-lite answer into structured paragraphs and bullet lists
 * supporting **bold** and 1-based citations like [1] or [1,3].
 * Each word or citation becomes an indexed token for deterministic streaming.
 */
const parsedBlocks = computed(() => {
  const raw = String(resolvedAnswer.value || '').trim()
  if (!raw) return { blocks: [], totalTokens: 0 }

  let tokenCursor = 0
  const tokenizeInline = (line, blockIdx, itemIdx = 0) => {
    const tokens = []
    // Match **bold**, [1] / [1,3] citations, or plain text segments
    const pattern = /(\*\*[^*]+\*\*|\[\s*\d+(?:\s*,\s*\d+)*\s*\])/g
    let lastIndex = 0
    let match

    const pushWords = (text, bold) => {
      const parts = text.split(/(\s+)/)
      for (const part of parts) {
        if (!part) continue
        if (/^\s+$/.test(part)) {
          tokens.push({ kind: 'space', text: part, index: tokenCursor - 1 })
        } else {
          tokens.push({ kind: 'word', text: part, bold, index: tokenCursor++ })
        }
      }
    }

    while ((match = pattern.exec(line)) !== null) {
      if (match.index > lastIndex) {
        pushWords(line.slice(lastIndex, match.index), false)
      }
      const segment = match[0]
      if (segment.startsWith('**') && segment.endsWith('**')) {
        pushWords(segment.slice(2, -2), true)
      } else {
        // Keep citation chips attached to the preceding word (avoid orphan wraps)
        if (tokens.length && tokens[tokens.length - 1].kind === 'space') {
          tokens[tokens.length - 1].text = '\u00A0'
        }
        const nums = segment
          .slice(1, -1)
          .split(',')
          .map((n) => Number.parseInt(n.trim(), 10))
          .filter((n) => Number.isFinite(n) && n >= 1)
        for (const num of nums) {
          const idx = tokenCursor++
          tokens.push({
            kind: 'cite',
            num,
            sourceIndex: num - 1,
            key: `b${blockIdx}-i${itemIdx}-t${idx}-s${num}`,
            index: idx,
          })
        }
      }
      lastIndex = match.index + segment.length
    }

    if (lastIndex < line.length) {
      pushWords(line.slice(lastIndex), false)
    }

    return tokens
  }

  const chunks = raw.split(/\n\s*\n/)
  const blocks = []

  chunks.forEach((chunk, blockIdx) => {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean)
    if (!lines.length) return

    const isList = lines.every((l) => l.startsWith('- '))
    if (isList) {
      const items = lines.map((line, itemIdx) => {
        const startToken = tokenCursor
        const tokens = tokenizeInline(line.slice(2).trim(), blockIdx, itemIdx)
        return { id: `li-${blockIdx}-${itemIdx}`, startToken, tokens }
      })
      blocks.push({ kind: 'list', id: `blk-${blockIdx}`, startToken: items[0].startToken, items })
    } else {
      const startToken = tokenCursor
      const tokens = tokenizeInline(lines.join(' '), blockIdx, 0)
      blocks.push({ kind: 'paragraph', id: `blk-${blockIdx}`, startToken, tokens })
    }
  })

  return { blocks, totalTokens: tokenCursor }
})

const totalTokens = computed(() => parsedBlocks.value.totalTokens)

const isCaughtUp = computed(() => revealedTokens.value >= totalTokens.value)

const isStreaming = computed(() => {
  if (stopped.value) return false
  if (props.streaming) return true
  if (reducedMotion.value) return false
  if (!props.animate && !manualStreaming.value) return false
  return !isCaughtUp.value
})

const showFooterActions = computed(() => !isStreaming.value || stopped.value)

const visibleSourceCap = computed(() => (isCompact.value ? 2 : 3))

const overflowCount = computed(() =>
  Math.max(0, resolvedSources.value.length - visibleSourceCap.value),
)

const visibleSources = computed(() => {
  const list = resolvedSources.value
  if (sourcesExpanded.value || overflowCount.value <= 0) {
    return list.map((src, idx) => ({ ...src, _index: idx }))
  }
  return list.slice(0, visibleSourceCap.value).map((src, idx) => ({ ...src, _index: idx }))
})

const statusText = computed(() => {
  const n = resolvedSources.value.length
  const unit = n === 1 ? 'source' : 'sources'
  if (isStreaming.value) return `Reading ${n} ${unit}`
  if (stopped.value) return `Stopped · ${n} ${unit}`
  return `${n} ${unit}`
})

// Find active citation token metadata across all blocks
const allCiteTokens = computed(() => {
  const map = new Map()
  for (const block of parsedBlocks.value.blocks) {
    const tokenLists = block.kind === 'list' ? block.items.map((it) => it.tokens) : [block.tokens]
    for (const tokens of tokenLists) {
      for (const tok of tokens) {
        if (tok.kind === 'cite') map.set(tok.key, tok)
      }
    }
  }
  return map
})

const activeCiteKey = computed(() =>
  pinnedCiteKey.value || focusedCiteKey.value || hoveredCiteKey.value || null,
)

const activeCiteToken = computed(() =>
  activeCiteKey.value ? allCiteTokens.value.get(activeCiteKey.value) || null : null,
)

const activeCiteSource = computed(() => {
  const tok = activeCiteToken.value
  if (!tok) return null
  return resolvedSources.value[tok.sourceIndex] || null
})

// Cross-highlighting: hovering/focusing a chip lights up its source card or the +N tile
const highlightedSourceIndex = computed(() => {
  if (activeCiteToken.value) return activeCiteToken.value.sourceIndex
  return hoveredSourceIdx.value
})

const isOverflowTileHighlighted = computed(() => {
  if (sourcesExpanded.value || overflowCount.value <= 0) return false
  if (hoveredOverflowTile.value) return true
  const idx = activeCiteToken.value?.sourceIndex
  return typeof idx === 'number' && idx >= visibleSourceCap.value
})

function isCiteHighlighted(tok) {
  if (activeCiteKey.value === tok.key) return true
  if (hoveredSourceIdx.value !== null && tok.sourceIndex === hoveredSourceIdx.value) return true
  if (
    hoveredOverflowTile.value &&
    !sourcesExpanded.value &&
    tok.sourceIndex >= visibleSourceCap.value
  ) {
    return true
  }
  return false
}

// Which block/item receives the inline streaming cursor dot
const lastVisibleBlockId = computed(() => {
  if (!isStreaming.value) return null
  const blocks = parsedBlocks.value.blocks
  let last = null
  for (const block of blocks) {
    if (block.startToken < revealedTokens.value) last = block.id
  }
  return last
})

const lastVisibleListItemId = computed(() => {
  if (!isStreaming.value) return null
  let last = null
  for (const block of parsedBlocks.value.blocks) {
    if (block.kind === 'list') {
      for (const item of block.items) {
        if (item.startToken < revealedTokens.value) last = item.id
      }
    }
  }
  return last
})

function announce(msg) {
  liveAnnouncement.value = ''
  void nextTick(() => {
    liveAnnouncement.value = msg
  })
}

function stopStreamTimer() {
  if (streamTimer) {
    clearInterval(streamTimer)
    streamTimer = null
  }
}

function startStreaming(fromZero = true, forceAnimate = false) {
  stopStreamTimer()
  stopped.value = false
  manualStreaming.value = forceAnimate

  if (fromZero) {
    revealedTokens.value = 0
  }

  if ((!props.animate && !forceAnimate) || reducedMotion.value) {
    manualStreaming.value = false
    revealedTokens.value = totalTokens.value
    return
  }

  const wps = Math.max(8, Number(props.speed) || 38)
  const intervalMs = Math.max(16, Math.round(1000 / wps))

  if (revealedTokens.value >= totalTokens.value) {
    manualStreaming.value = false
    return
  }

  streamTimer = setInterval(() => {
    if (revealedTokens.value < totalTokens.value) {
      revealedTokens.value += 1
    }
    if (revealedTokens.value >= totalTokens.value) {
      stopStreamTimer()
      manualStreaming.value = false
      if (!props.streaming) {
        announce(`Answer complete. ${resolvedSources.value.length} sources cited.`)
      }
    }
  }, intervalMs)
}

function handleStop() {
  stopStreamTimer()
  stopped.value = true
  emit('stop')
  announce('Generation stopped.')
}

function handleRegenerate() {
  closePopover()
  feedbackValue.value = null
  feedbackOpen.value = false
  selectedReason.value = ''
  feedbackNote.value = ''
  submittedReason.value = ''
  copied.value = false
  emit('regenerate')
  if (reducedMotion.value) {
    stopped.value = false
    revealedTokens.value = totalTokens.value
    announce('Answer regenerated.')
  } else {
    announce(`Reading ${resolvedSources.value.length} sources.`)
    startStreaming(true, true)
  }
}

function buildCopyText() {
  const plain = String(resolvedAnswer.value || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s*\[\s*\d+(?:\s*,\s*\d+)*\s*\]/g, '')
    .trim()
  const sourceLines = resolvedSources.value.map((src, idx) => {
    const label = src.title || src.name || `Source ${idx + 1}`
    return src.href ? `${idx + 1}. ${label} — ${src.href}` : `${idx + 1}. ${label}`
  })
  return sourceLines.length ? `${plain}\n\nSources:\n${sourceLines.join('\n')}` : plain
}

async function handleCopy() {
  const text = buildCopyText()
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    }
  } catch {
    // Fallback gracefully in restricted environments
  }
  copied.value = true
  emit('copy', text)
  announce('Answer and sources copied to clipboard.')
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copied.value = false
  }, 2000)
}

function handleThumbsUp() {
  if (feedbackValue.value === 'up') {
    feedbackValue.value = null
    announce('Feedback cleared.')
    return
  }
  feedbackValue.value = 'up'
  feedbackOpen.value = false
  submittedReason.value = ''
  emit('feedback', 'up')
  announce('Marked answer as helpful.')
}

function handleThumbsDown() {
  if (feedbackOpen.value) {
    feedbackOpen.value = false
    if (!submittedReason.value) feedbackValue.value = null
    return
  }
  feedbackValue.value = 'down'
  feedbackOpen.value = true
  announce('Select a reason for negative feedback.')
}

function submitNegativeFeedback() {
  const reason = selectedReason.value || (feedbackNote.value.trim() ? 'Other' : '')
  if (!reason) return
  feedbackValue.value = 'down'
  submittedReason.value = reason
  feedbackOpen.value = false
  emit('feedback', 'down', reason)
  announce(`Negative feedback submitted: ${reason}.`)
}

function cancelNegativeFeedback() {
  feedbackOpen.value = false
  if (!submittedReason.value) {
    feedbackValue.value = null
    selectedReason.value = ''
    feedbackNote.value = ''
  }
  announce('Feedback canceled.')
}

function toggleSourcesExpanded() {
  sourcesExpanded.value = !sourcesExpanded.value
  announce(
    sourcesExpanded.value
      ? `Showing all ${resolvedSources.value.length} sources.`
      : `Showing ${visibleSourceCap.value} of ${resolvedSources.value.length} sources.`,
  )
}

function handleFollowUp(question) {
  closePopover()
  emit('follow-up', question)
}

function positionPopover(triggerEl) {
  if (!triggerEl || !rootEl.value) return
  const rootRect = rootEl.value.getBoundingClientRect()
  const btnRect = triggerEl.getBoundingClientRect()
  const popWidth = Math.min(280, Math.max(210, rootRect.width - 24))
  const relLeft = btnRect.left - rootRect.left + btnRect.width / 2 - popWidth / 2
  const clampedLeft = Math.max(12, Math.min(rootRect.width - popWidth - 12, relLeft))
  const spaceBelow = rootRect.bottom - btnRect.bottom
  const placeAbove = spaceBelow < 110 && btnRect.top - rootRect.top > 110
  const topPx = placeAbove
    ? Math.max(8, btnRect.top - rootRect.top - 96)
    : btnRect.bottom - rootRect.top + 8

  activePopoverPlace.value = placeAbove ? 'above' : 'below'
  activePopoverStyle.value = {
    left: `${Math.round(clampedLeft)}px`,
    top: `${Math.round(topPx)}px`,
    width: `${Math.round(popWidth)}px`,
  }
}

function onCiteEnter(tok, event) {
  hoveredCiteKey.value = tok.key
  positionPopover(event?.currentTarget)
}

function onCiteLeave(tok) {
  if (hoveredCiteKey.value === tok.key) hoveredCiteKey.value = null
}

function onCiteFocus(tok, event) {
  focusedCiteKey.value = tok.key
  positionPopover(event?.currentTarget)
}

function onCiteBlur(tok) {
  if (focusedCiteKey.value === tok.key) focusedCiteKey.value = null
}

function onCiteClick(tok, event) {
  if (pinnedCiteKey.value === tok.key) {
    pinnedCiteKey.value = null
    hoveredCiteKey.value = null
    focusedCiteKey.value = null
  } else {
    pinnedCiteKey.value = tok.key
    positionPopover(event?.currentTarget)
  }
}

function onCiteKeydown(event) {
  if (event.key === 'Escape') {
    event.stopPropagation()
    closePopover()
  }
}

function closePopover() {
  pinnedCiteKey.value = null
  hoveredCiteKey.value = null
  focusedCiteKey.value = null
}

function handleDocumentPointerDown(event) {
  if (!activeCiteKey.value) return
  const target = event.target
  if (
    target instanceof Element &&
    (target.closest('.ui-aia__cite') || target.closest('.ui-aia__popover'))
  ) {
    return
  }
  closePopover()
}

function handleDocumentKeydown(event) {
  if (event.key === 'Escape' && activeCiteKey.value) {
    closePopover()
  }
}

function syncCompact() {
  if (typeof window === 'undefined') return
  const rootWidth = rootEl.value?.getBoundingClientRect?.().width || 0
  const refWidth = rootWidth > 0 ? Math.min(rootWidth, window.innerWidth) : window.innerWidth
  isCompact.value = refWidth < 480
}

function syncReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reducedMotion.value && !stopped.value) {
    stopStreamTimer()
    revealedTokens.value = totalTokens.value
  }
}

// Watch answer changes: grow smoothly if prefix matches, restart if replaced
watch(
  resolvedAnswer,
  (nextVal) => {
    const nextStr = String(nextVal || '')
    const isGrowth = lastAnswerText && nextStr.startsWith(lastAnswerText)
    lastAnswerText = nextStr
    if (isGrowth) {
      if (!stopped.value) {
        if (!props.animate || reducedMotion.value) {
          revealedTokens.value = totalTokens.value
        } else if (!streamTimer) {
          startStreaming(false)
        }
      }
    } else {
      closePopover()
      feedbackValue.value = null
      feedbackOpen.value = props.initialFeedbackOpen
      selectedReason.value = ''
      feedbackNote.value = ''
      submittedReason.value = ''
      copied.value = false
      startStreaming(true)
    }
  },
  { immediate: false },
)

watch(
  () => props.animate,
  (val) => {
    if (!val || reducedMotion.value) {
      stopStreamTimer()
      revealedTokens.value = totalTokens.value
    } else if (revealedTokens.value < totalTokens.value && !stopped.value) {
      startStreaming(false)
    }
  },
)

watch(
  () => props.streaming,
  (val) => {
    if (val) {
      stopped.value = false
      if (props.animate && !reducedMotion.value && revealedTokens.value < totalTokens.value) {
        startStreaming(false)
      }
    }
  },
)

watch(
  () => props.initialExpandedSources,
  (val) => {
    sourcesExpanded.value = val
  },
)

watch(
  () => props.initialFeedbackOpen,
  (val) => {
    feedbackOpen.value = val
    if (val) feedbackValue.value = 'down'
  },
)

// Initialize for SSR / immediate unit test rendering
lastAnswerText = String(resolvedAnswer.value || '')
if (!props.animate) {
  revealedTokens.value = totalTokens.value
}

onMounted(() => {
  syncReducedMotion()
  syncCompact()

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    mediaQuery.addEventListener?.('change', syncReducedMotion)
  }

  if (typeof ResizeObserver === 'function' && rootEl.value) {
    resizeObs = new ResizeObserver(() => syncCompact())
    resizeObs.observe(rootEl.value)
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', syncCompact)
    document.addEventListener('pointerdown', handleDocumentPointerDown)
    document.addEventListener('keydown', handleDocumentKeydown)
  }

  if (!props.animate || reducedMotion.value) {
    revealedTokens.value = totalTokens.value
  } else {
    startStreaming(true)
  }
})

onUnmounted(() => {
  stopStreamTimer()
  if (copyTimer) clearTimeout(copyTimer)
  resizeObs?.disconnect()
  mediaQuery?.removeEventListener?.('change', syncReducedMotion)
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', syncCompact)
    document.removeEventListener('pointerdown', handleDocumentPointerDown)
    document.removeEventListener('keydown', handleDocumentKeydown)
  }
})
</script>

<template>
  <article
    ref="rootEl"
    class="mg-aia ui-aia"
    :class="[className, { 'ui-aia--framed': framed, 'ui-aia--compact': isCompact }]"
    :aria-label="resolvedQuestion || 'AI answer'"
  >
    <header class="ui-aia__head">
      <h3 v-if="resolvedQuestion" class="ui-aia__question">
        {{ resolvedQuestion }}
      </h3>
      <p class="ui-aia__status" :data-streaming="isStreaming ? 'true' : undefined">
        <span v-if="isStreaming" class="ui-aia__status-dot" aria-hidden="true"></span>
        <span>{{ statusText }}</span>
      </p>
    </header>

    <section
      v-if="resolvedSources.length"
      class="ui-aia__sources-wrap"
      aria-label="Sources"
    >
      <div
        :id="sourcesGridId"
        class="ui-aia__sources"
        :class="{
          'ui-aia__sources--expanded': sourcesExpanded,
          'ui-aia__sources--has-more': !sourcesExpanded && overflowCount > 0,
        }"
      >
        <component
          :is="src.href ? 'a' : 'div'"
          v-for="(src, idx) in visibleSources"
          :key="src.id || `${src.name}-${src._index}`"
          :href="src.href || undefined"
          :target="src.href ? '_blank' : undefined"
          :rel="src.href ? 'noopener noreferrer' : undefined"
          class="ui-aia__source-card"
          :class="{ 'is-highlighted': highlightedSourceIndex === src._index }"
          :style="{ '--aia-stagger': `${idx * 65}ms` }"
          @mouseenter="hoveredSourceIdx = src._index"
          @mouseleave="hoveredSourceIdx = null"
          @focus="hoveredSourceIdx = src._index"
          @blur="hoveredSourceIdx = null"
        >
          <span class="ui-aia__source-head">
            <span class="ui-aia__source-icon" aria-hidden="true">
              {{ src.icon || (src.title || src.name || 'S').slice(0, 1).toUpperCase() }}
            </span>
            <span class="ui-aia__source-title">{{ src.title || src.name }}</span>
          </span>
          <span v-if="src.subtitle || src.snippet" class="ui-aia__source-desc">
            {{ src.subtitle || src.snippet }}
          </span>
        </component>

        <button
          v-if="!sourcesExpanded && overflowCount > 0"
          type="button"
          class="ui-aia__more-tile"
          :class="{ 'is-highlighted': isOverflowTileHighlighted }"
          :aria-expanded="false"
          :aria-controls="sourcesGridId"
          :aria-label="`Show ${overflowCount} more sources`"
          :style="{ '--aia-stagger': `${visibleSources.length * 65}ms` }"
          @click="toggleSourcesExpanded"
          @mouseenter="hoveredOverflowTile = true"
          @mouseleave="hoveredOverflowTile = false"
          @focus="hoveredOverflowTile = true"
          @blur="hoveredOverflowTile = false"
        >
          +{{ overflowCount }}
        </button>
      </div>

      <button
        v-if="sourcesExpanded && overflowCount > 0"
        type="button"
        class="ui-aia__collapse-sources"
        :aria-expanded="true"
        :aria-controls="sourcesGridId"
        @click="toggleSourcesExpanded"
      >
        Show fewer sources
      </button>
    </section>

    <div
      ref="bodyEl"
      class="ui-aia__body"
      :aria-busy="isStreaming ? 'true' : 'false'"
    >
      <template v-for="block in parsedBlocks.blocks" :key="block.id">
        <p
          v-if="block.kind === 'paragraph' && block.startToken < revealedTokens"
          class="ui-aia__p"
        >
          <template v-for="(tok, tIdx) in block.tokens" :key="`${block.id}-${tIdx}`">
            <template v-if="tok.index < revealedTokens">
              <span v-if="tok.kind === 'space'">{{ tok.text }}</span>
              <strong v-else-if="tok.kind === 'word' && tok.bold" class="ui-aia__word">{{ tok.text }}</strong>
              <span v-else-if="tok.kind === 'word'" class="ui-aia__word">{{ tok.text }}</span>
              <button
                v-else-if="tok.kind === 'cite'"
                type="button"
                class="ui-aia__cite"
                :class="{ 'is-active': activeCiteKey === tok.key, 'is-highlighted': isCiteHighlighted(tok) }"
                :aria-label="`Source ${tok.num}: ${resolvedSources[tok.sourceIndex]?.title || resolvedSources[tok.sourceIndex]?.name || 'Reference'}`"
                :aria-expanded="String(activeCiteKey === tok.key)"
                :aria-describedby="activeCiteKey === tok.key ? popoverId : undefined"
                @mouseenter="onCiteEnter(tok, $event)"
                @mouseleave="onCiteLeave(tok)"
                @focus="onCiteFocus(tok, $event)"
                @blur="onCiteBlur(tok)"
                @click="onCiteClick(tok, $event)"
                @keydown="onCiteKeydown($event)"
              >
                {{ tok.num }}
              </button>
            </template>
          </template>
          <span
            v-if="isStreaming && lastVisibleBlockId === block.id"
            class="ui-aia__cursor"
            aria-hidden="true"
          ></span>
        </p>

        <ul
          v-else-if="block.kind === 'list' && block.startToken < revealedTokens"
          class="ui-aia__list"
        >
          <template v-for="item in block.items" :key="item.id">
            <li v-if="item.startToken < revealedTokens" class="ui-aia__li">
              <template v-for="(tok, tIdx) in item.tokens" :key="`${item.id}-${tIdx}`">
                <template v-if="tok.index < revealedTokens">
                  <span v-if="tok.kind === 'space'">{{ tok.text }}</span>
                  <strong v-else-if="tok.kind === 'word' && tok.bold" class="ui-aia__word">{{ tok.text }}</strong>
                  <span v-else-if="tok.kind === 'word'" class="ui-aia__word">{{ tok.text }}</span>
                  <button
                    v-else-if="tok.kind === 'cite'"
                    type="button"
                    class="ui-aia__cite"
                    :class="{ 'is-active': activeCiteKey === tok.key, 'is-highlighted': isCiteHighlighted(tok) }"
                    :aria-label="`Source ${tok.num}: ${resolvedSources[tok.sourceIndex]?.title || resolvedSources[tok.sourceIndex]?.name || 'Reference'}`"
                    :aria-expanded="String(activeCiteKey === tok.key)"
                    :aria-describedby="activeCiteKey === tok.key ? popoverId : undefined"
                    @mouseenter="onCiteEnter(tok, $event)"
                    @mouseleave="onCiteLeave(tok)"
                    @focus="onCiteFocus(tok, $event)"
                    @blur="onCiteBlur(tok)"
                    @click="onCiteClick(tok, $event)"
                    @keydown="onCiteKeydown($event)"
                  >
                    {{ tok.num }}
                  </button>
                </template>
              </template>
              <span
                v-if="isStreaming && lastVisibleListItemId === item.id"
                class="ui-aia__cursor"
                aria-hidden="true"
              ></span>
            </li>
          </template>
        </ul>
      </template>

      <span
        v-if="isStreaming && revealedTokens === 0"
        class="ui-aia__cursor"
        aria-hidden="true"
      ></span>
    </div>

    <!-- Citation preview tooltip / popover -->
    <div
      v-if="activeCiteToken && activeCiteSource"
      :id="popoverId"
      role="tooltip"
      class="ui-aia__popover"
      :data-place="activePopoverPlace"
      :style="activePopoverStyle"
    >
      <div class="ui-aia__popover-head">
        <span class="ui-aia__source-icon ui-aia__source-icon--sm" aria-hidden="true">
          {{ activeCiteSource.icon || (activeCiteSource.title || activeCiteSource.name || 'S').slice(0, 1).toUpperCase() }}
        </span>
        <strong class="ui-aia__popover-title">{{ activeCiteSource.title || activeCiteSource.name }}</strong>
        <span class="ui-aia__popover-num">{{ activeCiteToken.num }}</span>
      </div>
      <p class="ui-aia__popover-snippet">
        {{ activeCiteSource.snippet || activeCiteSource.subtitle }}
      </p>
    </div>

    <!-- Action bar & streaming Stop control -->
    <footer class="ui-aia__bar">
      <div v-if="showFooterActions" class="ui-aia__actions" role="group" aria-label="Answer actions">
        <button
          type="button"
          class="ui-aia__icon-btn"
          :class="{ 'is-success': copied }"
          :aria-label="copied ? 'Copied answer' : 'Copy answer'"
          :title="copied ? 'Copied' : 'Copy'"
          @click="handleCopy"
        >
          <svg v-if="!copied" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span v-if="copied" class="ui-aia__btn-label">Copied</span>
        </button>

        <button
          type="button"
          class="ui-aia__icon-btn"
          aria-label="Regenerate answer"
          title="Regenerate"
          @click="handleRegenerate"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
        </button>

        <button
          type="button"
          class="ui-aia__icon-btn"
          :class="{ 'is-positive': feedbackValue === 'up' }"
          aria-label="Helpful"
          title="Helpful"
          :aria-pressed="String(feedbackValue === 'up')"
          @click="handleThumbsUp"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
            <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
          </svg>
        </button>

        <button
          type="button"
          class="ui-aia__icon-btn"
          :class="{ 'is-negative': feedbackValue === 'down' }"
          aria-label="Not helpful"
          title="Not helpful"
          :aria-pressed="String(feedbackValue === 'down')"
          :aria-expanded="String(feedbackOpen)"
          :aria-controls="feedbackPanelId"
          @click="handleThumbsDown"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" />
            <path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
          </svg>
        </button>
      </div>

      <div v-if="isStreaming" class="ui-aia__stop-wrap">
        <span class="ui-aia__live-dot" aria-hidden="true"></span>
        <button
          type="button"
          class="ui-aia__stop-btn"
          @click="handleStop"
        >
          Stop
        </button>
      </div>
    </footer>

    <!-- Negative feedback reason panel -->
    <form
      v-if="feedbackOpen"
      :id="feedbackPanelId"
      class="ui-aia__feedback-panel"
      aria-label="Feedback reason"
      @submit.prevent="submitNegativeFeedback"
    >
      <p class="ui-aia__feedback-title">What went wrong with this answer?</p>
      <div class="ui-aia__reason-list" role="group" aria-label="Feedback reasons">
        <button
          v-for="reason in resolvedReasons"
          :key="reason"
          type="button"
          class="ui-aia__reason-chip"
          :class="{ 'is-selected': selectedReason === reason }"
          :aria-pressed="String(selectedReason === reason)"
          @click="selectedReason = selectedReason === reason ? '' : reason"
        >
          {{ reason }}
        </button>
      </div>
      <input
        v-model="feedbackNote"
        type="text"
        class="ui-aia__feedback-input"
        aria-label="Additional details (optional)"
        placeholder="Add an optional note…"
      />
      <div class="ui-aia__feedback-actions">
        <button
          type="submit"
          class="ui-aia__feedback-submit"
          :disabled="!selectedReason && !feedbackNote.trim()"
        >
          Submit feedback
        </button>
        <button
          type="button"
          class="ui-aia__feedback-cancel"
          @click="cancelNegativeFeedback"
        >
          Cancel
        </button>
      </div>
    </form>

    <p v-else-if="submittedReason" class="ui-aia__feedback-confirm">
      Thanks for the feedback — noted as “{{ submittedReason }}”.
    </p>

    <!-- Follow-up questions -->
    <div
      v-if="showFooterActions && resolvedFollowUps.length"
      class="ui-aia__followups"
      role="group"
      aria-label="Follow-up questions"
    >
      <button
        v-for="(q, idx) in resolvedFollowUps"
        :key="q"
        type="button"
        class="ui-aia__followup"
        :class="{ 'ui-aia__followup--primary': idx === 0 }"
        @click="handleFollowUp(q)"
      >
        {{ q }}
      </button>
    </div>

    <!-- Polite live region for screen reader announcements -->
    <div class="ui-aia__sr-only" role="status" aria-live="polite" aria-atomic="true">
      {{ liveAnnouncement }}
    </div>
  </article>
</template>
