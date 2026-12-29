<script setup>
import { inject, ref } from 'vue'
import AccountsDatabase from './AccountsDatabase.vue'

const dark = inject('marginGuidePreviewDark', ref(false))
const mode = ref('sample')
</script>

<template>
  <div class="lab b2-bs6 b2-margin mg-adb-demo" :class="{ 'lab-dark': dark }" :data-bs-theme="dark ? 'dark' : 'light'" data-tpl="margin">
    <div class="mg-adb-demo__bar" role="toolbar" aria-label="Accounts demo data">
      <button type="button" class="mg-adb-demo__btn" :aria-pressed="mode === 'sample'" @click="mode = 'sample'">Sample</button>
      <button type="button" class="mg-adb-demo__btn" :aria-pressed="mode === 'loading'" @click="mode = 'loading'">Loading</button>
      <button type="button" class="mg-adb-demo__btn" :aria-pressed="mode === 'empty'" @click="mode = 'empty'">Empty</button>
      <p class="mg-adb-demo__status" role="status">Synthetic research accounts — filters and tabs stay in this preview.</p>
    </div>
    <AccountsDatabase theme="margin" :loading="mode === 'loading'" :empty="mode === 'empty'" />
  </div>
</template>
