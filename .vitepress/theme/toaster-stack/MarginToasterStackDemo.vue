<script setup>
import { inject, onBeforeUnmount, ref } from 'vue'
import MarginToasterStack from './MarginToasterStack.vue'
import definition from './toaster-stack.json'

const dark = inject('marginGuidePreviewDark', ref(false))
const toaster = ref(null)
const failCleanup = ref(true)
const timers = new Map()

function run(action) {
  // Capture this run's outcome. Changing the checkbox affects the next run or retry.
  return toaster.value.track(action.id, () => new Promise((resolve, reject) => {
    const fails = action.id === 'cleanup' && failCleanup.value
    const timer = setTimeout(() => {
      timers.delete(timer)
      if (fails) reject(new Error('Synthetic worktree lock'))
      else resolve({ actionId: action.id })
    }, 1200)
    timers.set(timer, resolve)
  }))
}

onBeforeUnmount(() => {
  for (const [timer, resolve] of timers) {
    clearTimeout(timer)
    resolve()
  }
  timers.clear()
})
</script>

<template>
  <div class="lab" :class="{ 'lab-dark': dark }" data-tpl="margin">
    <div class="mg-ts-demo">
      <div class="mg-ts-demo__intro">
        <p class="mg-ts__eyebrow">Interactive sandbox · Hoy</p>
        <h3>Small updates. Clear outcomes.</h3>
        <p>Run a local simulation, watch the promise settle, then recover from a failed cleanup.</p>
      </div>
      <div class="mg-ts-demo__controls" aria-label="Simulated Relay actions">
        <button v-for="action in definition.stack.actions" :key="action.id" type="button" @click="run(action)">{{ action.label }}</button>
        <label><input v-model="failCleanup" type="checkbox" /> Simulate worktree lock</label>
        <p>Uncheck the lock before retrying a failed cleanup. All actions are synthetic.</p>
      </div>
      <MarginToasterStack ref="toaster" :definition="definition" />
    </div>
  </div>
</template>
