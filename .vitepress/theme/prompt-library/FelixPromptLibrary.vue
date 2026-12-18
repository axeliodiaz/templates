<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, onBeforeUnmount, onMounted, reactive, ref, watch} from 'vue'
import promptLibraryDef from './prompt-library.json'

const props = defineProps({
  definition: {
    type: Object,
    default: () => promptLibraryDef,
  },
  theme: {
    type: String,
    default: 'margin',
  },
  shortcuts: {
    type: Boolean,
    default: true,
  },
})
const root = ref(null)
useMarginExampleMotion(root)

const emit = defineEmits(['insert', 'copy'])

const filter = ref('All')
const selectedId = ref(props.definition.library.playbooks[0]?.id || '')
const notice = ref('Preview only. Nothing is sent to Maestro from this doc.')
const copied = ref(false)

const values = reactive({})

function seedValues() {
  for (const playbook of props.definition.library.playbooks) {
    values[playbook.id] = Object.fromEntries(
      playbook.variables.map((variable) => [variable.key, variable.example || '']),
    )
  }
}

seedValues()

const filters = computed(() => props.definition.library.filters || ['All'])

const visiblePlaybooks = computed(() => {
  return props.definition.library.playbooks.filter((playbook) => {
    return filter.value === 'All' || playbook.category === filter.value
  })
})

watch(
  visiblePlaybooks,
  (next) => {
    if (!next.some((playbook) => playbook.id === selectedId.value)) {
      selectedId.value = next[0]?.id || ''
    }
  },
  { immediate: true },
)

const selectedPlaybook = computed(() => {
  return props.definition.library.playbooks.find((playbook) => playbook.id === selectedId.value) || null
})

const selectedValues = computed(() => {
  return selectedPlaybook.value ? values[selectedPlaybook.value.id] || {} : {}
})

const missingRequired = computed(() => {
  if (!selectedPlaybook.value) return []
  return selectedPlaybook.value.variables.filter((variable) => {
    return variable.required && !String(selectedValues.value[variable.key] || '').trim()
  })
})

const assembledPrompt = computed(() => {
  if (!selectedPlaybook.value) return ''
  return selectedPlaybook.value.template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return String(selectedValues.value[key] || '').trim()
  })
})

const canInsert = computed(() => {
  return Boolean(selectedPlaybook.value && missingRequired.value.length === 0)
})

const characterCount = computed(() => assembledPrompt.value.length)

function setValue(key, value) {
  if (!selectedPlaybook.value) return
  values[selectedPlaybook.value.id][key] = value
}

function insertPrompt(source = 'button') {
  if (!canInsert.value || !selectedPlaybook.value) return
  notice.value = `Inserted "${selectedPlaybook.value.title}" into Maestro using ${source}.`
  emit('insert', {
    playbookId: selectedPlaybook.value.id,
    values: { ...selectedValues.value },
    prompt: assembledPrompt.value,
    source,
  })
}

async function copyPrompt() {
  if (!selectedPlaybook.value) return
  try {
    await navigator.clipboard.writeText(assembledPrompt.value)
    copied.value = true
    notice.value = `Copied "${selectedPlaybook.value.title}" with inline values applied.`
    emit('copy', {
      playbookId: selectedPlaybook.value.id,
      values: { ...selectedValues.value },
      prompt: assembledPrompt.value,
    })
    window.setTimeout(() => {
      copied.value = false
    }, 1400)
  } catch {
    notice.value = 'Copy is unavailable in this browser context.'
  }
}

function onKeydown(event) {
  if (!props.shortcuts) return
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && canInsert.value) {
    event.preventDefault()
    insertPrompt('shortcut')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <section ref="root" class="mg-pl" :data-theme="theme" aria-label="Prompt library">
    <header class="mg-pl__top">
      <div>
        <p class="mg-pl__eyebrow">Relay · Maestro</p>
        <h3 class="mg-pl__title">{{ definition.library.title }}</h3>
        <p class="mg-pl__subtitle">{{ definition.library.subtitle }}</p>
      </div>
      <div class="mg-pl__summary" aria-label="Prompt library summary">
        <strong>{{ definition.library.playbooks.length }}</strong>
        <span>playbooks</span>
      </div>
    </header>

    <div class="mg-pl__filters" role="tablist" aria-label="Prompt library categories">
      <button
        v-for="item in filters"
        :key="item"
        type="button"
        role="tab"
        class="mg-pl__filter"
        :class="{ 'is-active': filter === item }"
        :aria-selected="filter === item"
        @click="filter = item"
      >
        {{ item }}
      </button>
    </div>

    <div class="mg-pl__layout">
      <div class="mg-pl__rail" aria-label="Available playbooks">
        <button
          v-for="playbook in visiblePlaybooks"
          :key="playbook.id"
          type="button"
          class="mg-pl__card"
          :class="{ 'is-active': selectedId === playbook.id }"
          :aria-pressed="selectedId === playbook.id"
          @click="selectedId = playbook.id"
        >
          <div class="mg-pl__card-top">
            <span class="mg-pl__card-category">{{ playbook.category }}</span>
            <span class="mg-pl__card-model">{{ playbook.model }}</span>
          </div>
          <strong>{{ playbook.title }}</strong>
          <p>{{ playbook.summary }}</p>
          <div class="mg-pl__chips" aria-hidden="true">
            <span v-for="tag in playbook.tags" :key="tag">{{ tag }}</span>
          </div>
          <small>{{ playbook.variables.length }} variables · {{ playbook.shortcut }}</small>
        </button>
      </div>

      <div v-if="selectedPlaybook" class="mg-pl__composer">
        <section class="mg-pl__panel" aria-label="Prompt variables">
          <div class="mg-pl__panel-head">
            <div>
              <p class="mg-pl__eyebrow">Variables</p>
              <h4>{{ selectedPlaybook.title }}</h4>
            </div>
            <span class="mg-pl__kbd">{{ selectedPlaybook.shortcut }}</span>
          </div>
          <div class="mg-pl__fields">
            <label
              v-for="variable in selectedPlaybook.variables"
              :key="variable.key"
              class="mg-pl__field"
            >
              <span>
                {{ variable.label }}
                <strong v-if="variable.required">*</strong>
              </span>
              <input
                :value="selectedValues[variable.key]"
                type="text"
                :placeholder="variable.example"
                :aria-label="variable.label"
                @input="setValue(variable.key, $event.target.value)"
              />
              <small>&#123;&#123;{{ variable.key }}&#125;&#125;</small>
            </label>
          </div>
          <p v-if="missingRequired.length" class="mg-pl__validation" role="alert">
            Fill {{ missingRequired.map((item) => item.label).join(', ') }} to enable insertion.
          </p>
          <p v-else class="mg-pl__validation mg-pl__validation--ok" role="status">
            Ready to insert into Maestro with inline values assembled.
          </p>
        </section>

        <section class="mg-pl__panel" aria-label="Assembled preview">
          <div class="mg-pl__panel-head">
            <div>
              <p class="mg-pl__eyebrow">Assembled preview</p>
              <h4>Final prompt</h4>
            </div>
            <span class="mg-pl__count">{{ characterCount }} chars</span>
          </div>
          <pre class="mg-pl__preview"><code>{{ assembledPrompt }}</code></pre>
          <div class="mg-pl__actions">
            <button type="button" class="mg-pl__btn mg-pl__btn--primary" :disabled="!canInsert" @click="insertPrompt()">
              Insert into Maestro
            </button>
            <button type="button" class="mg-pl__btn" @click="copyPrompt">
              {{ copied ? 'Copied' : 'Copy prompt' }}
            </button>
          </div>
          <p class="mg-pl__footnote">
            Shortcut: <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>Enter</kbd> inserts the selected prompt when required fields are filled.
          </p>
        </section>
      </div>
    </div>

    <p class="mg-pl__notice" role="status">{{ notice }}</p>
  </section>
</template>
