<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import defaultDefinition from './plan-vs-actual.json'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['select', 'filter-change'])
const driftOnly = ref(false)
const selectedId = ref('')
const timelineOpen = ref(false)
const steps = computed(() => props.definition.steps)
const visibleSteps = computed(() => steps.value.filter(step => !driftOnly.value || step.status !== 'matched'))
const selected = computed(() => visibleSteps.value.find(step => step.id === selectedId.value) || null)
const driftCount = computed(() => steps.value.filter(step => step.status !== 'matched').length)
const plannedMinutes = computed(() => steps.value.reduce((total, step) => total + (step.planned?.minutes || 0), 0))
const actualMinutes = computed(() => steps.value.reduce((total, step) => total + (step.actual?.minutes || 0), 0))
const labels = { matched: 'On plan', added: 'Added step', skipped: 'Skipped', pending: 'Paused' }
watch(visibleSteps, next => {
  if (!next.some(step => step.id === selectedId.value)) selectedId.value = next[0]?.id || ''
}, { immediate: true })
watch(() => props.definition, () => { timelineOpen.value = false })
function selectStep(step) {
  selectedId.value = step.id
  emit('select', { stepId: step.id, status: step.status })
}
function changeFilter(event) {
  driftOnly.value = event.target.checked
  emit('filter-change', { driftOnly: driftOnly.value })
}
function reset() {
  driftOnly.value = false
  selectedId.value = steps.value[0]?.id || ''
  timelineOpen.value = false
  emit('filter-change', { driftOnly: false })
}
</script>

<template>
  <section ref="root" class="mg-pva" :data-theme="theme" aria-label="Plan vs actual comparison">
    <header class="mg-pva__header">
      <div>
        <p class="mg-pva__eyebrow">Relay · Tasks / Plans · Synthetic run</p>
        <h3>{{ definition.run.title }}</h3>
        <p>{{ definition.run.task }} · {{ definition.run.session }}</p>
        <code>{{ definition.run.worktree }}</code>
      </div>
      <span class="mg-pva__badge">{{ definition.run.state }}</span>
    </header>

    <dl class="mg-pva__metrics">
      <div><dt>Planned effort</dt><dd>{{ plannedMinutes }}<small> min</small></dd></div>
      <div><dt>Observed so far</dt><dd>{{ actualMinutes }}<small> min</small></dd></div>
      <div><dt>Drift points</dt><dd>{{ driftCount }}<small> / {{ steps.length }}</small></dd></div>
    </dl>
    <div class="mg-pva__toolbar">
      <label><input type="checkbox" :checked="driftOnly" @change="changeFilter" /> Show drift only</label>
      <button type="button" @click="reset">Reset view</button>
    </div>
    <p class="mg-pva__count" role="status" aria-live="polite">Showing {{ visibleSteps.length }} of {{ steps.length }} steps</p>

    <div class="mg-pva__columns" aria-hidden="true"><span>Intended path</span><span>Observed execution</span></div>
    <ol class="mg-pva__steps" aria-label="Aligned execution steps">
      <li v-for="step in visibleSteps" :key="step.id">
        <button type="button" class="mg-pva__step" :class="{ 'is-selected': selectedId === step.id }"
          :aria-pressed="selectedId === step.id" @click="selectStep(step)">
          <span class="mg-pva__lane">
            <span class="mg-pva__eyebrow">Intended path</span>
            <strong>{{ step.planned?.title || 'Unplanned recovery' }}</strong>
            <small>{{ step.planned ? `${step.planned.minutes} min budget` : 'No original budget' }}</small>
          </span>
          <span class="mg-pva__lane">
            <span class="mg-pva__badge" :data-status="step.status">{{ labels[step.status] }}</span>
            <strong>{{ step.actual?.title || (step.status === 'skipped' ? 'Not executed' : 'Awaiting operator approval') }}</strong>
            <small>{{ step.actual ? `${step.actual.minutes} min observed · ${step.actual.at}` : 'No execution recorded' }}</small>
          </span>
        </button>
      </li>
    </ol>
    <p v-if="!visibleSteps.length" class="mg-pva__empty">{{ steps.length ? 'No drift detected. All recorded steps follow the plan.' : 'No plan recorded. Add planned steps before comparing execution.' }}</p>

    <section v-if="selected" class="mg-pva__detail" aria-label="Selected step evidence" aria-live="polite">
      <p class="mg-pva__eyebrow">{{ labels[selected.status] }} · {{ selected.id }}</p>
      <h4>{{ selected.planned?.title || selected.actual?.title }}</h4>
      <p>{{ selected.reason }}</p>
      <div class="mg-pva__evidence"><span>Evidence</span><code>{{ selected.evidence }}</code></div>
    </section>
    <aside class="mg-pva__summary" aria-label="Drift summary">
      <strong>Why the path changed</strong>
      <p>{{ definition.run.summary }}</p>
      <p><strong>Next:</strong> {{ definition.run.nextAction }}</p>
    </aside>
    <details class="mg-pva__timeline" :open="timelineOpen" @toggle="timelineOpen = $event.target.open">
      <summary>Execution timeline</summary>
      <ol>
        <li v-for="step in steps.filter(item => item.actual)" :key="step.id">
          <time>{{ step.actual.at }}</time><span>{{ step.actual.title }} <small>· {{ step.actual.minutes }} min</small></span>
        </li>
      </ol>
      <p v-if="!steps.some(step => step.actual)">No execution recorded yet.</p>
    </details>
    <p class="mg-pva__footnote">Synthetic evidence · Observed effort excludes waiting time. Reviewing this view does not approve or publish changes.</p>
  </section>
</template>
