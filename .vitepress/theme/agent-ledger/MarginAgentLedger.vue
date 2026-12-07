<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import ledgerDef from './agent-ledger.json'

const props = defineProps({ definition: { type: Object, default: () => ledgerDef } })
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['select'])
const query = ref('')
const owner = ref('')
const status = ref('')
const sort = ref('newest')
const selectedId = ref('')
const runs = computed(() => props.definition.ledger.runs)
const owners = computed(() => [...new Set(runs.value.map(run => run.owner))])
const visibleRuns = computed(() => runs.value.filter(run =>
  (!owner.value || run.owner === owner.value) &&
  (!status.value || run.status === status.value) &&
  `${run.title} ${run.id} ${run.project} ${run.model}`.toLowerCase().includes(query.value.trim().toLowerCase()),
).sort((a, b) => sort.value === 'cost' ? b.costUsd - a.costUsd : b.startedAt.localeCompare(a.startedAt)))
watch(visibleRuns, next => {
  if (!next.some(run => run.id === selectedId.value)) selectedId.value = next[0]?.id || ''
}, { immediate: true })
const selected = computed(() => visibleRuns.value.find(run => run.id === selectedId.value))
const totalCost = computed(() => visibleRuns.value.reduce((sum, run) => sum + run.costUsd, 0))
const totalTokens = computed(() => visibleRuns.value.reduce((sum, run) => sum + run.inputTokens + run.outputTokens, 0))
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(value)
const number = value => new Intl.NumberFormat('en-US').format(value)
const time = value => `${value.slice(11, 16)} UTC`
function selectRun(run) {
  selectedId.value = run.id
  emit('select', { runId: run.id })
}
function resetFilters() {
  query.value = ''
  owner.value = ''
  status.value = ''
  sort.value = 'newest'
}
</script>

<template>
  <section ref="root" class="mg-ledger" aria-label="Agent ledger">
    <header class="mg-ledger__header">
      <div><p class="mg-ledger__eyebrow">Relay · Costs / Hoy</p><h3>Agent ledger</h3><p>{{ definition.ledger.subtitle }}</p></div>
      <span class="mg-ledger__badge">Synthetic · {{ definition.ledger.date }}</span>
    </header>
    <div class="mg-ledger__metrics" aria-label="Visible run totals">
      <div><span>Spend · USD</span><strong>{{ money(totalCost) }}</strong><small>Reported run cost</small></div>
      <div><span>Tokens</span><strong>{{ number(totalTokens) }}</strong><small>Input + output</small></div>
      <div><span>Runs</span><strong>{{ visibleRuns.length }}</strong><small>Of {{ runs.length }} in this snapshot</small></div>
    </div>
    <div class="mg-ledger__filters" role="group" aria-label="Ledger filters">
      <label>Search runs<input v-model="query" type="search" placeholder="Run, project, model…" /></label>
      <label>Owner<select v-model="owner"><option value="">All owners</option><option v-for="item in owners" :key="item">{{ item }}</option></select></label>
      <label>Status<select v-model="status"><option value="">All statuses</option><option value="Completed">Completed</option><option value="Failed">Failed</option><option value="Running">Running</option></select></label>
      <label>Sort by<select v-model="sort"><option value="newest">Newest first</option><option value="cost">Highest cost</option></select></label>
      <button type="button" @click="resetFilters">Reset</button>
    </div>
    <p class="mg-ledger__result" role="status" aria-live="polite">{{ visibleRuns.length }} runs · {{ money(totalCost) }} USD in this view</p>
    <div class="mg-ledger__layout">
      <div class="mg-ledger__list">
        <p class="mg-ledger__eyebrow">Run / owner <span>Cost · USD</span></p>
        <button v-for="run in visibleRuns" :key="run.id" type="button" class="mg-ledger__row" :aria-pressed="selectedId === run.id" @click="selectRun(run)">
          <span class="mg-ledger__run"><strong>{{ run.title }}</strong><small>{{ run.project }} · {{ run.owner }}</small><small>{{ time(run.startedAt) }} · {{ run.status }}</small></span>
          <span class="mg-ledger__amount"><strong>{{ money(run.costUsd) }}</strong><small>{{ number(run.inputTokens + run.outputTokens) }} tokens</small></span>
        </button>
        <div v-if="!visibleRuns.length" class="mg-ledger__empty"><h4>No matching runs</h4><p>Try another owner or clear your filters to see all Sessions.</p><button type="button" @click="resetFilters">Clear filters</button></div>
      </div>
      <aside v-if="selected" class="mg-ledger__detail" aria-label="Selected run details">
        <p class="mg-ledger__eyebrow">Run receipt <span>{{ selected.status }}</span></p>
        <h4>{{ selected.title }}</h4><p>{{ selected.outcome }}</p>
        <strong class="mg-ledger__receipt-total">{{ money(selected.costUsd) }} <small>USD</small></strong>
        <dl>
          <div><dt>Run ID</dt><dd>{{ selected.id }}</dd></div>
          <div><dt>Owner</dt><dd>{{ selected.owner }}</dd></div>
          <div><dt>Workflow</dt><dd>{{ selected.workflow }}</dd></div>
          <div><dt>Model</dt><dd>{{ selected.model }}</dd></div>
          <div><dt>Input tokens</dt><dd>{{ number(selected.inputTokens) }}</dd></div>
          <div><dt>Output tokens</dt><dd>{{ number(selected.outputTokens) }}</dd></div>
          <div><dt>Worktree</dt><dd>{{ selected.worktree }}</dd></div>
        </dl>
        <p class="mg-ledger__source">{{ definition.ledger.costSource }} Running totals are provisional.</p>
      </aside>
    </div>
    <footer>Exact values, clear ownership. Demo only; no billing service is connected.</footer>
  </section>
</template>
