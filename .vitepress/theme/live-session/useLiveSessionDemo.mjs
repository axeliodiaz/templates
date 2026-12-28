import { onUnmounted, ref, shallowRef, watch } from 'vue'
import defaultDefinition from './live-session.json'

function cloneSteps(steps) {
  return steps.map((s) => ({ ...s }))
}

function cloneMessages(messages) {
  return messages.map((m) => ({ ...m }))
}

function applyContextTokens(context, patch) {
  if (!context?.parts || !patch) return context
  return {
    ...context,
    parts: context.parts.map((p) =>
      patch[p.id] != null ? { ...p, tokens: patch[p.id] } : p,
    ),
  }
}

export function useLiveSessionDemo(opts = {}) {
  const definition = opts.definition ?? defaultDefinition
  const messages = shallowRef(cloneMessages(definition.messages))
  const steps = shallowRef(cloneSteps(definition.steps))
  const context = shallowRef(
    definition.context ? { ...definition.context, parts: [...definition.context.parts] } : null,
  )
  const status = ref(definition.status ?? 'running')
  const typing = ref(null)
  const running = ref(false)
  const timers = new Set()

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id))
    timers.clear()
  }

  function schedule(fn, delay) {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, delay)
    timers.add(id)
  }

  function applyScriptEvent(ev) {
    if (ev.typing) typing.value = { ...ev.typing }
    if (ev.message) {
      typing.value = null
      messages.value = [...messages.value, { ...ev.message }]
    }
    if (ev.contextTokens) {
      context.value = applyContextTokens(context.value, ev.contextTokens)
    }
    if (ev.completeStep || ev.activateStep) {
      const now = Date.now()
      steps.value = steps.value.map((s) => {
        if (ev.completeStep && s.id === ev.completeStep) {
          return { ...s, status: 'done', duration: s.duration ?? 90000 }
        }
        if (ev.activateStep && s.id === ev.activateStep) {
          return { ...s, status: 'active', startedAt: now }
        }
        if (ev.activateStep && s.status === 'active' && s.id !== ev.activateStep) {
          return { ...s, status: 'pending' }
        }
        return s
      })
    }
  }

  function runScript(script = definition.demoScript ?? []) {
    clearTimers()
    typing.value = null
    for (const ev of script) {
      schedule(() => applyScriptEvent(ev), ev.at ?? 0)
    }
  }

  function reset() {
    stop()
    messages.value = cloneMessages(definition.messages)
    steps.value = cloneSteps(definition.steps)
    context.value = definition.context
      ? { ...definition.context, parts: [...definition.context.parts] }
      : null
    status.value = definition.status ?? 'running'
    typing.value = null
  }

  function start() {
    if (running.value) return
    running.value = true
    runScript()
  }

  function stop() {
    running.value = false
    clearTimers()
    typing.value = null
  }

  function replay() {
    reset()
    start()
  }

  function togglePause() {
    if (status.value === 'paused') {
      status.value = 'running'
    } else if (status.value === 'running') {
      status.value = 'paused'
      stop()
    }
  }

  watch(
    () => definition,
    () => reset(),
    { deep: true },
  )

  onUnmounted(stop)

  return {
    messages,
    steps,
    context,
    status,
    typing,
    running,
    start,
    stop,
    replay,
    reset,
    togglePause,
  }
}