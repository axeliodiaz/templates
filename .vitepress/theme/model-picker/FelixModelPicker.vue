<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, useId, watch} from 'vue'
import modelPickerDef from './model-picker.json'

const props = defineProps({
  definition: { type: Object, default: () => modelPickerDef },
  disabled: { type: Boolean, default: false },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['apply'])
const instanceId = useId()
const profile = ref('')
const selectedId = ref('')
const appliedId = ref('')
const notice = ref('Preview only. No session is started.')
const picker = computed(() => props.definition.picker)
watch(() => props.definition, () => {
  profile.value = picker.value.defaultProfile
  selectedId.value = picker.value.defaultModelId
  appliedId.value = picker.value.defaultModelId
  notice.value = 'Preview only. No session is started.'
}, { immediate: true })
const visibleModels = computed(() => picker.value.models.filter(model => model.profile === profile.value))
const selectedModel = computed(() => picker.value.models.find(model => model.id === selectedId.value))
const appliedModel = computed(() => picker.value.models.find(model => model.id === appliedId.value))
const canApply = computed(() => !props.disabled && selectedModel.value?.available && selectedId.value !== appliedId.value)
function setProfile(value) {
  profile.value = value
  selectedId.value = visibleModels.value.find(model => model.available)?.id || ''
  notice.value = `Showing ${value} models. Review the selection before applying.`
}
function applyModel() {
  if (!canApply.value) return
  appliedId.value = selectedId.value
  notice.value = `${selectedModel.value.name} applied to the next Maestro run. Preview only.`
  emit('apply', { modelId: selectedId.value, profile: selectedModel.value.profile })
}
</script>

<template>
  <section ref="root" class="mg-mp" aria-label="Maestro model picker">
    <header class="mg-mp__header">
      <div><p class="mg-mp__eyebrow">Relay · Maestro / Model picker</p>
        <h3>{{ picker.title }}</h3><p>{{ picker.subtitle }}</p></div>
      <span class="mg-mp__badge">Before the run</span>
    </header>
    <p class="mg-mp__disclaimer">Synthetic model catalog · qualitative comparisons, not live prices or benchmarks.</p>
    <fieldset class="mg-mp__profiles" :disabled="disabled">
      <legend>Task profile</legend>
      <label v-for="item in picker.profiles" :key="item" :class="{ 'is-selected': profile === item }">
        <input type="radio" :name="`${instanceId}-profile`" :value="item" :checked="profile === item" @change="setProfile(item)" />{{ item }}
      </label>
    </fieldset>
    <div class="mg-mp__layout">
      <fieldset class="mg-mp__models" :disabled="disabled">
        <legend>Available models · {{ profile }}</legend>
        <label v-for="model in visibleModels" :key="model.id" class="mg-mp__card" :class="{ 'is-selected': selectedId === model.id, 'is-unavailable': !model.available }">
          <span class="mg-mp__card-head"><input v-model="selectedId" type="radio" :name="`${instanceId}-model`" :value="model.id" :disabled="!model.available" />
            <strong>{{ model.name }}</strong><span class="mg-mp__badge">{{ model.available ? (model.id === picker.defaultModelId ? 'Relay default' : model.profile) : 'Offline' }}</span></span>
          <span class="mg-mp__summary">{{ model.summary }}</span>
          <span class="mg-mp__metrics"><span>Speed<strong>{{ model.speed }}</strong></span><span>Quality<strong>{{ model.quality }}</strong></span><span>Cost<strong>{{ model.cost }}</strong></span></span>
          <span class="mg-mp__context">{{ model.context }} · {{ model.useCase }}</span>
        </label>
        <p v-if="!visibleModels.length">No models match this profile.</p>
      </fieldset>
      <aside class="mg-mp__decision" aria-label="Selection guidance">
        <p class="mg-mp__eyebrow">Next Maestro run</p>
        <h4>{{ selectedModel?.name || 'Choose an available model' }}</h4>
        <p>{{ selectedModel?.summary || 'Try another task profile.' }}</p>
        <dl v-if="selectedModel"><dt>Context window</dt><dd>{{ selectedModel.context }}</dd><dt>Best fit</dt><dd>{{ selectedModel.useCase }}</dd></dl>
        <p class="mg-mp__current">Applied: {{ appliedModel?.name || 'None' }}</p>
        <button type="button" :disabled="!canApply" @click="applyModel">{{ selectedId === appliedId && appliedId ? 'Already applied' : 'Use for next run' }}</button>
        <p class="mg-mp__hint">Selection affects the next run only. Existing Sessions keep their model.</p>
      </aside>
    </div>
    <p class="mg-mp__notice" role="status" aria-live="polite">{{ notice }}</p>
  </section>
</template>
