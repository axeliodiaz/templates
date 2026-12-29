<script setup>
import { computed } from 'vue'

const props = defineProps({
  values: { type: Array, default: () => [] },
  label: { type: String, default: 'Runs' },
  fromLabel: { type: String, default: '2 weeks ago' },
  toLabel: { type: String, default: 'Today' },
})

const max = computed(() => Math.max(1, ...props.values.map((n) => Number(n) || 0)))
</script>

<template>
  <figure class="ui-ags-chart">
    <figcaption class="ui-ags-chart__cap">
      <span>{{ label }}</span>
    </figcaption>
    <div class="ui-ags-chart__plot" role="img" :aria-label="`${label} from ${fromLabel} to ${toLabel}`">
      <span
        v-for="(value, i) in values"
        :key="i"
        class="ui-ags-chart__bar"
        :style="{ '--h': `${Math.max(8, ((Number(value) || 0) / max) * 100)}%`, '--i': i }"
      />
    </div>
    <div class="ui-ags-chart__axis">
      <span>{{ fromLabel }}</span>
      <span>{{ toLabel }}</span>
    </div>
  </figure>
</template>
