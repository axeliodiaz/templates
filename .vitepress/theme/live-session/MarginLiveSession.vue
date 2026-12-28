<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue'
import {
  agentName,
  formatClock,
  formatDuration,
  messageLabel,
  totalContextTokens,
} from './live-session-format.mjs'
import defaultDefinition from './live-session.json'

const props = defineProps({
  agents: { type: Array, default: () => defaultDefinition.agents },
  messages: { type: Array, default: () => defaultDefinition.messages },
  task: { type: String, default: defaultDefinition.task },
  steps: { type: Array, default: () => defaultDefinition.steps },
  status: { type: String, default: 'running' },
  startedAt: { type: [Number, Date], default: () => defaultDefinition.startedAt },
  context: { type: Object, default: () => defaultDefinition.context },
  live: { type: Boolean, default: false },
  focusAgent: { type: String, default: null },
  typing: { type: Object, default: null },
  maxHeight: { type: Number, default: 560 },
  theme: { type: String, default: 'margin' },
  className: { type: String, default: '' },
})

const emit = defineEmits([
  'send',
  'pause',
  'resume',
  'focusAgentChange',
  'update:focusAgent',
])

const root = ref(null)
useMarginExampleMotion(root)

const reducedMotion = ref(false)
const composer = ref('')
const mentionOpen = ref(false)
const mentionIndex = ref(0)
const expandedMessageId = ref(null)
const internalFocus = ref(null)
const streamEl = ref(null)
const followLive = ref(true)
const tick = ref(0)
const hydrated = ref(false)
const messageRefs = ref({})
let tickTimer
let reducedMq
let onReducedChange

const resolvedFocus = computed({
  get() {
    return props.focusAgent ?? internalFocus.value
  },
  set(id) {
    internalFocus.value = id
    emit('focusAgentChange', id)
    emit('update:focusAgent', id)
  },
})

const tabAgents = computed(() =>
  props.agents.filter((a) => a.id !== 'you'),
)

const mentionableAgents = computed(() =>
  props.agents.filter((a) => a.id !== 'you'),
)

const statusLabel = computed(() => {
  if (props.status === 'paused') return 'Paused'
  if (props.status === 'done') return 'Done'
  return 'Running'
})

const activeStep = computed(() => props.steps.find((s) => s.status === 'active'))

const activeElapsed = computed(() => {
  if (!hydrated.value) return 0
  const step = activeStep.value
  if (!step?.startedAt) return 0
  const start = typeof step.startedAt === 'number' ? step.startedAt : new Date(step.startedAt).getTime()
  return Math.max(0, tick.value - start)
})

const activeElapsedLabel = computed(() => formatDuration(activeElapsed.value))

const contextTotal = computed(() => totalContextTokens(props.context?.parts))
const contextLimit = computed(() => props.context?.limit ?? 1)

const contextSegments = computed(() => {
  const parts = props.context?.parts ?? []
  const total = contextTotal.value || 1
  return parts.map((p) => ({
    ...p,
    pct: Math.min(100, (p.tokens / props.context.limit) * 100),
    share: (p.tokens / total) * 100,
  }))
})

function isDimmed(msg) {
  const focus = resolvedFocus.value
  if (!focus) return false
  return msg.from !== focus && msg.to !== focus && msg.to !== 'all'
}

function stepHighlighted(step) {
  const focus = resolvedFocus.value
  if (!focus) return true
  return step.agent === focus || step.agent === 'you'
}

function setMessageRef(id, el) {
  if (el) messageRefs.value[id] = el
  else delete messageRefs.value[id]
}

function scrollStreamToEnd() {
  if (!followLive.value || !streamEl.value) return
  nextTick(() => {
    const el = streamEl.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

watch(
  () => props.messages.length,
  () => {
    if (props.live) scrollStreamToEnd()
  },
)

watch(
  () => props.typing,
  () => {
    if (props.live && props.typing) scrollStreamToEnd()
  },
)

function selectAgentTab(id) {
  const next = id ?? null
  if (resolvedFocus.value === next) resolvedFocus.value = null
  else resolvedFocus.value = next
}

function onTabsKeydown(event) {
  const ids = [null, ...tabAgents.value.map((a) => a.id)]
  const idx = ids.indexOf(resolvedFocus.value)
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    const dir = event.key === 'ArrowRight' ? 1 : -1
    const next = (idx + dir + ids.length) % ids.length
    resolvedFocus.value = ids[next]
  } else if (event.key === 'Home') {
    event.preventDefault()
    resolvedFocus.value = null
  } else if (event.key === 'End') {
    event.preventDefault()
    resolvedFocus.value = tabAgents.value[tabAgents.value.length - 1]?.id ?? null
  }
}

function onMessageKeydown(event, msg, index) {
  const ids = props.messages.map((m) => m.id)
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    const next = messageRefs.value[ids[Math.min(ids.length - 1, index + 1)]]
    next?.focus()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    const prev = messageRefs.value[ids[Math.max(0, index - 1)]]
    prev?.focus()
  } else if (event.key === 'Enter') {
    event.preventDefault()
    expandedMessageId.value = expandedMessageId.value === msg.id ? null : msg.id
  } else if (event.key === 'Escape') {
    event.preventDefault()
    expandedMessageId.value = null
    if (resolvedFocus.value) resolvedFocus.value = null
  }
}

function insertMention(agent) {
  const token = `@${agent.name} `
  composer.value = composer.value.replace(/@[\w\s]*$/, token)
  mentionOpen.value = false
  nextTick(() => root.value?.querySelector('.ui-lss__composer-input')?.focus())
}

function onComposerInput(event) {
  const val = event.target.value
  const at = val.lastIndexOf('@')
  if (at === -1 || (at > 0 && !/\s/.test(val[at - 1]))) {
    mentionOpen.value = false
    return
  }
  const fragment = val.slice(at + 1)
  if (fragment.includes(' ') || fragment.includes('\n')) {
    mentionOpen.value = false
    return
  }
  mentionOpen.value = true
  mentionIndex.value = 0
}

function onComposerKeydown(event) {
  if (mentionOpen.value) {
    const list = mentionableAgents.value
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      mentionIndex.value = (mentionIndex.value + 1) % list.length
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      mentionIndex.value = (mentionIndex.value - 1 + list.length) % list.length
      return
    }
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      insertMention(list[mentionIndex.value])
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      mentionOpen.value = false
      return
    }
  }
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
}

function parseMentionTargets(text) {
  const names = [...text.matchAll(/@([\w]+)/g)].map((m) => m[1].toLowerCase())
  const ids = props.agents
    .filter((a) => names.includes(a.name.toLowerCase().replace(/\s/g, '')) || names.some((n) => a.name.toLowerCase().startsWith(n)))
    .map((a) => a.id)
  return ids.length ? ids : ['all']
}

function sendMessage() {
  const text = composer.value.trim()
  if (!text) return
  const to = parseMentionTargets(text)[0] === 'all' ? 'all' : parseMentionTargets(text).join(',')
  emit('send', { text, to, replyTo: null })
  composer.value = ''
  mentionOpen.value = false
}

function togglePausePlan() {
  if (props.status === 'running') emit('pause')
  else if (props.status === 'paused') emit('resume')
}

onMounted(() => {
  hydrated.value = true
  tick.value = Date.now()
  reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)')
  onReducedChange = () => {
    reducedMotion.value = reducedMq.matches
  }
  onReducedChange()
  reducedMq.addEventListener('change', onReducedChange)
  tickTimer = window.setInterval(() => {
    if (activeStep.value && props.status === 'running' && !reducedMotion.value) {
      tick.value = Date.now()
    }
  }, 1000)
  if (props.live) scrollStreamToEnd()
})

onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
  if (reducedMq && onReducedChange) reducedMq.removeEventListener('change', onReducedChange)
})
</script>

<template>
  <section
    ref="root"
    class="ui-lss mg-lss"
    :class="[className, { 'ui-lss--live': live, 'ui-lss--reduced': reducedMotion }]"
    :data-theme="theme"
    :aria-label="task"
    :style="{ '--ui-lss-max-height': `${maxHeight}px` }"
  >
    <header class="ui-lss__head">
      <div class="ui-lss__head-copy">
        <p class="ui-lss__eyebrow">Relay · Agents / Live session</p>
        <h3 class="ui-lss__title">{{ task }}</h3>
      </div>
      <p v-if="live" class="ui-lss__live-badge" role="status">
        <span class="ui-lss__live-dot" aria-hidden="true" />
        Live — following new messages
      </p>
    </header>

    <div
      class="ui-lss__tabs"
      role="tablist"
      aria-label="Session agents"
      @keydown="onTabsKeydown"
    >
      <button
        type="button"
        role="tab"
        class="ui-lss__tab"
        :class="{ 'is-active': !resolvedFocus }"
        :aria-selected="!resolvedFocus ? 'true' : 'false'"
        :tabindex="!resolvedFocus ? 0 : -1"
        @click="selectAgentTab(null)"
      >
        All agents
      </button>
      <button
        v-for="agent in tabAgents"
        :key="agent.id"
        type="button"
        role="tab"
        class="ui-lss__tab"
        :class="{ 'is-active': resolvedFocus === agent.id }"
        :aria-selected="resolvedFocus === agent.id ? 'true' : 'false'"
        :tabindex="resolvedFocus === agent.id ? 0 : -1"
        @click="selectAgentTab(agent.id)"
      >
        {{ agent.name }}
        <span v-if="agent.model" class="ui-lss__tab-model">{{ agent.model }}</span>
      </button>
    </div>

    <div class="ui-lss__layout">
      <div class="ui-lss__stream-col">
        <div
          ref="streamEl"
          class="ui-lss__stream"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          <article
            v-for="(msg, index) in messages"
            :key="msg.id"
            :ref="(el) => setMessageRef(msg.id, el)"
            class="ui-lss__message"
            :class="{
              'is-dimmed': isDimmed(msg),
              'is-expanded': expandedMessageId === msg.id,
              [`ui-lss__message--${msg.kind}`]: true,
            }"
            tabindex="0"
            :aria-label="messageLabel(msg, agents)"
            @keydown="onMessageKeydown($event, msg, index)"
          >
            <header class="ui-lss__message-head">
              <span class="ui-lss__message-from">{{ agentName(agents, msg.from) }}</span>
              <span class="ui-lss__message-arrow" aria-hidden="true">→</span>
              <span class="ui-lss__message-to">{{
                !msg.to || msg.to === 'all' ? 'everyone' : agentName(agents, msg.to)
              }}</span>
              <time class="ui-lss__message-time" :datetime="String(msg.at)">{{ formatClock(msg.at) }}</time>
              <span
                v-if="msg.kind !== 'message'"
                class="ui-lss__tag"
                :data-kind="msg.kind"
              >
                {{ msg.kind === 'handoff' ? 'Handoff' : msg.kind === 'question' ? 'Needs you' : msg.kind }}
              </span>
            </header>
            <p class="ui-lss__message-text">{{ msg.text }}</p>
            <ul v-if="msg.attachments?.length" class="ui-lss__files" aria-label="Attachments">
              <li v-for="file in msg.attachments" :key="file.id">
                <span class="ui-lss__file-chip">{{ file.name }}<small>{{ file.size }}</small></span>
              </li>
            </ul>
            <p v-if="expandedMessageId === msg.id && msg.details" class="ui-lss__message-details">
              {{ msg.details }}
            </p>
          </article>

          <div v-if="typing" class="ui-lss__typing" role="status">
            <span class="ui-lss__typing-label">
              {{ agentName(agents, typing.from) }} typing to
              {{ typing.to === 'all' ? 'everyone' : agentName(agents, typing.to) }}
            </span>
            <span class="ui-lss__typing-dots" aria-hidden="true"><span /><span /><span /></span>
          </div>
        </div>

        <form class="ui-lss__composer" aria-label="Message the team" @submit.prevent="sendMessage">
          <label class="ui-lss__composer-label">
            <span class="visually-hidden">Message</span>
            <textarea
              v-model="composer"
              class="ui-lss__composer-input"
              rows="2"
              placeholder="Message the team… use @ to name agents"
              @input="onComposerInput"
              @keydown="onComposerKeydown"
            />
          </label>
          <ul v-if="mentionOpen" class="ui-lss__mention-list" role="listbox" aria-label="Mention an agent">
            <li
              v-for="(agent, mi) in mentionableAgents"
              :key="agent.id"
              role="option"
              :aria-selected="mi === mentionIndex ? 'true' : 'false'"
            >
              <button type="button" @click="insertMention(agent)">{{ agent.name }}</button>
            </li>
          </ul>
          <div class="ui-lss__composer-actions">
            <p class="ui-lss__composer-hint"><kbd>Enter</kbd> send · <kbd>Shift</kbd>+<kbd>Enter</kbd> newline</p>
            <button type="submit" class="ui-lss__send" :disabled="!composer.trim()">Send</button>
          </div>
        </form>
      </div>

      <aside class="ui-lss__side">
        <section class="ui-lss__plan" aria-labelledby="ui-lss-plan-heading">
          <div class="ui-lss__plan-head">
            <h4 id="ui-lss-plan-heading">Team plan</h4>
            <span class="ui-lss__plan-status" :data-status="status">{{ statusLabel }}</span>
            <button
              v-if="status !== 'done'"
              type="button"
              class="ui-lss__plan-toggle"
              @click="togglePausePlan"
            >
              {{ status === 'paused' ? 'Resume plan' : 'Pause plan' }}
            </button>
          </div>
          <ol class="ui-lss__steps">
            <li
              v-for="step in steps"
              :key="step.id"
              class="ui-lss__step"
              :class="{
                'is-active': step.status === 'active',
                'is-done': step.status === 'done',
                'is-you': step.agent === 'you',
                'is-muted': !stepHighlighted(step),
              }"
              :aria-current="step.status === 'active' ? 'step' : undefined"
            >
              <span class="ui-lss__step-check" aria-hidden="true">{{ step.status === 'done' ? '✓' : '○' }}</span>
              <div class="ui-lss__step-body">
                <p class="ui-lss__step-title">{{ step.title }}</p>
                <p class="ui-lss__step-meta">
                  {{ agentName(agents, step.agent) }}
                  <span v-if="step.status === 'done' && step.duration" class="ui-lss__step-duration">
                    · {{ formatDuration(step.duration) }}
                  </span>
                  <span
                    v-else-if="step.status === 'active' && hydrated"
                    class="ui-lss__step-duration ui-lss__step-duration--live"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    · {{ activeElapsedLabel }} elapsed
                  </span>
                  <span
                    v-else-if="step.status === 'active'"
                    class="ui-lss__step-duration"
                  >
                    · In progress
                  </span>
                </p>
              </div>
            </li>
          </ol>
        </section>

        <section
          v-if="context"
          class="ui-lss__context"
          aria-labelledby="ui-lss-context-heading"
          tabindex="0"
        >
          <div class="ui-lss__context-head">
            <h4 id="ui-lss-context-heading">Shared context</h4>
            <span class="ui-lss__context-model">{{ context.model }}</span>
          </div>
          <div
            class="ui-lss__context-bar"
            role="img"
            :aria-label="`Context ${contextTotal} of ${contextLimit} tokens`"
          >
            <span
              v-for="seg in contextSegments"
              :key="seg.id"
              class="ui-lss__context-seg"
              :data-part="seg.id"
              :style="{ width: `${seg.pct}%` }"
              :title="`${seg.label}: ${seg.tokens.toLocaleString()} tokens`"
            />
          </div>
          <ul class="ui-lss__context-legend">
            <li v-for="seg in contextSegments" :key="`lg-${seg.id}`">
              <span class="ui-lss__legend-swatch" :data-part="seg.id" aria-hidden="true" />
              {{ seg.label }}
              <span class="ui-lss__legend-tokens">{{ seg.tokens.toLocaleString() }}</span>
            </li>
          </ul>
          <p class="ui-lss__context-total">
            {{ contextTotal.toLocaleString() }} / {{ contextLimit.toLocaleString() }} tokens
          </p>
        </section>
      </aside>
    </div>
  </section>
</template>