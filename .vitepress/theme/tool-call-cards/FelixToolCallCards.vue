<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref} from 'vue'
import definition from './tool-call-cards.json'

const props = defineProps({ definition: { type: Object, default: () => definition } })
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['retry'])
const filter = ref('All')
const showTimings = ref(true)
const showSources = ref(true)
const filters = ['All', 'Active', 'Failed']
const calls = computed(() => props.definition.groups.flatMap((group) => group.calls))
const completed = computed(() => calls.value.filter((call) => call.status === 'success').length)
const active = computed(() => calls.value.filter((call) => ['running', 'queued'].includes(call.status)).length)
const failed = computed(() => calls.value.filter((call) => call.status === 'failed').length)
const groups = computed(() => props.definition.groups.map((group) => ({
  ...group,
  calls: group.calls.filter((call) => filter.value === 'All'
    || (filter.value === 'Active' && ['running', 'queued'].includes(call.status))
    || (filter.value === 'Failed' && call.status === 'failed')),
})).filter((group) => group.calls.length))
const labels = { queued: 'Queued', running: 'Running', success: 'Completed', failed: 'Failed' }
function latency(call) {
  if (call.status === 'queued') return 'Not started'
  if (call.latencyMs === null) return 'Timing unavailable'
  return `${call.latencyMs.toLocaleString('en-US')} ms${call.status === 'running' ? ' elapsed' : ''}`
}
</script>

<template>
  <section ref="root" class="mg-tcc" aria-label="Tool call activity">
    <header class="mg-tcc__header">
      <div>
        <p class="mg-tcc__eyebrow">Relay · AI / Sessions</p>
        <h3>{{ definition.meta.title }}</h3>
        <p>{{ definition.meta.subtitle }}</p>
        <span class="mg-tcc__context">{{ definition.session.label }} · {{ definition.session.worktree }}</span>
      </div>
      <span class="mg-tcc__badge">Synthetic · read-only</span>
    </header>

    <div class="mg-tcc__progress">
      <span class="mg-tcc__pulse" :class="{ 'is-running': active > 0 }" aria-hidden="true"></span>
      <p role="status" aria-live="polite" aria-atomic="true">{{ completed }} of {{ calls.length }} completed · {{ active }} active · {{ failed }} failed</p>
      <progress :value="completed" :max="calls.length || 1" aria-label="Completed tool calls"></progress>
    </div>

    <div class="mg-tcc__toolbar">
      <div class="mg-tcc__filters" role="group" aria-label="Filter tool calls">
        <button v-for="item in filters" :key="item" type="button" :aria-pressed="filter === item" @click="filter = item">{{ item }}</button>
      </div>
      <div class="mg-tcc__filters" role="group" aria-label="Call display options">
        <button type="button" :aria-pressed="showTimings" @click="showTimings = !showTimings">Timings</button>
        <button type="button" :aria-pressed="showSources" @click="showSources = !showSources">Sources</button>
      </div>
    </div>

    <div class="mg-tcc__groups">
      <section v-for="group in groups" :key="group.id" class="mg-tcc__group" :aria-label="group.title">
        <header class="mg-tcc__group-header"><h4>{{ group.title }}</h4><span>{{ group.calls.length }} {{ group.calls.length === 1 ? 'call' : 'calls' }}</span></header>
        <details v-for="call in group.calls" :key="call.id" class="mg-tcc__call" :data-status="call.status">
          <summary>
            <span class="mg-tcc__chevron" aria-hidden="true">›</span>
            <span class="mg-tcc__call-name"><strong>{{ call.name }}</strong><small>{{ call.description }}</small></span>
            <span class="mg-tcc__status">{{ labels[call.status] }}</span>
            <span v-if="showTimings" class="mg-tcc__latency">{{ latency(call) }}</span>
          </summary>
          <div class="mg-tcc__detail">
            <p v-if="showSources" class="mg-tcc__source">Source · {{ call.source.provider }} / {{ call.source.context }}</p>
            <dl><dt>Input</dt><dd><code>{{ call.input }}</code></dd><dt>Result</dt><dd>{{ call.output }}</dd></dl>
            <button v-if="call.status === 'failed'" type="button" :aria-label="`Retry ${call.name}`" @click="emit('retry', { callId: call.id, groupId: group.id })">Retry call</button>
          </div>
        </details>
      </section>
      <p v-if="!groups.length" class="mg-tcc__empty" role="status">No {{ filter.toLowerCase() }} calls in this turn.</p>
    </div>
    <p class="mg-tcc__footnote">{{ definition.footerNote }}</p>
  </section>
</template>
