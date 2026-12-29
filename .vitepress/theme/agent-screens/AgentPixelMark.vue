<script setup>
import { computed } from 'vue'
import { pixelMarkCells } from './agent-screens-logic.mjs'

const props = defineProps({
  seed: { type: String, default: '' },
  color: { type: String, default: 'currentColor' },
  twinkle: { type: Boolean, default: false },
  size: { type: Number, default: 18 },
})

const cells = computed(() => pixelMarkCells(props.seed || 'agent'))
</script>

<template>
  <span
    class="ui-ags-mark"
    :class="{ 'is-twinkle': twinkle }"
    :style="{ '--ags-mark': color, width: `${size}px`, height: `${size}px` }"
    aria-hidden="true"
  >
    <i v-for="(on, i) in cells" :key="i" :class="{ 'is-on': on }" />
  </span>
</template>
