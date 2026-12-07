<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch} from 'vue'
import defaultDefinition from './filter-menu.json'

const props = defineProps({ definition: { type: Object, default: () => defaultDefinition } })
const emit = defineEmits(['change'])
const id = useId()
const root = ref(null)
const trigger = ref(null)
const panel = ref(null)
const open = ref(false)
const filters = ref({})
const groups = computed(() => props.definition.groups)

watch(() => props.definition, (definition) => {
  filters.value = Object.fromEntries(definition.groups.map((group) => [group.key, definition.initialFilters[group.key] ?? null]))
  open.value = false
}, { immediate: true })

const active = computed(() => groups.value.flatMap((group) => {
  const option = group.options.find((option) => option.value === filters.value[group.key])
  return option && option.value !== null ? [{ ...option, key: group.key, groupLabel: group.label }] : []
}))
const results = computed(() => props.definition.items.filter((item) =>
  groups.value.every((group) => filters.value[group.key] === null || item[group.key] === filters.value[group.key]),
))

function select(key, value) {
  filters.value = { ...filters.value, [key]: value }
  notify()
}
async function clear() {
  filters.value = Object.fromEntries(groups.value.map((group) => [group.key, null]))
  notify()
  await nextTick()
  trigger.value?.focus()
}
function notify() {
  emit('change', { filters: { ...filters.value }, visibleIds: results.value.map((item) => item.id) })
}
async function toggle() {
  open.value = !open.value
  if (open.value) {
    await nextTick()
    panel.value?.querySelector('input:checked')?.focus()
  }
}
function close(restoreFocus = false) {
  open.value = false
  if (restoreFocus) trigger.value?.focus()
}
function escape(event) {
  if (!open.value) return
  event.preventDefault()
  event.stopPropagation()
  close(true)
}
function outside(event) {
  if (open.value && !root.value?.contains(event.target)) close()
}
function focusout(event) {
  if (open.value && !root.value?.contains(event.relatedTarget)) close()
}
async function remove(key) {
  select(key, null)
  await nextTick()
  trigger.value?.focus()
}
function labelFor(key, value) {
  return groups.value.find((group) => group.key === key)?.options.find((option) => option.value === value)?.label || value
}
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>

<template>
  <section ref="root" class="mg-fm" aria-label="Relay task filters" @keydown.esc="escape" @focusout="focusout">
    <header class="mg-fm__header">
      <div>
        <p class="mg-fm__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p class="mg-fm__muted">{{ definition.meta.subtitle }}</p>
      </div>
      <span class="mg-fm__badge">Hoy · Shared controls</span>
    </header>

    <div class="mg-fm__toolbar">
      <div class="mg-fm__anchor">
        <button ref="trigger" type="button" class="mg-fm__trigger" :aria-expanded="open" :aria-controls="`${id}-filters`" @click="toggle">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 5h14M5 10h10M8 15h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
          Filters <span class="mg-fm__count">{{ active.length }}</span>
          <span aria-hidden="true">{{ open ? '−' : '+' }}</span>
        </button>
        <div v-show="open" :id="`${id}-filters`" ref="panel" class="mg-fm__panel" role="group" aria-label="Filter tasks">
          <div class="mg-fm__panel-head"><strong>Filter tasks</strong><button type="button" aria-label="Close filters" @click="close(true)">×</button></div>
          <p class="mg-fm__hint">Changes apply immediately.</p>
          <fieldset v-for="group in groups" :key="group.key">
            <legend>{{ group.label }}</legend>
            <label v-for="option in group.options" :key="String(option.value)" class="mg-fm__option">
              <input type="radio" :name="`${id}-${group.key}`" :value="option.value" :checked="filters[group.key] === option.value" @change="select(group.key, option.value)" />
              <span>{{ option.label }}</span>
            </label>
          </fieldset>
          <button type="button" class="mg-fm__done" @click="close(true)">Done</button>
        </div>
      </div>
      <button v-if="active.length" type="button" class="mg-fm__clear" @click="clear">Clear all</button>
      <span class="mg-fm__local">Synthetic workspace</span>
    </div>

    <div class="mg-fm__chips" aria-label="Active filters">
      <button v-for="chip in active" :key="chip.key" type="button" class="mg-fm__chip" :aria-label="`Remove ${chip.groupLabel}: ${chip.label}`" @click="remove(chip.key)">
        {{ chip.groupLabel }}: {{ chip.label }} <span aria-hidden="true">×</span>
      </button>
      <span v-if="!active.length" class="mg-fm__muted">All tasks · no active filters</span>
    </div>

    <div class="mg-fm__results-head">
      <h4>Work queue</h4>
      <p role="status" aria-live="polite" aria-atomic="true">{{ results.length }} of {{ definition.items.length }} tasks · {{ active.length }} active filters</p>
    </div>
    <ul v-if="results.length" class="mg-fm__results" aria-label="Matching tasks">
      <li v-for="item in results" :key="item.id" class="mg-fm__row">
        <span class="mg-fm__dot" :data-status="item.status" aria-hidden="true"></span>
        <div class="mg-fm__task"><strong>{{ item.title }}</strong><span>{{ item.id }} · {{ item.context }}</span></div>
        <span class="mg-fm__status">{{ labelFor('status', item.status) }}</span>
        <div class="mg-fm__assignment"><span>{{ labelFor('owner', item.owner) }}</span><small>{{ labelFor('source', item.source) }}</small></div>
      </li>
    </ul>
    <div v-else class="mg-fm__empty"><strong>No tasks match these filters</strong><p>Remove a chip or clear all filters to widen your queue.</p><button type="button" @click="clear">Clear all filters</button></div>
    <p class="mg-fm__footnote">{{ definition.footerNote }}</p>
  </section>
</template>
