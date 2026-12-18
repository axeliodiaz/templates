<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import defaultDefinition from './agent-checkpoints.json'

const props = defineProps({ definition: { type: Object, default: () => defaultDefinition } })
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['resume', 'retry', 'handoff'])
const checkpoints = ref([])
const selectedId = ref('')
const notice = ref('Synthetic session. Actions update this preview only.')
const labels = {
  'resume-safe': 'Resume safe',
  'needs-verification': 'Needs verification',
  'handoff-required': 'Handoff required',
  running: 'Queued in preview',
  'handed-over': 'Handoff prepared',
}
function reset() {
  checkpoints.value = props.definition.checkpoints.map((item) => ({ ...item }))
  selectedId.value = checkpoints.value[0]?.id || ''
  notice.value = 'Synthetic session. Actions update this preview only.'
}
watch(() => props.definition, reset, { immediate: true, deep: true })
const selected = computed(() => checkpoints.value.find((item) => item.id === selectedId.value))
const safeCount = computed(() => checkpoints.value.filter((item) => item.state === 'resume-safe').length)
const actionTaken = computed(() => checkpoints.value.some((item) => ['running', 'handed-over'].includes(item.state)))
function act(action) {
  const item = selected.value
  const allowed = { resume: 'resume-safe', retry: 'needs-verification', handoff: 'handoff-required' }
  if (!item || actionTaken.value || item.state !== allowed[action]) return
  const payload = JSON.parse(JSON.stringify({ runId: props.definition.run.id, checkpointId: item.id, checkpoint: item }))
  item.state = action === 'handoff' ? 'handed-over' : 'running'
  notice.value = action === 'handoff'
    ? `Handoff prepared for ${item.owner}. Context and pending work are included; nothing was sent.`
    : `${action === 'resume' ? 'Resume' : 'Retry'} queued from “${item.title}” in this preview. No tools or tests were executed.`
  emit(action, payload)
}
</script>

<template>
  <section ref="root" class="mg-ac" aria-label="Agent checkpoints">
    <header class="mg-ac__header">
      <div>
        <p class="mg-ac__eyebrow">Relay · Agents / Long-running tasks</p>
        <h3>{{ definition.run.title }}</h3>
        <p>{{ definition.run.task }} · {{ definition.run.agent }}</p>
      </div>
      <span class="mg-ac__badge">{{ safeCount }} resume safe / {{ checkpoints.length }} saved</span>
    </header>
    <div class="mg-ac__session">
      <span>Sessions / {{ definition.run.id }}</span>
      <code>{{ definition.run.worktree }}</code>
      <span>Synthetic · Hoy</span>
    </div>
    <div class="mg-ac__layout">
      <ol class="mg-ac__rail" aria-label="Saved checkpoints">
        <li v-for="(item, index) in checkpoints" :key="item.id">
          <button type="button" class="mg-ac__card" :class="{ 'is-selected': selectedId === item.id }"
            :aria-pressed="selectedId === item.id" @click="selectedId = item.id">
            <span class="mg-ac__card-top"><span class="mg-ac__number">0{{ index + 1 }}</span><time :datetime="item.savedAt">{{ item.timeLabel }}</time></span>
            <strong>{{ item.title }}</strong>
            <span class="mg-ac__summary">{{ item.summary }}</span>
            <span class="mg-ac__state" :data-state="item.state">{{ labels[item.state] }}</span>
          </button>
        </li>
      </ol>
      <section v-if="selected" class="mg-ac__detail" aria-label="Checkpoint details">
        <div class="mg-ac__detail-head"><p class="mg-ac__eyebrow">Recovery snapshot</p><span class="mg-ac__state" :data-state="selected.state">{{ labels[selected.state] }}</span></div>
        <h4>{{ selected.title }}</h4>
        <p>{{ selected.summary }}</p>
        <dl class="mg-ac__meta">
          <div><dt>Owner</dt><dd>{{ selected.owner }}</dd></div>
          <div><dt>Snapshot</dt><dd><code>{{ selected.ref }}</code></dd></div>
        </dl>
        <h5>Captured context</h5>
        <ul><li v-for="context in selected.context" :key="context">{{ context }}</li></ul>
        <h5>Next operator</h5>
        <p>{{ selected.nextStep }}</p>
        <p class="mg-ac__gate"><strong>Safety gate</strong> · {{ selected.gate }}</p>
        <div class="mg-ac__actions" role="group" aria-label="Checkpoint recovery actions">
          <button type="button" :disabled="actionTaken || selected.state !== 'resume-safe'" @click="act('resume')">Resume task</button>
          <button type="button" :disabled="actionTaken || selected.state !== 'needs-verification'" @click="act('retry')">Retry verification</button>
          <button type="button" :disabled="actionTaken || selected.state !== 'handoff-required'" @click="act('handoff')">Prepare handoff</button>
        </div>
        <p class="mg-ac__hint">{{ actionTaken ? 'Reset the preview to explore another recovery path.' : 'Only the action allowed by this checkpoint is available.' }}</p>
      </section>
      <p v-else class="mg-ac__detail">No checkpoints saved. Capture context before offering recovery actions.</p>
    </div>
    <footer class="mg-ac__footer"><p role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p><button type="button" @click="reset">Reset preview</button></footer>
  </section>
</template>
