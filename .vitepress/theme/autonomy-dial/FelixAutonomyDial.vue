<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, useId, watch} from 'vue'
import autonomyDialDef from './autonomy-dial.json'

const props = defineProps({
  definition: { type: Object, default: () => autonomyDialDef },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['apply'])
const instanceId = useId()
const selectedId = ref('dry-run')
const appliedId = ref('dry-run')
const acknowledged = ref(false)
const notice = ref('Preview only. No commands, reviews, or writes are sent to Relay.')

// Replacing run context always returns the preview to the non-writing mode.
watch(() => props.definition, () => {
  selectedId.value = 'dry-run'
  appliedId.value = 'dry-run'
  acknowledged.value = false
  notice.value = 'Preview only. No commands, reviews, or writes are sent to Relay.'
})
const selected = computed(() => props.definition.modes.find((mode) => mode.id === selectedId.value))
const applied = computed(() => props.definition.modes.find((mode) => mode.id === appliedId.value))
const blockers = computed(() => props.definition.guardrails.filter((rule) => !rule.passed))
const pending = computed(() => selectedId.value !== appliedId.value)
const canApply = computed(() => pending.value && (
  selectedId.value !== 'live' || (acknowledged.value && blockers.value.length === 0)
))

function selectMode(id) {
  if (!props.definition.modes.some((mode) => mode.id === id)) return
  selectedId.value = id
  acknowledged.value = false
  notice.value = `${selected.value.label} selected. Apply to update the preview policy.`
}
function discard() {
  selectedId.value = appliedId.value
  acknowledged.value = false
  notice.value = 'Unapplied selection discarded.'
}
function applyMode() {
  if (!canApply.value) return
  const previousMode = appliedId.value
  appliedId.value = selectedId.value
  notice.value = `${applied.value.label} applied to this synthetic run. No external actions were executed.`
  emit('apply', {
    runId: props.definition.run.id,
    previousMode,
    mode: appliedId.value,
    acknowledged: appliedId.value === 'live' && acknowledged.value,
  })
  acknowledged.value = false
}
</script>

<template>
  <section ref="root" class="mg-ad" aria-label="PR Auto-Pilot autonomy dial">
    <header class="mg-ad__header">
      <div>
        <p class="mg-ad__eyebrow">Relay · Agents / PR Auto-Pilot</p>
        <h3>Autonomy dial</h3>
        <p>Set how far automation can go for this run.</p>
      </div>
      <span class="mg-ad__badge">Synthetic preview</span>
    </header>

    <div class="mg-ad__context">
      <div><strong>{{ definition.run.repository }} · PR #{{ definition.run.pr }}</strong><p>{{ definition.run.title }}</p></div>
      <span>Applied: <strong>{{ applied.label }}</strong></span>
    </div>

    <div class="mg-ad__layout">
      <div class="mg-ad__panel">
        <fieldset class="mg-ad__modes">
          <legend>Autonomy for this run</legend>
          <label v-for="(mode, index) in definition.modes" :key="mode.id" class="mg-ad__mode" :class="{ 'is-selected': selectedId === mode.id }">
            <input type="radio" :name="`${instanceId}-mode`" :value="mode.id" :checked="selectedId === mode.id" @change="selectMode(mode.id)" />
            <span class="mg-ad__step" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
            <span><strong>{{ mode.label }}</strong><small>{{ mode.tagline }}</small></span>
          </label>
        </fieldset>
        <div class="mg-ad__scope">
          <p class="mg-ad__eyebrow">Run scope</p>
          <code>{{ definition.run.worktree }}</code>
          <p>{{ definition.run.rulesEnabled }} rules enabled · {{ definition.run.checks }} checks passing</p>
        </div>
      </div>

      <div class="mg-ad__panel mg-ad__policy">
        <p class="mg-ad__eyebrow">{{ pending ? 'Proposed policy' : 'Current policy' }}</p>
        <h4>{{ selected.label }}</h4>
        <p>{{ selected.summary }}</p>
        <ul class="mg-ad__permissions" aria-label="Action permissions">
          <li v-for="action in selected.actions" :key="action.label"><span>{{ action.label }}</span><strong>{{ action.policy }}</strong></li>
        </ul>
        <p class="mg-ad__warning">{{ selected.warning }}</p>
        <label v-if="selectedId === 'live'" class="mg-ad__ack">
          <input v-model="acknowledged" type="checkbox" />
          <span>I understand that Live can execute enabled rules after safeguards pass.</span>
        </label>
        <p v-if="selectedId === 'live' && blockers.length" class="mg-ad__blocked" role="status">
          Live blocked: {{ blockers.map((rule) => rule.label).join(', ') }}.
        </p>
        <div class="mg-ad__actions">
          <button type="button" class="mg-ad__primary" :disabled="!canApply" @click="applyMode">Apply {{ selected.label }}</button>
          <button type="button" :disabled="!pending" @click="discard">Discard selection</button>
        </div>
        <p class="mg-ad__hint">{{ pending ? 'Selection is not applied yet.' : 'This policy applies only to the synthetic run shown above.' }}</p>
      </div>
    </div>

    <section class="mg-ad__guardrails" aria-label="Live safeguards">
      <div class="mg-ad__guardrail-title"><h4>Guardrails stay on</h4><span>{{ definition.guardrails.filter((rule) => rule.passed).length }} / {{ definition.guardrails.length }} ready</span></div>
      <ul><li v-for="rule in definition.guardrails" :key="rule.id"><strong>{{ rule.passed ? 'Ready' : 'Blocked' }} · {{ rule.label }}</strong><p>{{ rule.detail }}</p></li></ul>
    </section>
    <p class="mg-ad__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
  </section>
</template>
