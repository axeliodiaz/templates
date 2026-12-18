<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import fixture from './agent-observability.json'

const props = defineProps({ definition: { type: Object, default: () => fixture } })
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['select-span'])
const runId = ref('')
const phase = ref('All')
const view = ref('Trace waterfall')
const selectedId = ref('')
const runs = computed(() => props.definition.runs)
watch(runs, (next) => {
  if (!next.some(run => run.id === runId.value)) runId.value = next[0]?.id || ''
}, { immediate: true })
const run = computed(() => runs.value.find(item => item.id === runId.value))
watch(run, () => { phase.value = 'All' })
const phases = computed(() => [...new Set(run.value?.spans.map(span => span.phase) || [])])
const visibleSpans = computed(() => (run.value?.spans || []).filter(span => phase.value === 'All' || span.phase === phase.value))
watch(visibleSpans, (next) => {
  if (!next.some(span => span.id === selectedId.value)) selectedId.value = next[0]?.id || ''
}, { immediate: true })
const selected = computed(() => visibleSpans.value.find(span => span.id === selectedId.value))
const cost = computed(() => run.value?.spans.reduce((sum, span) => sum + span.costUsd, 0) || 0)
const tokens = computed(() => run.value?.spans.reduce((sum, span) => sum + span.tokens, 0) || 0)
const splits = computed(() => phases.value.map(name => ({
  name,
  duration: run.value.spans.filter(span => span.phase === name).reduce((sum, span) => sum + span.durationMs, 0),
})))
const money = value => `$${value.toFixed(2)}`
const seconds = value => `${(value / 1000).toFixed(1)}s`
function geometry(span) {
  if (view.value === 'Cost waterfall') {
    const index = run.value.spans.indexOf(span)
    const before = run.value.spans.slice(0, index).reduce((sum, item) => sum + item.costUsd, 0)
    return { marginLeft: `${cost.value ? before / cost.value * 100 : 0}%`, width: `${cost.value ? span.costUsd / cost.value * 100 : 0}%` }
  }
  return { marginLeft: `${span.startMs / run.value.durationMs * 100}%`, width: `${span.durationMs / run.value.durationMs * 100}%` }
}
function selectSpan(span) {
  selectedId.value = span.id
  emit('select-span', { runId: run.value.id, spanId: span.id })
}
</script>

<template>
  <section ref="root" class="mg-ao" aria-label="Agent observability">
    <header class="mg-ao__header">
      <div><p class="mg-ao__eyebrow">Relay · Observability</p><h3>Where did this run spend its time?</h3><p>Trace every step from context to verification.</p></div>
      <span class="mg-ao__badge">Synthetic demo · Hoy</span>
    </header>
    <div class="mg-ao__controls">
      <label>Session<select v-model="runId"><option v-for="item in runs" :key="item.id" :value="item.id">{{ item.title }}</option></select></label>
      <label>Phase<select v-model="phase"><option>All</option><option v-for="name in phases" :key="name">{{ name }}</option></select></label>
      <div class="mg-ao__views" role="group" aria-label="Waterfall metric">
        <button v-for="mode in ['Trace waterfall', 'Cost waterfall']" :key="mode" type="button" :aria-pressed="view === mode" @click="view = mode">{{ mode }}</button>
      </div>
    </div>
    <template v-if="run">
      <div class="mg-ao__run"><strong>{{ run.title }}</strong><span>{{ run.id }} · {{ run.status }}</span><p>{{ run.context }}</p></div>
      <dl class="mg-ao__metrics">
        <div><dt>Run time</dt><dd>{{ seconds(run.durationMs) }}</dd></div>
        <div><dt>Total cost</dt><dd>{{ money(cost) }}</dd></div>
        <div><dt>Tokens</dt><dd>{{ tokens.toLocaleString('en-US') }}</dd></div>
        <div><dt>Spans</dt><dd>{{ run.spans.length }}</dd></div>
      </dl>
      <section class="mg-ao__split" aria-label="Time split">
        <h4>Time split</h4>
        <div class="mg-ao__splitbar" aria-hidden="true"><span v-for="(slice, index) in splits" :key="slice.name" :data-tone="index % 3" :style="{ width: `${slice.duration / run.durationMs * 100}%` }"></span></div>
        <ul><li v-for="slice in splits" :key="slice.name">{{ slice.name }} <strong>{{ Math.round(slice.duration / run.durationMs * 100) }}% · {{ seconds(slice.duration) }}</strong></li></ul>
      </section>
      <div class="mg-ao__layout">
        <section class="mg-ao__waterfall" :aria-label="view">
          <div class="mg-ao__axis"><h4>{{ view }}</h4><span>0 → {{ view === 'Cost waterfall' ? money(cost) : seconds(run.durationMs) }}</span></div>
          <p class="mg-ao__hint">{{ view === 'Cost waterfall' ? 'Cumulative USD · original trace order' : 'Elapsed seconds · run-relative offsets' }} · full-run scale</p>
          <button v-for="span in visibleSpans" :key="span.id" class="mg-ao__span" type="button" :aria-pressed="selectedId === span.id" @click="selectSpan(span)">
            <span class="mg-ao__row"><strong>{{ span.name }}</strong><span>{{ view === 'Cost waterfall' ? money(span.costUsd) : seconds(span.durationMs) }} · {{ span.status }}</span></span>
            <span class="mg-ao__track" aria-hidden="true"><span class="mg-ao__bar" :data-tone="phases.indexOf(span.phase) % 3" :style="geometry(span)"></span></span>
            <small>{{ span.phase }} · {{ span.kind }}</small>
          </button>
          <p v-if="!visibleSpans.length">No spans in this phase.</p>
        </section>
        <aside class="mg-ao__detail" aria-label="Span details">
          <template v-if="selected">
            <p class="mg-ao__eyebrow">Selected span</p><h4>{{ selected.name }}</h4><p>{{ selected.detail }}</p>
            <dl><dt>Status</dt><dd>{{ selected.status }}</dd><dt>Started at</dt><dd>+{{ seconds(selected.startMs) }}</dd><dt>Duration</dt><dd>{{ seconds(selected.durationMs) }}</dd><dt>Cost</dt><dd>{{ money(selected.costUsd) }}</dd><dt>Tokens</dt><dd>{{ selected.tokens.toLocaleString('en-US') }}</dd></dl>
          </template>
          <p v-else>Select a run with recorded spans to inspect details.</p>
        </aside>
      </div>
    </template>
    <p v-else>No recorded runs. Supply definition.runs to inspect a session.</p>
    <p class="mg-ao__notice" role="status" aria-live="polite">{{ run ? `${visibleSpans.length} spans shown. ${selected ? 'Selected: ' + selected.name + '.' : 'No span selected.'}` : 'No run selected.' }}</p>
    <footer>Preview only. Synthetic Relay sessions; no telemetry is fetched. Totals always cover the full run.</footer>
  </section>
</template>
