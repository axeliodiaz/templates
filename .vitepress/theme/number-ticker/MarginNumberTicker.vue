<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import defaultDefinition from './number-ticker.json'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['change'])
const index = ref(0)
const announcement = ref('')
const movement = ref({})
const snapshots = computed(() => props.definition.snapshots)
const current = computed(() => snapshots.value[index.value])
const previous = computed(() => snapshots.value[Math.max(0, index.value - 1)])
const metrics = computed(() => props.definition.metrics)
const format = (value) => new Intl.NumberFormat('en-US').format(value)
const delta = (id) => current.value.values[id] - previous.value.values[id]
const direction = (id) => movement.value[id] || 'steady'
const deltaLabel = (id) => {
  const value = delta(id)
  return value === 0 ? 'No change' : `${value > 0 ? '+' : '−'}${format(Math.abs(value))} vs previous snapshot`
}
// Align digits from the units column, so crossing 99 → 100 preserves place value.
const digits = (value) => [...format(value)].reverse().map((char, place) => ({ char, place })).reverse()

function select(nextIndex) {
  if (nextIndex < 0 || nextIndex >= snapshots.value.length || nextIndex === index.value) return
  // Motion follows the actual navigation; deltas still describe chronological changes.
  movement.value = Object.fromEntries(metrics.value.map(({ id }) => {
    const change = snapshots.value[nextIndex].values[id] - current.value.values[id]
    return [id, change > 0 ? 'up' : change < 0 ? 'down' : 'steady']
  }))
  index.value = nextIndex
  const snapshot = current.value
  announcement.value = `${snapshot.label}. ${metrics.value.map((metric) => `${metric.label}: ${format(snapshot.values[metric.id])}${metric.capacity ? ` of ${metric.capacity}` : ''}, ${deltaLabel(metric.id)}`).join('. ')}. ${snapshot.reason}`
  emit('change', { snapshotId: snapshot.id, index: nextIndex, values: { ...snapshot.values } })
}
watch(() => props.definition, () => {
  index.value = 0
  announcement.value = ''
  movement.value = {}
}, { deep: true })
</script>

<template>
  <section ref="root" class="mg-nt" aria-label="Relay Hoy number ticker">
    <header class="mg-nt__header">
      <div>
        <p class="mg-nt__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p class="mg-nt__subtitle">{{ definition.meta.subtitle }}</p>
      </div>
      <span class="mg-nt__badge">Synthetic data</span>
    </header>

    <template v-if="current">
      <div class="mg-nt__cards">
        <article v-for="metric in metrics" :key="metric.id" class="mg-nt__card" :data-direction="direction(metric.id)">
          <p class="mg-nt__label">{{ metric.label }}</p>
          <div class="mg-nt__value" :aria-label="`${format(current.values[metric.id])}${metric.capacity ? ` of ${metric.capacity}` : ''}`" role="img">
            <span class="mg-nt__digits" aria-hidden="true">
              <span v-for="digit in digits(current.values[metric.id])" :key="digit.place" class="mg-nt__digit">
                <Transition name="mg-nt-roll">
                  <span :key="digit.char">{{ digit.char }}</span>
                </Transition>
              </span>
              <span v-if="metric.capacity" class="mg-nt__capacity">/{{ metric.capacity }}</span>
            </span>
          </div>
          <p class="mg-nt__delta">{{ deltaLabel(metric.id) }}</p>
          <p class="mg-nt__detail">{{ metric.detail }}</p>
        </article>
      </div>
      <div class="mg-nt__context">
        <div><p class="mg-nt__eyebrow">Why it moved · {{ current.label }}</p><p>{{ current.reason }}</p></div>
        <span class="mg-nt__step">{{ index + 1 }} / {{ snapshots.length }}</span>
      </div>
      <div class="mg-nt__controls" role="group" aria-label="Snapshot controls">
        <button type="button" :disabled="index === 0" @click="select(index - 1)">Previous snapshot</button>
        <button type="button" class="mg-nt__primary" :disabled="index === snapshots.length - 1" @click="select(index + 1)">Next snapshot</button>
        <button type="button" :disabled="index === 0" @click="select(0)">Reset</button>
      </div>
      <p class="mg-nt__footnote">Manual playback · no live connection. Deltas compare with the previous snapshot; the first is the baseline.</p>
    </template>
    <p v-else class="mg-nt__empty">No snapshots available. Add a Hoy snapshot to show KPI values.</p>
    <p class="mg-nt__sr" role="status" aria-live="polite" aria-atomic="true">{{ announcement }}</p>
  </section>
</template>
