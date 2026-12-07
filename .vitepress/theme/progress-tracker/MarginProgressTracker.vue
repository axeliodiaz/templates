<script setup>
import { useMarginExampleMotion, useMgTweenedNumber } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import progressTrackerDef from './progress-tracker.json'

const props = defineProps({
  definition: { type: Object, default: () => progressTrackerDef },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['check', 'complete', 'reset'])
const checks = ref([])
const selectedId = ref('')
const notice = ref('Synthetic environment. Checks never run commands or change your machine.')

function seed() {
  checks.value = props.definition.environment.checks.map(check => ({ ...check }))
  selectedId.value = checks.value.find(check => check.status === 'blocked')?.id || checks.value[0]?.id || ''
}
watch(() => props.definition, seed, { immediate: true, deep: true })
const selected = computed(() => checks.value.find(check => check.id === selectedId.value))
const readyCount = computed(() => checks.value.filter(check => check.status === 'ready').length)
const blockedCount = computed(() => checks.value.filter(check => check.status === 'blocked').length)
const allReady = computed(() => checks.value.length > 0 && readyCount.value === checks.value.length)
const percent = computed(() => checks.value.length ? Math.round(readyCount.value / checks.value.length * 100) : 0)
const percentDisplay = useMgTweenedNumber(percent, (n) => `${Math.round(n)}%`)

function completeIfReady(wasReady) {
  if (!wasReady && allReady.value) emit('complete', { environmentId: props.definition.environment.id, readyCount: readyCount.value })
}
function runChecks() {
  const wasReady = allReady.value
  checks.value.forEach(check => { if (check.status === 'pending') check.status = check.result })
  notice.value = `Demo checks finished. ${readyCount.value} ready, ${blockedCount.value} blocked.`
  emit('check', { source: 'all', checks: checks.value.map(check => ({ id: check.id, status: check.status })) })
  completeIfReady(wasReady)
}
function repair() {
  if (!selected.value || selected.value.status === 'ready') return
  const wasReady = allReady.value
  const check = selected.value
  check.status = 'ready'
  notice.value = `${check.label} is ready in this demo. No local changes were made.`
  emit('check', { source: 'repair', checks: [{ id: check.id, status: check.status }] })
  completeIfReady(wasReady)
}
function reset() {
  seed()
  notice.value = 'Demo reset to the original environment snapshot.'
  emit('reset', { environmentId: props.definition.environment.id })
}
</script>

<template>
  <section ref="root" class="mg-pt" :data-theme="theme" aria-label="Environment health setup guide">
    <header class="mg-pt__header">
      <div>
        <p class="mg-pt__eyebrow">Relay · Settings / Environment health</p>
        <h3>{{ definition.environment.title }}</h3>
        <p class="mg-pt__muted">{{ definition.environment.subtitle }}</p>
      </div>
      <span class="mg-pt__badge">{{ allReady ? 'Environment ready' : 'Setup needed' }}</span>
    </header>
    <div class="mg-pt__summary">
      <div class="mg-pt__summary-line"><strong>{{ readyCount }} / {{ checks.length }} ready</strong><span>{{ percentDisplay }}</span></div>
      <progress :value="readyCount" :max="checks.length || 1" aria-label="Environment readiness">{{ percent }}%</progress>
      <p class="mg-pt__muted">{{ blockedCount }} blocked · {{ checks.length - readyCount - blockedCount }} awaiting check</p>
    </div>
    <div v-if="checks.length" class="mg-pt__layout">
      <ol class="mg-pt__steps" aria-label="Environment prerequisites">
        <li v-for="(check, index) in checks" :key="check.id">
          <button type="button" class="mg-pt__step" :aria-pressed="selectedId === check.id" @click="selectedId = check.id">
            <span class="mg-pt__number" aria-hidden="true">{{ check.status === 'ready' ? '✓' : index + 1 }}</span>
            <span class="mg-pt__step-copy"><strong>{{ check.label }}</strong><small>{{ check.tool }}</small></span>
            <span class="mg-pt__status" :data-status="check.status">{{ check.status }}</span>
          </button>
        </li>
      </ol>
      <section v-if="selected" class="mg-pt__detail" aria-label="Selected prerequisite">
        <p class="mg-pt__eyebrow">Setup guide · {{ selected.status }}</p>
        <h4>{{ selected.label }}</h4>
        <p>{{ selected.detail }}</p>
        <div class="mg-pt__instruction"><strong>Next step</strong><p>{{ selected.status === 'ready' ? selected.readyDetail : selected.instruction }}</p></div>
        <p class="mg-pt__muted">Used by {{ selected.usedBy }}</p>
        <button type="button" class="mg-pt__button mg-pt__button--primary" :disabled="selected.status === 'ready'" @click="repair">
          {{ selected.status === 'ready' ? 'Verified in demo' : 'Simulate fix & verify' }}
        </button>
      </section>
    </div>
    <p v-else class="mg-pt__empty">No prerequisites configured. Add environment.checks to begin.</p>
    <div class="mg-pt__outcome">
      <strong>{{ allReady ? 'Ready for the next run' : 'Before your next run' }}</strong>
      <p>{{ allReady ? 'All prerequisites are ready in this synthetic snapshot.' : 'Resolve blocked prerequisites before enabling their dependent workflows.' }}</p>
    </div>
    <footer class="mg-pt__actions">
      <button type="button" class="mg-pt__button" :disabled="!checks.length" @click="runChecks">Recheck environment</button>
      <button type="button" class="mg-pt__button" @click="reset">Reset demo</button>
      <span class="mg-pt__muted">Local preview only</span>
    </footer>
    <p class="mg-pt__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
  </section>
</template>
