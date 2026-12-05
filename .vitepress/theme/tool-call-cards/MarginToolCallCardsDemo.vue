<script setup>
import { computed, inject, ref } from 'vue'
import MarginToolCallCards from './MarginToolCallCards.vue'
import fixture from './tool-call-cards.json'
const dark = inject('marginGuidePreviewDark', ref(false))
const clone = () => JSON.parse(JSON.stringify(fixture))
const definition = ref(clone())
const notice = ref('Preview only. No tools are executed.')
const hasNext = computed(() => definition.value.groups.some((group) => group.calls.some((call) => ['queued', 'running'].includes(call.status))))
function advance() {
  const calls = definition.value.groups.flatMap((group) => group.calls)
  const running = calls.find((call) => call.status === 'running')
  if (running) {
    running.status = 'success'
    running.output = 'Synthetic request completed. Context available for review.'
    running.latencyMs = 640
    notice.value = `${running.name} completed.`
  } else {
    const queued = calls.find((call) => call.status === 'queued')
    if (!queued) return
    queued.status = 'running'
    queued.latencyMs = 0
    queued.output = 'Waiting for the synthetic response.'
    notice.value = `${queued.name} started.`
  }
}
function retry({ callId }) {
  const call = definition.value.groups.flatMap((group) => group.calls).find((item) => item.id === callId)
  if (!call || call.status !== 'failed') return
  call.status = 'queued'
  call.latencyMs = null
  call.output = 'Retry queued. Advance the demo to continue.'
  notice.value = `${call.name} queued for retry.`
}
function reset() {
  definition.value = clone()
  notice.value = 'Demo reset. No tools are executed.'
}
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <div class="mg-tcc-demo">
      <div class="mg-tcc__toolbar" role="group" aria-label="Synthetic demo controls">
        <span>Thinking loader · manual playback</span>
        <div class="mg-tcc__filters">
          <button type="button" :disabled="!hasNext" @click="advance">Advance demo</button>
          <button type="button" @click="reset">Reset demo</button>
        </div>
      </div>
      <MarginToolCallCards :definition="definition" @retry="retry" />
      <p class="mg-tcc__footnote" role="status">{{ notice }}</p>
    </div>
  </div>
</template>
