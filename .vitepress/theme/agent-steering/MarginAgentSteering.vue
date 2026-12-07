<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import steeringDef from './agent-steering.json'

const props = defineProps({
  definition: { type: Object, default: () => steeringDef },
  theme: { type: String, default: 'margin' },
  shortcuts: { type: Boolean, default: true },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['pause', 'resume', 'steer'])
const status = ref('running')
const mode = ref('Observe')
const draft = ref('')
const nextAction = ref('')
const history = ref([])
const notice = ref('')
const canSteer = computed(() => draft.value.trim().length > 0 && draft.value.trim().length <= 600)
let sequence = 0

function reset() {
  status.value = props.definition.run.status
  mode.value = 'Observe'
  draft.value = ''
  nextAction.value = props.definition.run.nextAction
  history.value = props.definition.history.map((entry) => ({ ...entry }))
  sequence = 0
  notice.value = 'Local preview. No commands are sent to Relay.'
}
watch(() => props.definition, reset, { immediate: true, deep: true })

function payload() {
  return {
    runId: props.definition.run.id,
    checkpoint: props.definition.run.checkpoint,
    status: status.value,
    nextAction: nextAction.value,
    context: [...props.definition.run.context],
  }
}
function record(title, detail) {
  history.value.push({ id: `operator-${++sequence}`, title, detail })
  notice.value = `${title}. ${detail}`
}
function togglePause() {
  if (status.value === 'running') {
    status.value = 'paused'
    record('Run paused', 'No new steps will start. Context and draft are retained.')
    emit('pause', payload())
  } else {
    status.value = 'running'
    record('Run resumed', `Continuing from ${props.definition.run.checkpoint}.`)
    emit('resume', payload())
  }
}
function applyGuidance() {
  if (!canSteer.value) return
  const instruction = draft.value.trim()
  nextAction.value = instruction
  record('Next step redirected', instruction)
  emit('steer', { ...payload(), instruction })
  draft.value = ''
}
function onKeydown(event) {
  if (!props.shortcuts || event.isComposing || event.repeat) return
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && mode.value === 'Guide') {
    event.preventDefault()
    applyGuidance()
  }
  if (event.key === 'Escape' && draft.value) {
    event.preventDefault()
    draft.value = ''
    notice.value = 'Draft cleared. The run and next step are unchanged.'
  }
}
</script>

<template>
  <section ref="root" class="mg-as" :data-theme="theme" aria-label="Agent steering" @keydown="onKeydown">
    <header class="mg-as__header">
      <div>
        <p class="mg-as__eyebrow">{{ definition.meta.eyebrow }} · LOCAL PREVIEW</p>
        <h3>{{ definition.meta.title }}</h3>
        <p>{{ definition.meta.subtitle }}</p>
      </div>
      <span class="mg-as__status" :class="{ 'is-paused': status === 'paused' }">
        <span aria-hidden="true">●</span> {{ status === 'paused' ? 'Paused' : 'Running' }}
      </span>
    </header>

    <div class="mg-as__layout">
      <div class="mg-as__workspace">
        <section class="mg-as__panel" aria-label="Current run">
          <div class="mg-as__row"><p class="mg-as__eyebrow">{{ definition.run.queue }}</p><small>{{ definition.run.elapsed }} elapsed</small></div>
          <h4>{{ definition.run.title }}</h4>
          <p class="mg-as__muted">{{ definition.run.agent }} · {{ definition.run.repository }}</p>
          <div class="mg-as__checkpoint"><span aria-hidden="true">✓</span> {{ definition.run.checkpoint }} saved</div>
          <dl class="mg-as__steps">
            <div><dt>Current checkpoint</dt><dd>{{ definition.run.currentAction }}</dd></div>
            <div><dt>{{ status === 'paused' ? 'On resume' : 'Next step' }}</dt><dd>{{ nextAction }}</dd></div>
          </dl>
          <button type="button" class="mg-as__button mg-as__button--primary" @click="togglePause">
            {{ status === 'paused' ? 'Resume run' : 'Pause run' }}
          </button>
          <p class="mg-as__hint">{{ status === 'paused' ? 'Your session is held at this checkpoint.' : 'Pause holds new steps at the saved checkpoint.' }}</p>
        </section>
        <section class="mg-as__panel" aria-label="Steering controls">
          <div class="mg-as__modes" role="group" aria-label="Steering mode">
            <button v-for="item in ['Observe', 'Guide']" :key="item" type="button" class="mg-as__button" :aria-pressed="mode === item" @click="mode = item">{{ item }}</button>
          </div>
          <p v-if="mode === 'Observe'" class="mg-as__muted">Watch the current checkpoint and planned action. Switch to Guide to redirect the next step.</p>
          <form v-else class="mg-as__composer" @submit.prevent="applyGuidance">
            <label class="mg-as__field"><span>Instruction for the next step</span>
              <textarea v-model="draft" rows="4" maxlength="600" placeholder="Keep the review scoped to this worktree…" />
            </label>
            <div class="mg-as__row"><small>Applied to the next step · {{ draft.length }}/600</small><small>Cmd/Ctrl+Enter</small></div>
            <div class="mg-as__suggestions" role="group" aria-label="Suggested instructions">
              <button v-for="suggestion in definition.suggestions" :key="suggestion.id" type="button" class="mg-as__button" @click="draft = suggestion.instruction">{{ suggestion.label }}</button>
            </div>
            <button type="submit" class="mg-as__button mg-as__button--primary" :disabled="!canSteer">Apply guidance</button>
            <p class="mg-as__hint">Guidance preserves the checkpoint. A paused run stays paused until you resume.</p>
          </form>
        </section>
      </div>
      <aside class="mg-as__panel" aria-label="Retained run context">
        <p class="mg-as__eyebrow">Context stays with the run</p>
        <h4>Working memory</h4>
        <ul class="mg-as__context"><li v-for="item in definition.run.context" :key="item">{{ item }}</li></ul>
        <p class="mg-as__eyebrow">Worktree</p><code class="mg-as__worktree">{{ definition.run.worktree }}</code>
        <h4 class="mg-as__history-title">Steering history</h4>
        <ol class="mg-as__history"><li v-for="entry in history" :key="entry.id"><strong>{{ entry.title }}</strong><p>{{ entry.detail }}</p></li></ol>
      </aside>
    </div>
    <footer class="mg-as__footer"><p role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p><button type="button" class="mg-as__button" @click="reset">Reset preview</button></footer>
  </section>
</template>
