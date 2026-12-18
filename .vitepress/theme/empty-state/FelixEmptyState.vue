<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, watch} from 'vue'
import emptyStateDef from './empty-state.json'

const props = defineProps({
  definition: { type: Object, default: () => emptyStateDef },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['scenario-change', 'action'])
const scenarioId = ref('first-use')
const outcome = ref('')
const query = ref('')
const owner = ref('All')
const status = ref('All')
const notice = ref('')
const searchInput = ref(null)
const scenario = computed(() => props.definition.scenarios.find((item) => item.id === scenarioId.value))

function reset() {
  outcome.value = ''
  query.value = scenario.value.initialQuery || ''
  owner.value = scenario.value.initialFilters?.owner || 'All'
  status.value = scenario.value.initialFilters?.status || 'All'
  notice.value = 'Preview reset. All data is synthetic and stays in this browser.'
}
function selectScenario(id) {
  scenarioId.value = id
  reset()
  emit('scenario-change', id)
}
watch(() => props.definition, () => {
  scenarioId.value = props.definition.scenarios[0].id
  reset()
}, { immediate: true })

const items = computed(() => {
  if (scenarioId.value === 'no-results') {
    const term = query.value.trim().toLowerCase()
    return scenario.value.items.filter((item) =>
      `${item.title} ${item.detail}`.toLowerCase().includes(term)
      && (owner.value === 'All' || item.owner === owner.value)
      && (status.value === 'All' || item.status === status.value),
    )
  }
  if (!outcome.value) return []
  if (outcome.value === 'start-session') return [props.definition.newSession]
  return scenario.value.items
})
const resultTitle = computed(() => {
  if (outcome.value === 'start-session') return 'Your Maestro session is ready'
  if (outcome.value === 'view-hoy') return 'Hoy · Follow-up work'
  return scenario.value.resultTitle
})
async function act(actionId) {
  if (actionId === 'edit-menu') {
    await nextTick()
    searchInput.value?.focus()
    notice.value = 'Edit the session search to widen the current view.'
  } else {
    if (actionId === 'clear-filters') {
      query.value = ''
      owner.value = 'All'
      status.value = 'All'
    }
    outcome.value = actionId
    notice.value = `${items.value.length} ${items.value.length === 1 ? 'item' : 'items'} shown. Preview only; no Relay work was changed.`
  }
  emit('action', { scenarioId: scenarioId.value, actionId, items: items.value.map((item) => ({ ...item })) })
}
</script>

<template>
  <section ref="root" class="mg-es" :data-theme="theme" aria-label="Relay empty-state playground">
    <header class="mg-es__header">
      <div><p class="mg-es__eyebrow">Relay · Shared patterns</p><h3>Room for what’s next</h3>
        <p>Give every quiet surface a clear next step.</p></div>
      <span class="mg-es__badge">Synthetic workspace</span>
    </header>
    <div class="mg-es__scenarios" role="group" aria-label="Empty-state scenario">
      <button v-for="item in definition.scenarios" :key="item.id" type="button"
        :aria-pressed="scenarioId === item.id" @click="selectScenario(item.id)">
        <span>{{ item.number }}</span> {{ item.label }}
      </button>
    </div>
    <div class="mg-es__layout">
      <div class="mg-es__surface">
        <div class="mg-es__toolbar"><strong>{{ scenario.surface }}</strong><span>{{ items.length }} {{ items.length === 1 ? 'item' : 'items' }}</span></div>
        <div v-if="scenarioId === 'no-results'" class="mg-es__filters">
          <label class="mg-es__search">Search Sessions
            <input ref="searchInput" v-model="query" type="search" placeholder="Search by title or project" />
          </label>
          <label>Owner <select v-model="owner" aria-label="Owner"><option>All</option><option>You</option><option>Team</option></select></label>
          <label>Status <select v-model="status" aria-label="Status"><option>All</option><option>Waiting</option><option>Ready</option><option>Draft</option></select></label>
        </div>
        <div v-if="!items.length" class="mg-es__empty">
          <div class="mg-es__illustration" aria-hidden="true"><span>{{ scenario.icon }}</span><i></i><i></i></div>
          <p class="mg-es__eyebrow">{{ scenario.context }}</p>
          <h4>{{ scenario.title }}</h4><p>{{ scenario.detail }}</p>
        </div>
        <div v-else class="mg-es__results">
          <p class="mg-es__eyebrow">{{ resultTitle }}</p>
          <ul aria-label="Preview results"><li v-for="item in items" :key="item.id">
            <span class="mg-es__item-icon" aria-hidden="true">↗</span>
            <div><strong>{{ item.title }}</strong><p>{{ item.detail }}</p></div><span class="mg-es__badge">{{ item.status }}</span>
          </li></ul>
        </div>
        <div class="mg-es__actions">
          <button type="button" class="mg-es__primary" @click="act(scenario.primary.id)">{{ scenario.primary.label }}</button>
          <button type="button" @click="act(scenario.secondary.id)">{{ scenario.secondary.label }}</button>
        </div>
        <p class="mg-es__local">Local preview · no account or connection needed</p>
      </div>
      <aside class="mg-es__guide" aria-label="Pattern guidance">
        <p class="mg-es__eyebrow">Anatomy / {{ scenario.number }}</p><h4>{{ scenario.label }}</h4>
        <dl><dt>What happened</dt><dd>{{ scenario.reason }}</dd><dt>Next step</dt><dd>{{ scenario.guidance }}</dd>
          <dt>Keep it calm</dt><dd>One clear primary action. A useful alternative. No urgency when nothing is wrong.</dd></dl>
        <button type="button" @click="reset">Reset preview</button>
      </aside>
    </div>
    <p class="mg-es__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
    <p class="mg-es__footnote">{{ definition.footerNote }}</p>
  </section>
</template>
