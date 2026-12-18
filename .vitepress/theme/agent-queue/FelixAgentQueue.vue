<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, watch} from 'vue'
import queueDefinition from './agent-queue.json'

const props = defineProps({
  definition: { type: Object, default: () => queueDefinition },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['change'])
const jobs = ref([])
const concurrency = ref(1)
const paused = ref(false)
const filter = ref('queued')
const notice = ref('Synthetic Relay state. Controls only affect this preview.')
const pauseButton = ref(null)
const filterGroup = ref(null)
const filters = ['queued', 'blocked', 'completed']
const running = computed(() => jobs.value.filter(job => job.status === 'running'))
const queued = computed(() => jobs.value.filter(job => job.status === 'queued'))
const blocked = computed(() => jobs.value.filter(job => job.status === 'blocked'))
const visibleJobs = computed(() => jobs.value.filter(job => job.status === filter.value))
const slots = computed(() => Array.from({ length: concurrency.value }, (_, index) => ({
  number: index + 1,
  job: running.value.find(job => job.slot === index + 1),
})))
const canDispatch = computed(() => !paused.value && queued.value.length > 0 && running.value.length < concurrency.value)

function reset() {
  jobs.value = props.definition.queue.jobs.map(job => ({ ...job }))
  concurrency.value = props.definition.queue.concurrency
  paused.value = props.definition.queue.paused
  filter.value = 'queued'
  notice.value = 'Synthetic Relay state. Controls only affect this preview.'
}
watch(() => props.definition, reset, { immediate: true, deep: true })

function publish(action, jobId = null) {
  emit('change', {
    action, jobId, paused: paused.value, concurrency: concurrency.value,
    jobs: jobs.value.map(job => ({ ...job })),
  })
}
function dispatch() {
  if (!canDispatch.value) return
  const job = queued.value[0]
  job.slot = slots.value.find(slot => !slot.job).number
  job.status = 'running'
  notice.value = `Started ${job.title} in Auto-Worker ${job.slot}.`
  publish('dispatch', job.id)
}
function complete(id) {
  const job = running.value.find(job => job.id === id)
  if (!job) return
  job.status = 'completed'
  job.slot = null
  notice.value = `Completed ${job.title}. Slot released; dispatch the next FIFO job when ready.`
  publish('complete', id)
  nextTick(() => pauseButton.value?.focus())
}
function retry(id) {
  const index = jobs.value.findIndex(job => job.id === id && job.status === 'blocked')
  if (index < 0) return
  const [job] = jobs.value.splice(index, 1)
  job.status = 'queued'
  job.reason = undefined
  jobs.value.push(job)
  notice.value = `${job.title} returned to the FIFO tail. Existing queued work keeps its place.`
  publish('retry', id)
  nextTick(() => filterGroup.value?.querySelector('button[aria-pressed="true"]')?.focus())
}
function togglePause() {
  paused.value = !paused.value
  notice.value = paused.value ? 'Dispatch paused. Running workers can still complete.' : 'Dispatch resumed. Start the next job when ready.'
  publish('pause')
}
function setConcurrency(event) {
  const value = Number(event.target.value)
  // Never hide an occupied slot when reducing capacity.
  const highestOccupied = Math.max(1, ...running.value.map(job => job.slot))
  if (!Number.isInteger(value) || value < highestOccupied || value > props.definition.queue.maxConcurrency) {
    event.target.value = concurrency.value
    return
  }
  concurrency.value = value
  notice.value = `Concurrency set to ${value} Auto-Worker slots.`
  publish('concurrency')
}
function resetPreview() {
  reset()
  notice.value = 'Preview reset to the original Relay fixture.'
  publish('reset')
}
</script>

<template>
  <section ref="root" class="mg-aq" :data-theme="theme" aria-label="Agent queue">
    <header class="mg-aq__header">
      <div>
        <p class="mg-aq__eyebrow">Relay / AI / Queue</p>
        <h3>{{ definition.queue.title }}</h3>
        <p>{{ definition.queue.subtitle }}</p>
      </div>
      <span class="mg-aq__badge">{{ paused ? 'Dispatch paused' : 'Ready to dispatch' }}</span>
    </header>

    <dl class="mg-aq__metrics">
      <div><dt>Queued</dt><dd>{{ queued.length }} <small>FIFO order</small></dd></div>
      <div><dt>Running</dt><dd>{{ running.length }} <small>Auto-Workers</small></dd></div>
      <div><dt>Blocked</dt><dd>{{ blocked.length }} <small>needs attention</small></dd></div>
      <div><dt>Slots</dt><dd>{{ concurrency - running.length }}/{{ concurrency }} <small>available</small></dd></div>
    </dl>

    <div class="mg-aq__toolbar" aria-label="Queue controls">
      <button type="button" class="mg-aq__primary" :disabled="!canDispatch" @click="dispatch">Dispatch next</button>
      <button ref="pauseButton" type="button" :aria-pressed="paused" @click="togglePause">{{ paused ? 'Resume dispatch' : 'Pause dispatch' }}</button>
      <label>Concurrency
        <select :value="concurrency" @change="setConcurrency">
          <option v-for="count in definition.queue.maxConcurrency" :key="count" :value="count"
            :disabled="running.some(job => job.slot > count)">{{ count }} slots</option>
        </select>
      </label>
      <button type="button" @click="resetPreview">Reset preview</button>
    </div>

    <div class="mg-aq__layout">
      <section class="mg-aq__panel" aria-label="FIFO backlog">
        <div class="mg-aq__panel-heading"><h4>Maestro FIFO</h4><span>Oldest ready work first</span></div>
        <div ref="filterGroup" class="mg-aq__filters" role="group" aria-label="Job status filters">
          <button v-for="item in filters" :key="item" type="button" :aria-pressed="filter === item" @click="filter = item">
            {{ item }} ({{ jobs.filter(job => job.status === item).length }})
          </button>
        </div>
        <ol v-if="visibleJobs.length" class="mg-aq__jobs" :aria-label="`${filter} jobs`">
          <li v-for="(job, index) in visibleJobs" :key="job.id" class="mg-aq__job">
            <span class="mg-aq__position">{{ filter === 'queued' ? String(index + 1).padStart(2, '0') : '—' }}</span>
            <div class="mg-aq__job-body">
              <small>{{ job.project }} · {{ job.kind }}</small>
              <strong>{{ job.title }}</strong>
              <p>{{ job.reference }}</p>
              <span class="mg-aq__badge">{{ job.status }}</span>
              <p v-if="job.reason">{{ job.reason }}</p>
              <button v-if="job.status === 'blocked'" type="button" :aria-label="`Retry ${job.title}`" @click="retry(job.id)">Retry at FIFO tail</button>
            </div>
          </li>
        </ol>
        <p v-else class="mg-aq__empty">No {{ filter }} jobs. {{ filter === 'queued' ? 'All ready work has been claimed.' : 'Choose another status to inspect the queue.' }}</p>
      </section>

      <section class="mg-aq__panel" aria-label="Active Auto-Worker slots">
        <div class="mg-aq__panel-heading"><h4>Auto-Workers</h4><span>{{ running.length }}/{{ concurrency }} occupied</span></div>
        <div v-for="slot in slots" :key="slot.number" class="mg-aq__slot" :class="{ 'is-running': slot.job }">
          <div class="mg-aq__slot-heading"><strong>Auto-Worker {{ slot.number }}</strong><span class="mg-aq__badge">{{ slot.job ? 'Running' : 'Available' }}</span></div>
          <template v-if="slot.job">
            <p>{{ slot.job.title }}</p>
            <small>{{ slot.job.reference }} · {{ slot.job.kind }}</small>
            <button type="button" :aria-label="`Complete ${slot.job.title}`" @click="complete(slot.job.id)">Complete job</button>
          </template>
          <p v-else>{{ paused ? 'Waiting for dispatch to resume.' : 'Ready for the next FIFO job.' }}</p>
        </div>
      </section>
    </div>
    <p class="mg-aq__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
    <p class="mg-aq__footnote">Manual simulation · no background dispatch or external requests. Blocked work stays outside the ready FIFO until retried.</p>
  </section>
</template>
