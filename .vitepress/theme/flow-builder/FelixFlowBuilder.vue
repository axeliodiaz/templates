<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import fixture from './flow-builder.json'

const props = defineProps({
  definition: { type: Object, default: () => fixture },
  theme: { type: String, default: 'margin' },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['save', 'simulate'])
const clone = (value) => JSON.parse(JSON.stringify(value))
const draft = ref(clone(props.definition.flow))
const selectedId = ref('trigger')
const mode = ref('Inspect')
const scenarioId = ref(props.definition.scenarios[0]?.id || '')
const result = ref(null)
const notice = ref('Synthetic preview · no GitHub or ClickUp writes.')
const selected = computed(() => draft.value.blocks.find((block) => block.id === selectedId.value))
const scenario = computed(() => props.definition.scenarios.find((item) => item.id === scenarioId.value))
const errors = computed(() => {
  const messages = []
  if (!draft.value.name.trim()) messages.push('Give this rule a name.')
  for (const block of draft.value.blocks) {
    if (!block.label.trim()) messages.push(`${block.kind}: add a block label.`)
    if (!props.definition.options[block.kind].some((option) => option.value === block.value)) {
      messages.push(`${block.kind}: choose a supported operation.`)
    }
  }
  return messages
})
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(props.definition.flow))
watch(() => props.definition, (definition) => {
  draft.value = clone(definition.flow)
  selectedId.value = 'trigger'
  scenarioId.value = definition.scenarios[0]?.id || ''
  result.value = null
  notice.value = 'Definition reloaded. Synthetic preview only.'
})
watch(draft, () => {
  result.value = null
  notice.value = 'Draft changed. Test the rule again to refresh outcomes.'
}, { deep: true })
watch(scenarioId, () => {
  result.value = null
  notice.value = 'Scenario changed. Test the rule again to refresh outcomes.'
})

function simulate() {
  if (errors.value.length || !scenario.value) return
  const [trigger, condition, action] = draft.value.blocks
  const triggered = trigger.value === scenario.value.event
  const matched = triggered && (condition.value === 'task-linked' ? scenario.value.taskLinked : scenario.value.checksPassed)
  const canAct = matched && (action.value !== 'complete-and-notify' || scenario.value.taskLinked)
  const outcomes = [
    { id: trigger.id, status: triggered ? 'Matched' : 'Skipped' },
    { id: condition.id, status: !triggered ? 'Skipped' : matched ? 'Passed' : 'Blocked' },
    { id: action.id, status: canAct ? 'Would run' : matched ? 'Blocked: no linked task' : 'Skipped' },
  ]
  const summary = canAct
    ? `${props.definition.options.action.find(option => option.value === action.value).label} would run for ${scenario.value.pr}. No changes sent.`
    : `Rule stopped at ${!triggered ? 'trigger' : !matched ? 'condition' : 'action dependency'} for ${scenario.value.pr}. No actions run.`
  result.value = { scenarioId: scenarioId.value, outcomes, summary }
  notice.value = summary
  emit('simulate', { flow: clone(draft.value), ...clone(result.value) })
}
function save() {
  if (mode.value !== 'Edit' || errors.value.length) return
  emit('save', { flow: clone(draft.value) })
  notice.value = 'Draft emitted to the host. This preview does not persist or enable automation.'
}
function reset() {
  draft.value = clone(props.definition.flow)
  notice.value = 'Changes reset to the supplied definition.'
}
function onKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault()
    simulate()
  }
}
</script>

<template>
  <section ref="root" class="mg-fb" :data-theme="theme" aria-label="PR Auto-Pilot flow builder" @keydown="onKeydown">
    <header class="mg-fb__header">
      <div>
        <p class="mg-fb__eyebrow">{{ definition.meta.eyebrow }}</p>
        <h3>{{ definition.meta.title }}</h3>
        <p>{{ definition.meta.subtitle }}</p>
      </div>
      <span class="mg-fb__badge">Draft · {{ dirty ? 'Modified' : 'Saved fixture' }}</span>
    </header>
    <div class="mg-fb__toolbar">
      <div class="mg-fb__modes" role="group" aria-label="Builder mode">
        <button v-for="item in ['Inspect', 'Edit']" :key="item" type="button" :aria-pressed="mode === item" @click="mode = item">{{ item }}</button>
      </div>
      <span class="mg-fb__muted">{{ definition.flow.repo }} · deterministic, no LLM</span>
    </div>
    <div class="mg-fb__layout">
      <div class="mg-fb__canvas">
        <div class="mg-fb__canvas-head"><span>RULE / {{ draft.id }}</span><span>03 BLOCKS</span></div>
        <ol class="mg-fb__blocks" aria-label="Rule execution order">
          <li v-for="(block, index) in draft.blocks" :key="block.id">
            <span v-if="index" class="mg-fb__connector" aria-hidden="true">↓</span>
            <button type="button" class="mg-fb__block" :class="{ 'is-selected': selectedId === block.id }" :aria-pressed="selectedId === block.id" @click="selectedId = block.id">
              <span class="mg-fb__block-top"><span class="mg-fb__kind">0{{ index + 1 }} / {{ block.kind }}</span><span>{{ result?.outcomes[index].status || 'Configured' }}</span></span>
              <strong>{{ block.label }}</strong>
              <span class="mg-fb__muted">{{ definition.options[block.kind].find(option => option.value === block.value)?.detail }}</span>
            </button>
            <span v-if="block.kind === 'condition'" class="mg-fb__branch">No match → stop without actions</span>
          </li>
        </ol>
        <p class="mg-fb__muted">All paths are explicit. Inspect every dependency before enabling a rule.</p>
      </div>
      <aside class="mg-fb__properties" aria-label="Block properties">
        <p class="mg-fb__eyebrow">Block properties / {{ mode }}</p>
        <label class="mg-fb__field">Rule name<input v-model="draft.name" :readonly="mode !== 'Edit'" maxlength="100" /></label>
        <template v-if="selected">
          <h4>{{ selected.kind }} settings</h4>
          <label class="mg-fb__field">Block label<input v-model="selected.label" :readonly="mode !== 'Edit'" maxlength="100" /></label>
          <label class="mg-fb__field">Operation
            <select aria-label="Operation" v-model="selected.value" :disabled="mode !== 'Edit'">
              <option v-for="option in definition.options[selected.kind]" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
        </template>
        <p class="mg-fb__hint">{{ mode === 'Inspect' ? 'Switch to Edit to change block properties.' : 'Edits stay local until your host handles the save event.' }}</p>
        <p class="mg-fb__hint">Retry policy: deterministic. Actions are simulated; no credentials are used.</p>
        <ul v-if="errors.length" class="mg-fb__errors" role="alert"><li v-for="error in errors" :key="error">{{ error }}</li></ul>
        <div class="mg-fb__actions">
          <button type="button" class="mg-fb__primary" :disabled="mode !== 'Edit' || errors.length > 0" @click="save">Save draft</button>
          <button type="button" :disabled="!dirty" @click="reset">Reset</button>
        </div>
      </aside>
    </div>
    <section class="mg-fb__simulation" aria-label="Test rule">
      <div><p class="mg-fb__eyebrow">Dry run / synthetic event</p><label class="mg-fb__field">Test scenario
        <select aria-label="Test scenario" v-model="scenarioId"><option v-for="item in definition.scenarios" :key="item.id" :value="item.id">{{ item.label }}</option></select>
      </label></div>
      <button type="button" :disabled="errors.length > 0 || !scenario" @click="simulate">Test rule</button>
      <span class="mg-fb__muted">Cmd/Ctrl+Enter within this builder</span>
    </section>
    <p class="mg-fb__notice" role="status" aria-live="polite">{{ notice }}</p>
  </section>
</template>
