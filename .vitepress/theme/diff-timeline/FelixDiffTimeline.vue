<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import definition from './diff-timeline.json'

const props = defineProps({
  definition: { type: Object, default: () => definition },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['select', 'resolution-change'])
const filters = [ ['all', 'All events'], ['push', 'Pushes'], ['comment', 'Comments'], ['resolution', 'Resolutions'] ]
const filter = ref('all')
const selectedId = ref('')
const resolutions = ref({})
const notice = ref('Synthetic review history. Changes stay in this preview.')
const events = computed(() => props.definition.events)
const visibleEvents = computed(() => events.value.filter(event => filter.value === 'all' || event.kind === filter.value))
const selected = computed(() => visibleEvents.value.find(event => event.id === selectedId.value) || null)
const pushes = computed(() => events.value.filter(event => event.kind === 'push').length)
const openFindings = computed(() => events.value.filter(event => event.kind === 'comment' && !resolutions.value[event.id]).length)
const diffStats = computed(() => {
  const lines = selected.value?.files?.flatMap(file => file.lines) || []
  return { added: lines.filter(line => line.kind === 'add').length, removed: lines.filter(line => line.kind === 'remove').length }
})
watch(() => props.definition, (next) => {
  filter.value = 'all'
  selectedId.value = next.events.find(event => event.id === next.defaultEventId)?.id || next.events[0]?.id || ''
  resolutions.value = Object.fromEntries(next.events.filter(event => event.kind === 'resolution').map(event => [event.commentId, true]))
  notice.value = 'Synthetic review history. Changes stay in this preview.'
}, { immediate: true })
watch(visibleEvents, (next) => {
  if (!next.some(event => event.id === selectedId.value)) selectedId.value = next[0]?.id || ''
}, { flush: 'sync' })
function selectEvent(event) {
  selectedId.value = event.id
  notice.value = `Selected ${event.title} at ${event.commit}.`
  emit('select', { eventId: event.id, commit: event.commit })
}
function moveSelection(event, index) {
  const last = visibleEvents.value.length - 1
  const targets = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }
  if (!(event.key in targets)) return
  event.preventDefault()
  const target = targets[event.key]
  selectEvent(visibleEvents.value[target])
  event.currentTarget.closest('ol').querySelectorAll('button')[target]?.focus()
}
function toggleResolution() {
  if (selected.value?.kind !== 'comment') return
  const eventId = selected.value.id
  const resolved = !resolutions.value[eventId]
  resolutions.value = { ...resolutions.value, [eventId]: resolved }
  notice.value = `${selected.value.title}: ${resolved ? 'resolved' : 'reopened'} locally.`
  emit('resolution-change', { eventId, resolved })
}
</script>

<template>
  <section ref="root" class="mg-dt" :data-theme="theme" aria-label="Diff timeline">
    <header class="mg-dt__header">
      <div>
        <p class="mg-dt__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p>{{ definition.meta.subtitle }}</p>
      </div>
      <span class="mg-dt__badge">PR #{{ definition.meta.pr }} · Synthetic</span>
    </header>
    <div class="mg-dt__pr">
      <strong>{{ definition.meta.prTitle }}</strong>
      <p>{{ definition.meta.repo }} · <code>{{ definition.meta.branch }}</code> → <code>{{ definition.meta.base }}</code></p>
      <div class="mg-dt__metrics" aria-label="Current review summary">
        <span><strong>{{ pushes }}</strong> pushes</span>
        <span><strong>{{ events.filter(event => event.kind === 'comment').length }}</strong> comments</span>
        <span><strong>{{ openFindings }}</strong> open findings · current preview</span>
      </div>
    </div>
    <div class="mg-dt__filters" role="group" aria-label="Filter timeline events">
      <button v-for="[value, label] in filters" :key="value" type="button" :aria-pressed="filter === value" @click="filter = value">{{ label }}</button>
    </div>
    <div class="mg-dt__layout">
      <nav class="mg-dt__history" aria-label="Review checkpoints">
        <p class="mg-dt__eyebrow">{{ definition.meta.day }} · {{ visibleEvents.length }} events</p>
        <ol v-if="visibleEvents.length">
          <li v-for="(event, index) in visibleEvents" :key="event.id">
            <button type="button" class="mg-dt__event" :aria-pressed="selectedId === event.id" @click="selectEvent(event)" @keydown="moveSelection($event, index)">
              <span class="mg-dt__event-meta"><span>{{ event.kind }}</span><time :datetime="event.datetime">{{ event.time }} UTC</time></span>
              <strong>{{ event.title }}</strong>
              <span class="mg-dt__event-meta">{{ event.actor }} · {{ event.commit }}</span>
              <span v-if="event.kind === 'comment'" class="mg-dt__state">{{ resolutions[event.id] ? 'Resolved' : 'Open finding' }}</span>
            </button>
          </li>
        </ol>
        <p v-else class="mg-dt__empty">No events in this view. Choose another filter or provide review history.</p>
      </nav>
      <section v-if="selected" class="mg-dt__detail" aria-label="Selected event details">
        <div class="mg-dt__detail-head">
          <p class="mg-dt__eyebrow">{{ selected.kind === 'push' ? 'Diff checkpoint' : 'Review context' }} · {{ selected.commit }}</p>
          <span v-if="selected.kind === 'push'" class="mg-dt__stats">+{{ diffStats.added }} −{{ diffStats.removed }}</span>
        </div>
        <h4>{{ selected.title }}</h4>
        <p>{{ selected.detail }}</p>
        <p class="mg-dt__byline">{{ selected.actor }} · <time :datetime="selected.datetime">{{ selected.time }} UTC</time></p>
        <template v-if="selected.kind === 'push'">
          <div v-for="file in selected.files" :key="file.path" class="mg-dt__file">
            <p><code>{{ file.path }}</code></p>
            <pre aria-label="Checkpoint patch excerpt"><code><span v-for="(line, index) in file.lines" :key="index" class="mg-dt__line" :data-kind="line.kind">{{ line.kind === 'add' ? '+' : line.kind === 'remove' ? '−' : ' ' }} {{ line.text }}{{ '\n' }}</span></code></pre>
          </div>
          <p class="mg-dt__byline">Patch excerpt for this push, relative to its previous checkpoint.</p>
        </template>
        <div v-else-if="selected.kind === 'comment'" class="mg-dt__finding">
          <p><code>{{ selected.path }}</code></p>
          <p>Status: <strong>{{ resolutions[selected.id] ? 'Resolved' : 'Open finding' }}</strong></p>
          <button type="button" @click="toggleResolution">{{ resolutions[selected.id] ? 'Reopen finding' : 'Resolve finding' }}</button>
          <p class="mg-dt__byline">Local preview only. No GitHub thread is changed.</p>
        </div>
        <div v-else class="mg-dt__finding">
          <p>Historical resolution · {{ selected.commentId }}</p>
          <p>The original review event stays in the timeline even when a finding is reopened locally.</p>
        </div>
      </section>
      <section v-else class="mg-dt__detail" aria-label="Selected event details"><h4>No checkpoint selected</h4><p>Select an event to inspect its patch or review context.</p></section>
    </div>
    <p class="mg-dt__notice" role="status" aria-live="polite">{{ notice }}</p>
    <p class="mg-dt__footer">{{ definition.footerNote }}</p>
  </section>
</template>
