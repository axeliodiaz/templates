<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, ref, useId, watch} from 'vue'
import defaultDefinition from './segmented-control.json'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['change'])
const instanceId = useId()
const density = ref('Default')
const showCounts = ref(true)
const selections = ref({})

watch(() => props.definition, (definition) => {
  selections.value = Object.fromEntries(definition.groups.map((group) => [
    group.id,
    group.options.find((option) => option.id === group.selected && !option.disabled)?.id
      ?? group.options.find((option) => !option.disabled)?.id ?? '',
  ]))
}, { immediate: true, deep: true })

const groups = computed(() => props.definition.groups.map((group) => ({
  ...group,
  active: group.options.find((option) => option.id === selections.value[group.id]),
})))
const optionId = (group, option) => `${instanceId}-${group.id}-${option.id}`
const panelId = (group) => `${instanceId}-${group.id}-panel`

function select(group, option) {
  if (option.disabled || selections.value[group.id] === option.id) return
  selections.value[group.id] = option.id
  emit('change', { groupId: group.id, optionId: option.id })
}

async function onKeydown(event, group, option) {
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
  if (!keys.includes(event.key)) return
  event.preventDefault()
  const enabled = group.options.filter((item) => !item.disabled)
  if (!enabled.length) return
  const index = enabled.findIndex((item) => item.id === option.id)
  let target
  if (event.key === 'Home') target = enabled[0]
  else if (event.key === 'End') target = enabled[enabled.length - 1]
  else {
    const delta = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1
    target = enabled[(index + delta + enabled.length) % enabled.length]
  }
  select(group, target)
  await nextTick()
  document.getElementById(optionId(group, target))?.focus()
}
</script>

<template>
  <section ref="root" class="mg-sc" :class="{ 'mg-sc--compact': density === 'Compact' }" aria-label="Segmented control examples">
    <header class="mg-sc__header">
      <p class="mg-sc__eyebrow">{{ definition.meta.eyebrow }}</p>
      <h3>{{ definition.meta.title }}</h3>
      <p>{{ definition.meta.subtitle }}</p>
      <div class="mg-sc__settings">
        <label>Density
          <select v-model="density"><option>Default</option><option>Compact</option></select>
        </label>
        <label><input v-model="showCounts" type="checkbox" /> Show counts</label>
      </div>
    </header>
    <div class="mg-sc__examples">
      <article v-for="group in groups" :key="group.id" class="mg-sc__example">
        <div class="mg-sc__heading">
          <span class="mg-sc__eyebrow">{{ group.id === 'inbox' ? 'Status-aware' : group.id === 'session' ? 'Icon + label' : 'Text-only' }}</span>
          <h4 :id="`${instanceId}-${group.id}-label`">{{ group.label }}</h4>
          <p>{{ group.description }}</p>
        </div>
        <div class="mg-sc__segments" role="radiogroup" :aria-labelledby="`${instanceId}-${group.id}-label`">
          <button v-for="option in group.options" :id="optionId(group, option)" :key="option.id"
            type="button" role="radio" class="mg-sc__segment"
            :aria-checked="group.active?.id === option.id" :aria-controls="panelId(group)"
            :disabled="option.disabled" :tabindex="group.active?.id === option.id ? 0 : -1"
            @click="select(group, option)" @keydown="onKeydown($event, group, option)">
            <span v-if="option.glyph" aria-hidden="true">{{ option.glyph }}</span>
            {{ option.label }}
            <span v-if="showCounts && option.count !== undefined" class="mg-sc__count">{{ option.count }}</span>
          </button>
        </div>
        <section v-if="group.active" :id="panelId(group)" class="mg-sc__panel" role="region"
          :aria-labelledby="optionId(group, group.active)" aria-live="polite" aria-atomic="true">
          <h5>{{ group.active.title }}</h5>
          <p>{{ group.active.summary }}</p>
          <ul v-if="group.active.items.length">
            <li v-for="item in group.active.items" :key="item">{{ item }}</li>
          </ul>
          <p v-else class="mg-sc__empty">Nothing needs your attention here.</p>
        </section>
        <p v-else :id="panelId(group)" class="mg-sc__empty" role="region"
          :aria-labelledby="`${instanceId}-${group.id}-label`">No views available.</p>
      </article>
    </div>
    <footer class="mg-sc__footer">{{ definition.footerNote }}</footer>
  </section>
</template>
