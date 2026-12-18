<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, watch} from 'vue'
import thinkingStateDef from './thinking-state.json'

const props = defineProps({
  definition: { type: Object, default: () => thinkingStateDef },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['change'])
const stepIndex = ref(0)
const paused = ref(false)
const resetButton = ref(null)
const view = ref('Investigating')
const notice = ref('Synthetic session. Advance a check to explore the next snapshot.')
const steps = computed(() => props.definition.run.steps)
const current = computed(() => steps.value[stepIndex.value] || null)
const complete = computed(() => Boolean(current.value && stepIndex.value === steps.value.length - 1))
const state = computed(() => !current.value ? 'Empty' : complete.value ? 'Complete' : paused.value ? 'Paused' : 'Investigating')

function reset(announce = true) {
  const initial = props.definition.run.initialStep
  stepIndex.value = Number.isInteger(initial) ? Math.max(0, Math.min(initial, steps.value.length - 1)) : 0
  paused.value = false
  view.value = 'Investigating'
  notice.value = 'Synthetic session. Advance a check to explore the next snapshot.'
  if (announce) report('reset')
}
watch(() => props.definition, () => reset(false), { immediate: true, deep: true })

function report(action) {
  notice.value = action === 'reset' ? 'Session reset to the initial snapshot.'
    : `${state.value}: ${current.value?.title || 'No checks available'}.`
  emit('change', {
    action, runId: props.definition.run.id, stepId: current.value?.id || null,
    state: state.value, progress: current.value?.progress || 0,
  })
}
function advance() {
  if (!current.value || paused.value || complete.value) return
  stepIndex.value += 1
  report('advance')
  if (complete.value) nextTick(() => resetButton.value?.focus())
}
function togglePause() {
  if (!current.value || complete.value) return
  paused.value = !paused.value
  report(paused.value ? 'pause' : 'resume')
}
</script>

<template>
  <section ref="root" class="mg-ts" aria-label="Thinking state">
    <header class="mg-ts__header">
      <div>
        <p class="mg-ts__eyebrow">{{ definition.run.eyebrow }}</p>
        <h3>{{ definition.run.title }}</h3>
        <p class="mg-ts__context">{{ definition.run.context }}</p>
      </div>
      <span class="mg-ts__badge" :data-state="state"><span aria-hidden="true">◉</span> {{ state }}</span>
    </header>

    <template v-if="current">
      <div class="mg-ts__metrics">
        <div><span>Progress</span><strong>{{ current.progress }}<small>%</small></strong><progress :value="current.progress" max="100" aria-label="Session progress" /></div>
        <div><span>Confidence</span><strong>{{ current.confidence }}<small>%</small></strong><small>Evidence estimate</small></div>
        <div><span>Risk</span><strong class="mg-ts__risk">{{ current.risk }}</strong><small>No external actions taken</small></div>
        <div><span>Elapsed</span><strong>{{ current.elapsed }}</strong><small>Snapshot time</small></div>
      </div>

      <div class="mg-ts__layout">
        <section class="mg-ts__panel" aria-label="Active checks">
          <p class="mg-ts__eyebrow">Execution path</p>
          <h4>Active checks <small>{{ stepIndex + 1 }} / {{ steps.length }}</small></h4>
          <ol class="mg-ts__checks">
            <li v-for="(step, index) in steps" :key="step.id" :aria-current="index === stepIndex ? 'step' : undefined" :class="{ 'is-current': index === stepIndex, 'is-done': index < stepIndex || complete }">
              <span class="mg-ts__marker" aria-hidden="true">{{ index < stepIndex || complete ? '✓' : String(index + 1).padStart(2, '0') }}</span>
              <div><strong>{{ step.title }}</strong><small>{{ index < stepIndex || complete ? 'Done' : index === stepIndex ? state : 'Queued' }}</small></div>
            </li>
          </ol>
        </section>

        <section class="mg-ts__panel" aria-label="Operator evidence">
          <div class="mg-ts__views" role="group" aria-label="Evidence view">
            <button v-for="mode in ['Investigating', 'Composing']" :key="mode" type="button" :aria-pressed="view === mode" @click="view = mode">{{ mode }}</button>
          </div>
          <template v-if="view === 'Investigating'">
            <h4>Visible hypotheses</h4>
            <p class="mg-ts__context">Operator-facing evidence · expand to inspect</p>
            <details v-for="hypothesis in current.hypotheses" :key="current.id + hypothesis.id" class="mg-ts__hypothesis">
              <summary><span>{{ hypothesis.title }}</span><small>{{ hypothesis.status }}</small></summary>
              <p>{{ hypothesis.evidence }}</p>
            </details>
          </template>
          <template v-else>
            <h4>Operator recap</h4>
            <p class="mg-ts__recap">{{ current.summary }}</p>
            <p class="mg-ts__context">Review this summary before proposing the next action in Maestro.</p>
          </template>
          <div class="mg-ts__boundary"><strong>Action boundary</strong><p>{{ current.risk === 'Low' ? 'Read-only investigation. No code or task changes.' : 'Review required before any task sync or merge.' }}</p></div>
        </section>
      </div>
      <div class="mg-ts__now"><span class="mg-ts__eyebrow">{{ complete ? 'Result' : 'Current checkpoint' }}</span><p>{{ current.summary }}</p></div>
    </template>
    <p v-else class="mg-ts__now">No checks available. Supply a session with at least one step.</p>

    <footer class="mg-ts__footer">
      <div class="mg-ts__actions">
        <button type="button" :disabled="!current || complete" @click="togglePause">{{ paused ? 'Resume session' : 'Pause session' }}</button>
        <button type="button" class="mg-ts__primary" :disabled="!current || paused || complete" @click="advance">{{ complete ? 'Investigation complete' : 'Advance check' }}</button>
        <button ref="resetButton" type="button" @click="reset()">Reset</button>
      </div>
      <p class="mg-ts__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
      <small>Preview only · visible progress and evidence, without raw private reasoning.</small>
    </footer>
  </section>
</template>
