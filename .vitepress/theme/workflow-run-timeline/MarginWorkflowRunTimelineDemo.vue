<script setup>
import { inject, ref } from 'vue'
import MarginWorkflowRunTimeline from './MarginWorkflowRunTimeline.vue'
import definition from './workflow-run-timeline.json'

const dark = inject('marginGuidePreviewDark', ref(false))
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-wrtc-demo"
    :class="{ 'lab-dark': dark }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    data-tpl="margin"
  >
    <MarginWorkflowRunTimeline
      :runs="definition.runs"
      :from="definition.from"
      :to="definition.to"
      :now="definition.now"
      :labels="definition.labels"
    />
  </div>
</template>
