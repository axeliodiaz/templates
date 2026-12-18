<script setup>
import { useMarginExampleMotion, useMgTweenedNumber } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, watch} from 'vue'
import findingsDef from './agent-findings.json'

const props = defineProps({ definition: { type: Object, default: () => findingsDef } })
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['triage', 'inspect'])
const severity = ref('All')
const status = ref('All')
const statusControl = ref(null)
const query = ref('')
const selectedId = ref('')
const decisions = ref({})
const notice = ref('Synthetic pre-review · decisions stay in this preview.')
const findings = computed(() => props.definition.findings)
const stateOf = (finding) => decisions.value[finding.id] || finding.status
const visible = computed(() => findings.value.filter((finding) =>
  (severity.value === 'All' || finding.severity === severity.value) &&
  (status.value === 'All' || stateOf(finding) === status.value) &&
  `${finding.title} ${finding.file} ${finding.category}`.toLowerCase().includes(query.value.trim().toLowerCase()),
))
const selected = computed(() => visible.value.find((finding) => finding.id === selectedId.value) || null)
const openCount = computed(() => findings.value.filter((finding) => stateOf(finding) === 'Open').length)
const openCountDisplay = useMgTweenedNumber(openCount)
const matchCount = computed(() => visible.value.length)
const matchCountDisplay = useMgTweenedNumber(matchCount)
watch(visible, (items) => {
  if (!items.some((finding) => finding.id === selectedId.value)) selectedId.value = items[0]?.id || ''
}, { immediate: true })
watch(() => props.definition, () => {
  decisions.value = {}
  selectedId.value = ''
  notice.value = 'Definition updated. Preview decisions cleared.'
})
function triage(nextStatus) {
  if (!selected.value) return
  const { id: findingId, title } = selected.value
  decisions.value = { ...decisions.value, [findingId]: nextStatus }
  notice.value = `${title}: ${nextStatus}. Local preview only.`
  emit('triage', { findingId, status: nextStatus })
  if (status.value !== 'All' && status.value !== nextStatus) {
    nextTick(() => statusControl.value?.focus())
  }
}
function inspect() {
  if (!selected.value) return
  const { id: findingId, file, line } = selected.value
  notice.value = `Requested diff context for ${file}:${line}. Connect the inspect event to your diff viewer.`
  emit('inspect', { findingId, file, line })
}
function resetFilters() {
  severity.value = 'All'
  status.value = 'All'
  query.value = ''
}
</script>

<template>
  <section ref="root" class="mg-af" aria-label="Agent findings">
    <header class="mg-af__header">
      <div>
        <p class="mg-af__eyebrow">Relay · GitHub / Pre-review</p>
        <h3>Agent findings</h3>
        <p>{{ definition.review.title }}</p>
        <p class="mg-af__context">{{ definition.review.repository }} · #{{ definition.review.pullRequest }} · {{ definition.review.headSha }}</p>
      </div>
      <div class="mg-af__summary"><strong>{{ openCountDisplay }}</strong><span>open / {{ findings.length }} findings</span></div>
    </header>
    <div class="mg-af__provenance"><span>✓ Scan complete</span><span>{{ definition.review.agent }} · {{ definition.review.scope }}</span></div>
    <div class="mg-af__toolbar">
      <label>Search findings<input v-model="query" type="search" placeholder="Title, file, or category" @keydown.esc="query = ''" /></label>
      <label>Severity<select v-model="severity" aria-label="Severity"><option>All</option><option>High</option><option>Medium</option><option>Low</option></select></label>
      <label>Status<select ref="statusControl" v-model="status" aria-label="Status"><option>All</option><option>Open</option><option>Acknowledged</option><option>Dismissed</option></select></label>
    </div>
    <p class="mg-af__result" role="status">{{ matchCountDisplay }} matching findings · {{ openCountDisplay }} open in this review</p>
    <div v-if="visible.length" class="mg-af__layout">
      <ul class="mg-af__list" aria-label="Findings to inspect">
        <li v-for="finding in visible" :key="finding.id">
          <button type="button" class="mg-af__finding" :aria-pressed="selectedId === finding.id" @click="selectedId = finding.id">
            <span class="mg-af__row"><span class="mg-af__severity" :data-severity="finding.severity">{{ finding.severity }}</span><span>{{ stateOf(finding) }}</span></span>
            <strong>{{ finding.title }}</strong>
            <span class="mg-af__path">{{ finding.file }}:{{ finding.line }}</span>
            <span class="mg-af__row"><span>{{ finding.category }}</span><span>{{ finding.confidence }}% confidence</span></span>
          </button>
        </li>
      </ul>
      <section v-if="selected" class="mg-af__detail" aria-label="Selected finding">
        <p class="mg-af__eyebrow">{{ selected.category }} · {{ stateOf(selected) }}</p>
        <h4>{{ selected.title }}</h4>
        <p>{{ selected.summary }}</p>
        <button type="button" class="mg-af__location" @click="inspect">Inspect {{ selected.file }}:{{ selected.line }} ↗</button>
        <h5>Evidence</h5>
        <pre><code>{{ selected.evidence }}</code></pre>
        <p class="mg-af__reason">{{ selected.reason }}</p>
        <h5>Suggested next patch</h5>
        <p>{{ selected.suggestion }}</p>
        <p class="mg-af__caution">Agent suggestion · verify against the diff before human review.</p>
        <div class="mg-af__actions">
          <button type="button" :disabled="stateOf(selected) === 'Acknowledged'" @click="triage('Acknowledged')">Acknowledge</button>
          <button type="button" :disabled="stateOf(selected) === 'Dismissed'" @click="triage('Dismissed')">Dismiss</button>
          <button type="button" :disabled="stateOf(selected) === 'Open'" @click="triage('Open')">Reopen</button>
        </div>
      </section>
    </div>
    <div v-else class="mg-af__empty">
      <h4>{{ findings.length ? 'No findings match these filters' : 'No findings in this scan' }}</h4>
      <p>{{ findings.length ? 'Try another severity, status, or search term.' : 'A quiet scan does not replace human review.' }}</p>
      <button type="button" @click="resetFilters">Reset filters</button>
    </div>
    <p class="mg-af__notice" role="status" aria-live="polite">{{ notice }}</p>
  </section>
</template>
