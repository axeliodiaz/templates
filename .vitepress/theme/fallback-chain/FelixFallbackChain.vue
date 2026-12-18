<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import fallbackChainDef from './fallback-chain.json'

const props = defineProps({
  definition: { type: Object, default: () => fallbackChainDef },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['change', 'review'])
const scenarioId = ref(props.definition.run.defaultScenario)
const cursor = ref(-1)
const selectedIndex = ref(0)
const reviewRequested = ref(false)
const scenario = computed(() => props.definition.scenarios.find(item => item.id === scenarioId.value))
const stages = computed(() => props.definition.stages)
const selectedStage = computed(() => stages.value[selectedIndex.value])
const finished = computed(() => cursor.value >= 0 && ['success', 'stopped'].includes(scenario.value.outcomes[cursor.value]))
const hardStop = computed(() => finished.value && scenario.value.outcomes[cursor.value] === 'stopped')
const result = computed(() => {
  if (cursor.value < 0) return 'Ready to simulate'
  if (hardStop.value) return 'Stopped · human review required'
  if (finished.value) return cursor.value === 0 ? 'Primary completed' : 'Recovered · read-only review'
  return 'Degraded · next path available'
})
const notice = computed(() => reviewRequested.value
  ? 'Demo review request recorded. No message was sent.'
  : cursor.value < 0 ? 'Synthetic run. Advance one stage to inspect the recovery policy.'
    : scenario.value.reasons[cursor.value])

function stageStatus(index) {
  if (index <= cursor.value) return scenario.value.outcomes[index]
  return finished.value ? 'skipped' : index === cursor.value + 1 ? 'next' : 'waiting'
}
function snapshot() {
  return {
    runId: props.definition.run.id,
    scenarioId: scenarioId.value,
    stageId: stages.value[cursor.value]?.id || null,
    status: cursor.value < 0 ? 'ready' : scenario.value.outcomes[cursor.value],
  }
}
function reset() {
  cursor.value = -1
  selectedIndex.value = 0
  reviewRequested.value = false
  emit('change', snapshot())
}
function advance() {
  if (finished.value || cursor.value >= stages.value.length - 1) return
  cursor.value += 1
  selectedIndex.value = cursor.value
  emit('change', snapshot())
}
function requestReview() {
  if (!hardStop.value || reviewRequested.value) return
  reviewRequested.value = true
  emit('review', snapshot())
}
watch(() => props.definition, () => {
  scenarioId.value = props.definition.run.defaultScenario
  reset()
}, { deep: true })
</script>

<template>
  <section ref="root" class="mg-fc" :data-theme="theme" aria-label="Fallback chain simulation">
    <header class="mg-fc__header">
      <div>
        <p class="mg-fc__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p>{{ definition.meta.subtitle }}</p>
      </div>
      <span class="mg-fc__badge">Synthetic run · no side effects</span>
    </header>

    <div class="mg-fc__run">
      <strong>{{ definition.run.task }}</strong>
      <span>{{ definition.run.worktree }}</span>
      <small>{{ definition.run.context }} · {{ definition.run.id }}</small>
    </div>

    <div class="mg-fc__controls">
      <label>
        Failure scenario
        <select v-model="scenarioId" @change="reset">
          <option v-for="item in definition.scenarios" :key="item.id" :value="item.id">{{ item.label }}</option>
        </select>
      </label>
      <button type="button" class="mg-fc__primary" :disabled="finished" @click="advance">
        {{ cursor < 0 ? 'Start simulation' : finished ? 'Simulation finished' : 'Try next path' }}
      </button>
      <button type="button" @click="reset">Reset run</button>
    </div>

    <div class="mg-fc__layout">
      <ol class="mg-fc__chain" aria-label="Ordered fallback paths">
        <li v-for="(stage, index) in stages" :key="stage.id" :data-status="stageStatus(index)">
          <button type="button" class="mg-fc__stage" :aria-pressed="selectedIndex === index" @click="selectedIndex = index">
            <span class="mg-fc__number" aria-hidden="true">0{{ index + 1 }}</span>
            <span class="mg-fc__stage-copy"><small>{{ stage.label }}</small><strong>{{ stage.target }}</strong><span>{{ stage.budget }}</span></span>
            <span class="mg-fc__status">{{ stageStatus(index) }}</span>
          </button>
        </li>
      </ol>
      <section v-if="selectedStage" class="mg-fc__detail" aria-label="Selected path policy">
        <p class="mg-fc__eyebrow">Path policy · {{ selectedStage.label }}</p>
        <h4>{{ selectedStage.target }}</h4>
        <p>{{ selectedStage.purpose }}</p>
        <ul><li v-for="capability in selectedStage.capabilities" :key="capability">{{ capability }}</li></ul>
        <div class="mg-fc__boundary"><strong>Capability boundary</strong><p>{{ selectedStage.limitation }}</p></div>
      </section>
    </div>

    <div class="mg-fc__outcome" :data-stopped="hardStop">
      <div role="status" aria-live="polite" aria-atomic="true"><strong>{{ result }}</strong><p>{{ notice }}</p></div>
      <button v-if="hardStop" type="button" :disabled="reviewRequested" @click="requestReview">
        {{ reviewRequested ? 'Review requested (demo)' : 'Request human review' }}
      </button>
    </div>
    <p class="mg-fc__footnote">Fallback chains make loss of capability explicit. A hard stop preserves evidence; it never authorizes a merge.</p>
  </section>
</template>
