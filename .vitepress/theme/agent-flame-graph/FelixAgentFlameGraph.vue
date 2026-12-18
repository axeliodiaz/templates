<script setup lang="ts">
import MarginAgentFlameGraph from './MarginAgentFlameGraph.vue'

defineOptions({ inheritAttrs: false })
</script>

<template>
  <MarginAgentFlameGraph v-bind="$attrs" />
</template>