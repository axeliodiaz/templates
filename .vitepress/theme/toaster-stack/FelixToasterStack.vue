<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, nextTick, onBeforeUnmount, ref} from 'vue'
import toasterStackDef from './toaster-stack.json'

const props = defineProps({
  definition: { type: Object, default: () => toasterStackDef },
})
const emit = defineEmits(['change', 'retry', 'dismiss'])
// Definition is an initialization contract. Remount with a key to load another fixture.
const stack = props.definition.stack
const actions = new Map(stack.actions.map(action => [action.id, action]))
const toasts = ref(stack.initial.map(item => ({ ...item, attempt: 1 })))
const root = ref(null)
const clearButton = ref(null)
const operations = new Map()
const runs = new Map()
let disposed = false
const announcement = ref('Synthetic Relay notifications. No remote actions are performed.')
const pending = computed(() => toasts.value.filter(toast => toast.status === 'pending').length)
const settled = computed(() => toasts.value.length - pending.value)
const labels = { pending: 'Pending', success: 'Success', failure: 'Failed · retry available' }

function publish(toast) {
  announcement.value = `${actions.get(toast.id)[toast.status]} · attempt ${toast.attempt}.`
  emit('change', { ...toast })
}

async function restoreFocus(removedFocus) {
  if (!removedFocus) return
  await nextTick()
  if (!disposed) clearButton.value?.focus()
}

function dismiss(id, event) {
  const toast = toasts.value.find(item => item.id === id)
  if (!toast || toast.status === 'pending') return
  const focused = event?.currentTarget?.contains(document.activeElement)
  toasts.value = toasts.value.filter(item => item.id !== id)
  operations.delete(id)
  announcement.value = `Dismissed ${actions.get(id)[toast.status]}.`
  emit('dismiss', { ...toast })
  restoreFocus(focused)
}

function clearSettled() {
  const removed = toasts.value.filter(toast => toast.status !== 'pending')
  toasts.value = toasts.value.filter(toast => toast.status === 'pending')
  for (const toast of removed) {
    operations.delete(toast.id)
    emit('dismiss', { ...toast })
  }
  announcement.value = `Cleared ${removed.length} completed notifications.`
}

// Pass a factory rather than an already-started promise so retry can rerun the action.
async function track(id, operation) {
  if (disposed || !actions.has(id) || typeof operation !== 'function') return { status: 'invalid' }
  let toast = toasts.value.find(item => item.id === id)
  if (toast?.status === 'pending') return { status: 'busy' }
  if (!toast && toasts.value.length >= stack.maxVisible) {
    announcement.value = 'Stack full. Dismiss a completed notification before starting another action.'
    return { status: 'full' }
  }
  if (!toast) {
    toasts.value.push({ id, status: 'pending', attempt: 0 })
    toast = toasts.value[toasts.value.length - 1]
  }
  operations.set(id, operation)
  const token = Symbol(id)
  runs.set(id, token)
  toast.status = 'pending'
  toast.attempt += 1
  publish(toast)
  let outcome
  try {
    const value = await operation()
    outcome = { status: 'success', value }
  } catch (error) {
    outcome = { status: 'failure', error }
  }
  if (disposed || runs.get(id) !== token) return outcome
  runs.delete(id)
  toast.status = outcome.status
  publish(toast)
  return outcome
}

function retry(id) {
  const toast = toasts.value.find(item => item.id === id)
  const operation = operations.get(id)
  if (!toast || toast.status !== 'failure' || !operation) return
  emit('retry', { id, attempt: toast.attempt + 1 })
  // The focused retry control disappears during pending; keep focus in the stack.
  const focused = root.value?.contains(document.activeElement)
  const result = track(id, operation)
  restoreFocus(focused)
  return result
}

onBeforeUnmount(() => {
  disposed = true
  runs.clear()
  operations.clear()
})
defineExpose({ track })
</script>

<template>
  <section ref="root" class="mg-ts" aria-label="Relay notifications">
    <header class="mg-ts__header">
      <div>
        <p class="mg-ts__eyebrow">Relay · Notifications</p>
        <h3>{{ stack.title }}</h3>
        <p>{{ stack.subtitle }}</p>
      </div>
      <span class="mg-ts__badge">{{ pending }} pending · {{ toasts.length }}/{{ stack.maxVisible }} visible</span>
    </header>
    <div class="mg-ts__toolbar">
      <span>Global notifications <span aria-hidden="true">↗</span></span>
      <button ref="clearButton" type="button" :aria-disabled="!settled" @click="clearSettled">Clear completed</button>
    </div>
    <TransitionGroup name="mg-ts-toast" tag="ol" class="mg-ts__list" aria-label="Notification stack">
      <li v-for="toast in toasts" :key="toast.id" class="mg-ts__toast" :data-status="toast.status"
          @keydown.esc.stop.prevent="dismiss(toast.id, $event)">
        <span class="mg-ts__icon" aria-hidden="true">{{ toast.status === 'pending' ? '◌' : toast.status === 'success' ? '✓' : '!' }}</span>
        <div class="mg-ts__body">
          <small>{{ actions.get(toast.id).context }}</small>
          <strong>{{ actions.get(toast.id)[toast.status] }}</strong>
          <p>{{ actions.get(toast.id).detail }}</p>
          <span class="mg-ts__state">{{ labels[toast.status] }} · attempt {{ toast.attempt }}</span>
          <div class="mg-ts__actions">
            <button v-if="toast.status === 'failure' && operations.has(toast.id)" type="button" @click="retry(toast.id)">Retry action</button>
            <button v-if="toast.status !== 'pending'" type="button" :aria-label="`Dismiss ${actions.get(toast.id)[toast.status]}`" @click="dismiss(toast.id, $event)">Dismiss</button>
          </div>
        </div>
      </li>
    </TransitionGroup>
    <p v-if="!toasts.length" class="mg-ts__empty">All caught up. Start a Relay action to see its progress here.</p>
    <p class="mg-ts__notice" role="status" aria-live="polite" aria-atomic="true">{{ announcement }}</p>
    <p class="mg-ts__hint">Notifications stay until dismissed. Pending work cannot be dismissed.</p>
  </section>
</template>
