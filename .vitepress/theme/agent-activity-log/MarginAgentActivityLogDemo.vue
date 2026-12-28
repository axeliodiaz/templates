<script setup>
import { inject, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import MarginAgentActivityLog from './MarginAgentActivityLog.vue'
import definition from './agent-activity-log.json'

const dark = inject('marginGuidePreviewDark', ref(false))
const logRef = shallowRef(null)
const running = ref(false)
const played = ref(false)
const liveEntries = ref([])

const fullSequence = definition.entries
let timer = null
let observer = null

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

function schedule(ms, fn) {
  clearTimer()
  timer = setTimeout(fn, ms)
}

function playRun() {
  running.value = true
  played.value = true
  liveEntries.value = []
  logRef.value?.replayEntries([])
  let i = 0
  const step = () => {
    if (i >= fullSequence.length) {
      running.value = false
      return
    }
    const entry = { ...fullSequence[i] }
    logRef.value?.appendEntry(entry)
    liveEntries.value = [...liveEntries.value, entry]
    i += 1
    schedule(entry.kind === 'ask' ? 900 : 650, step)
  }
  schedule(400, step)
}

function onReplay() {
  clearTimer()
  playRun()
}

function onAnswer(entry, choice) {
  const label = choice === 'approved' ? 'Approved in preview' : 'Deferred in preview'
  logRef.value?.appendEntry({
    id: `answer-${entry.id}`,
    kind: 'message',
    agent: entry.agent,
    action: 'recorded your answer',
    quote: label,
    at: new Date().toISOString(),
  })
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') {
    playRun()
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => e.isIntersecting)
      if (visible && !played.value) playRun()
    },
    { threshold: 0.25 },
  )
  const host = document.querySelector('.mg-aal-autoplay-host')
  if (host) observer.observe(host)
})

onUnmounted(() => {
  clearTimer()
  observer?.disconnect()
})
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-aal-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <div class="mg-aal-autoplay-host">
      <MarginAgentActivityLog
        ref="logRef"
        :agents="definition.agents"
        :task="definition.task"
        :title="definition.title"
        :empty="definition.empty"
        :entries="liveEntries"
        @answer="onAnswer"
      />
    </div>
    <div class="mg-aal-demo__bar">
      <p role="status" aria-live="polite">{{ running ? 'Simulating run…' : played ? 'Replay to watch fork, merge, and the working row again.' : 'Autoplay starts when visible.' }}</p>
      <button type="button" :disabled="running" @click="onReplay">Replay</button>
    </div>
  </div>
</template>

<style scoped>
.mg-aal-demo__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  font-size: 12px;
  color: var(--muted, #676e7b);
}
.mg-aal-demo__bar button {
  min-height: 44px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid var(--line, #e0e3e9);
  background: var(--surface, #fff);
  font: inherit;
  cursor: pointer;
}
.mg-aal-demo__bar button:focus-visible {
  outline: 2px solid #6389ea;
  outline-offset: 3px;
}
</style>