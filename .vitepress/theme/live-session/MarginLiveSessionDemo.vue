<script setup>
import { inject, onMounted, onUnmounted, ref } from 'vue'
import MarginLiveSession from './MarginLiveSession.vue'
import definition from './live-session.json'
import { useLiveSessionDemo } from './useLiveSessionDemo.mjs'

const dark = inject('marginGuidePreviewDark', ref(false))
const shell = ref(null)
const autoplayOn = ref(true)
const notice = ref('Synthetic team session — messages and plan steps update in this preview only.')
const {
  messages,
  steps,
  context,
  status,
  typing,
  running,
  start,
  stop,
  replay: replayDemo,
  togglePause,
} = useLiveSessionDemo({ definition })
let io

function replay() {
  replayDemo()
  notice.value = 'Replaying scripted messages and plan transitions.'
}

function toggleAutoplay() {
  autoplayOn.value = !autoplayOn.value
  if (autoplayOn.value) {
    replayDemo()
    notice.value = 'Autoplay on — stream follows new messages.'
  } else {
    stop()
    notice.value = 'Autoplay paused.'
  }
}

function onSend(payload) {
  messages.value = [
    ...messages.value,
    {
      id: `local-${Date.now()}`,
      from: 'you',
      to: payload.to,
      kind: 'message',
      text: payload.text,
      at: Date.now(),
    },
  ]
  notice.value = `You sent: "${payload.text}" (preview only).`
}

function onPause() {
  togglePause()
  notice.value = 'Plan paused in this preview.'
}

function onResume() {
  togglePause()
  if (autoplayOn.value) start()
  notice.value = 'Plan resumed.'
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') {
    if (autoplayOn.value) start()
    return
  }
  const reduced =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  io = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting)
      if (!visible) {
        stop()
        return
      }
      if (reduced || !autoplayOn.value) return
      if (!running.value) start()
    },
    { threshold: 0.25 },
  )
  if (shell.value) io.observe(shell.value)
})

onUnmounted(() => {
  io?.disconnect()
  stop()
})
</script>

<template>
  <div
    ref="shell"
    class="lab b2-bs6 b2-margin mg-lss-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-lss-demo__bar" role="toolbar" aria-label="Live session demo controls">
      <button type="button" class="mg-lss-demo__btn" @click="replay">Replay</button>
      <button
        type="button"
        class="mg-lss-demo__btn"
        :aria-pressed="autoplayOn ? 'true' : 'false'"
        @click="toggleAutoplay"
      >
        {{ autoplayOn ? 'Autoplay on' : 'Autoplay off' }}
      </button>
      <p class="mg-lss-demo__status" role="status">{{ notice }}</p>
    </div>
    <MarginLiveSession
      :agents="definition.agents"
      :messages="messages"
      :task="definition.task"
      :steps="steps"
      :status="status"
      :started-at="definition.startedAt"
      :context="context"
      :typing="typing"
      :live="definition.live"
      :max-height="definition.maxHeight"
      @send="onSend"
      @pause="onPause"
      @resume="onResume"
    />
  </div>
</template>