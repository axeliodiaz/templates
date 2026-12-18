<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, useId, watch} from 'vue'
import defaultDefinition from './running-now.json'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['status-change', 'open-queue'])
const expanded = ref(false)
const trigger = ref(null)
const detailsId = `running-now-${useId()}`
const status = ref('running')
const completed = ref(0)
const notice = ref('Synthetic preview. Controls only change this example.')
watch(() => props.definition, (definition) => {
  status.value = definition.run.status
  completed.value = definition.run.completedSteps
  notice.value = 'Synthetic preview. Controls only change this example.'
}, { immediate: true, deep: true })
const labels = { running: 'Running now', paused: 'Paused', blocked: 'Blocked', completed: 'Completed', idle: 'All quiet' }
const label = computed(() => labels[status.value])
const hasRun = computed(() => status.value !== 'idle')
const progress = computed(() => status.value === 'completed' ? props.definition.run.steps.length : completed.value)
function changeStatus(next) {
  status.value = next
  notice.value = `${label.value}: ${props.definition.run.title}. Preview only.`
  emit('status-change', { runId: props.definition.run.id, status: next })
}
function advance() {
  if (status.value !== 'running') return
  completed.value = Math.min(completed.value + 1, props.definition.run.steps.length)
  if (completed.value === props.definition.run.steps.length) {
    changeStatus('completed')
    nextTick(() => trigger.value?.focus())
  }
  else notice.value = `Completed step ${completed.value} of ${props.definition.run.steps.length}.`
}
function close(event) {
  if (!expanded.value) return
  event.preventDefault()
  event.stopPropagation()
  expanded.value = false
  trigger.value?.focus()
}
function openQueue() {
  emit('open-queue', { runId: hasRun.value ? props.definition.run.id : null })
  notice.value = 'Queue requested. Connect open-queue to Relay navigation in your app.'
}
</script>

<template>
  <section ref="root" class="mg-rn" aria-label="Relay background activity" :data-status="status" @keydown.esc="close">
    <header class="mg-rn__bar">
      <span class="mg-rn__brand">Relay <span aria-hidden="true">/</span> <span>Workspace</span></span>
      <button ref="trigger" type="button" class="mg-rn__pill" :aria-expanded="expanded" :aria-controls="detailsId" @click="expanded = !expanded">
        <span class="mg-rn__signal" aria-hidden="true"></span>
        <strong>{{ label }}</strong>
        <span class="mg-rn__summary">{{ hasRun ? definition.run.title : 'No active jobs' }}</span>
        <span class="mg-rn__elapsed" v-if="hasRun">{{ definition.run.elapsed }}</span>
        <span aria-hidden="true">{{ expanded ? '−' : '+' }}</span>
      </button>
    </header>
    <div v-show="expanded" :id="detailsId" class="mg-rn__details" role="region" aria-label="Run details">
      <div class="mg-rn__heading">
        <div><p class="mg-rn__eyebrow">{{ hasRun ? definition.run.worker : 'Relay · Header' }}</p><h3>{{ hasRun ? definition.run.title : 'Nothing running in the background' }}</h3></div>
        <span class="mg-rn__badge">{{ label }}</span>
      </div>
      <template v-if="hasRun">
        <p class="mg-rn__context">{{ definition.run.repository }} · {{ definition.run.branch }} · {{ definition.run.elapsed }} elapsed</p>
        <p v-if="status === 'blocked'" class="mg-rn__warning">{{ definition.run.blockedReason }}</p>
        <div class="mg-rn__progress"><span>Run progress</span><strong>{{ progress }} / {{ definition.run.steps.length }}</strong></div>
        <progress :value="progress" :max="definition.run.steps.length" aria-label="Run progress"></progress>
        <ol class="mg-rn__steps">
          <li v-for="(step, index) in definition.run.steps" :key="step" :aria-current="index === progress && status === 'running' ? 'step' : undefined" :class="{ 'is-done': index < progress }">
            <span class="mg-rn__step-mark" aria-hidden="true">{{ index < progress ? '✓' : index + 1 }}</span>
            <span>{{ step }}</span><small>{{ index < progress ? 'Done' : index === progress ? label : 'Queued' }}</small>
          </li>
        </ol>
      </template>
      <p v-else class="mg-rn__context">Your workspace is up to date. New background work will appear here.</p>
      <div class="mg-rn__actions">
        <button type="button" @click="openQueue">Open queue <span aria-hidden="true">↗</span></button>
        <button v-if="status === 'running' || status === 'paused'" type="button" @click="changeStatus(status === 'running' ? 'paused' : 'running')">{{ status === 'running' ? 'Pause worker' : 'Resume worker' }}</button>
        <button v-if="status === 'running'" type="button" @click="advance">Complete next step</button>
      </div>
    </div>
    <p class="mg-rn__notice" role="status" aria-live="polite">{{ notice }}</p>
  </section>
</template>
