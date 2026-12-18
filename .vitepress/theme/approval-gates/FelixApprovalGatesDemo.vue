<script setup>
import { inject, ref } from 'vue'
import FelixApprovalGates from './FelixApprovalGates.vue'
const dark = inject('marginGuidePreviewDark', ref(false))
const generation = ref(0)
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <div class="mg-ag-demo">
      <FelixApprovalGates :key="generation" />
      <button type="button" class="mg-ag-demo__reset" @click="generation++">Reset synthetic inbox</button>
    </div>
  </div>
</template>
