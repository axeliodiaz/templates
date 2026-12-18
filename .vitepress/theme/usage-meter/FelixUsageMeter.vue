<script setup>
import { computed, ref, watch } from 'vue'
import { useMarginExampleMotion, useMgTweenedNumber } from '../margin-example-motion.mjs'
import usageMeterDef from './usage-meter.json'

const props = defineProps({
  definition: { type: Object, default: () => usageMeterDef },
})
const emit = defineEmits(['plan', 'simulate', 'reset'])
const windowId = ref('')
const agentId = ref('')
const batch = ref(1)
const usage = ref({})
const notice = ref('Synthetic snapshot · simulations stay in this preview.')
const root = ref(null)
const { replay } = useMarginExampleMotion(root)

function seed() {
  windowId.value = props.definition.windows[0]?.id || ''
  agentId.value = props.definition.agents[0]?.id || ''
  batch.value = 1
  usage.value = Object.fromEntries(props.definition.windows.map((item) => [item.id, item.used]))
  notice.value = 'Synthetic snapshot · simulations stay in this preview.'
}
watch(() => props.definition, seed, { immediate: true, deep: true })

const activeWindow = computed(() => props.definition.windows.find((item) => item.id === windowId.value))
const activeAgent = computed(() => props.definition.agents.find((item) => item.id === agentId.value))
const estimates = computed(() => props.definition.windows.map((item) => {
  const used = usage.value[item.id]
  const cost = activeAgent.value?.costs[item.id] ?? NaN
  const projected = used + cost * batch.value
  return { ...item, used, cost, projected, remaining: Math.max(0, item.limit - used) }
}))
const selected = computed(() => estimates.value.find((item) => item.id === windowId.value))
const usedDisplay = useMgTweenedNumber(computed(() => selected.value?.used ?? 0))
const projectedDisplay = useMgTweenedNumber(computed(() => selected.value?.projected ?? 0))
const validBatch = computed(() => Number.isInteger(batch.value) && batch.value >= 1 && batch.value <= 8)
const canRun = computed(() => Boolean(activeWindow.value && activeAgent.value && validBatch.value && estimates.value.every((item) => Number.isFinite(item.cost) && item.cost > 0 && item.projected <= item.limit)))
const blockers = computed(() => estimates.value.filter((item) => item.projected > item.limit))
const capacity = computed(() => activeAgent.value && estimates.value.length
  ? Math.max(0, Math.min(...estimates.value.map((item) => Number.isFinite(item.cost) && item.cost > 0 ? Math.floor(item.remaining / item.cost) : 0)))
  : 0)
function state(item) {
  if (item.used >= item.limit) return 'Exhausted'
  return item.used / item.limit >= item.warningAt ? 'Near limit' : 'Healthy'
}
function percentage(item) {
  return Math.min(100, Math.max(0, item.used / item.limit * 100))
}
function payload() {
  return { agentId: agentId.value, windowId: windowId.value, runs: batch.value,
    windows: estimates.value.map(({ id, used, projected, limit }) => ({ id, used, projected, limit })) }
}
function plan() {
  if (!canRun.value) return
  emit('plan', payload())
  notice.value = `Plan ready: ${batch.value} run(s) for ${activeAgent.value.label}. No work was launched.`
}
function simulate() {
  if (!canRun.value) return
  const snapshot = payload()
  for (const item of estimates.value) usage.value[item.id] = item.projected
  emit('simulate', snapshot)
  notice.value = `Simulated ${snapshot.runs} run(s). All quota windows updated locally.`
}
function reset() {
  seed()
  notice.value = 'Demo restored to the synthetic snapshot. Provider quotas were not reset.'
  emit('reset')
  replay()
}
</script>

<template>
  <section ref="root" class="mg-um" aria-label="Relay usage meter">
    <header class="mg-um__header">
      <div>
        <p class="mg-um__eyebrow">Relay · AI / Quotas</p>
        <h3>{{ definition.title }}</h3>
        <p>{{ definition.subtitle }}</p>
      </div>
      <span class="mg-um__badge">Synthetic · no live billing</span>
    </header>

    <div v-if="selected && activeAgent" class="mg-um__layout">
      <div class="mg-um__quota">
        <div class="mg-um__windows" role="group" aria-label="Quota window">
          <button v-for="item in definition.windows" :key="item.id" type="button"
            :aria-pressed="windowId === item.id" @click="windowId = item.id">{{ item.label }}</button>
        </div>
        <div class="mg-um__reading">
          <span class="mg-um__badge" :data-state="state(selected)">{{ state(selected) }}</span>
          <p class="mg-um__number">{{ usedDisplay }}<span> / {{ selected.limit }} {{ selected.unit }}</span></p>
          <div class="mg-um__track" role="meter" :aria-label="`${selected.label} usage`"
            aria-valuemin="0" :aria-valuemax="selected.limit" :aria-valuenow="Math.min(selected.used, selected.limit)"
            :aria-valuetext="`${selected.used} of ${selected.limit} ${selected.unit} used. ${state(selected)}.`">
            <span :style="{ width: `${percentage(selected)}%` }" :data-state="state(selected)"></span>
          </div>
          <div class="mg-um__summary"><span>{{ selected.remaining }} {{ selected.unit }} remaining</span><span>Resets {{ selected.reset }}</span></div>
        </div>
        <div class="mg-um__ledger" aria-label="All quota windows">
          <div v-for="item in estimates" :key="item.id" class="mg-um__row">
            <div><strong>{{ item.label }}</strong><small>{{ state(item) }} · resets {{ item.reset }}</small></div>
            <span>{{ item.used }} / {{ item.limit }} {{ item.unit }}</span>
          </div>
        </div>
      </div>

      <section class="mg-um__planner" aria-label="Run-window planner">
        <p class="mg-um__eyebrow">Run-window planner</p>
        <h4>Make room for what’s next</h4>
        <label>Relay agent
          <select v-model="agentId"><option v-for="agent in definition.agents" :key="agent.id" :value="agent.id">{{ agent.label }}</option></select>
        </label>
        <p class="mg-um__muted">{{ activeAgent.detail }}</p>
        <label>Planned runs · {{ batch }}
          <input v-model.number="batch" type="range" min="1" max="8" step="1" />
        </label>
        <div class="mg-um__projection">
          <span>Projected {{ selected.label }} usage</span>
          <strong>{{ projectedDisplay }} / {{ selected.limit }} {{ selected.unit }}</strong>
          <small>{{ capacity }} run(s) fit across all windows now</small>
        </div>
        <p v-if="!validBatch" class="mg-um__guidance">Choose a whole number of runs from 1 to 8.</p>
        <p v-else-if="blockers.length" class="mg-um__guidance">Hold deep runs. {{ blockers.map(item => `${item.label} resets ${item.reset}`).join('; ') }}. Reduce the batch or wait for quota headroom.</p>
        <p v-else class="mg-um__guidance">This batch fits every quota window. Review the estimate before scheduling.</p>
        <div class="mg-um__actions">
          <button type="button" class="mg-um__primary" :disabled="!canRun" @click="plan">Use this plan</button>
          <button type="button" :disabled="!canRun" @click="simulate">Simulate batch</button>
        </div>
      </section>
    </div>
    <p v-else class="mg-um__empty">No quota windows or agents available. Supply a snapshot to plan runs.</p>
    <footer class="mg-um__footer">
      <p role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
      <button type="button" @click="reset">Reset demo</button>
    </footer>
  </section>
</template>
