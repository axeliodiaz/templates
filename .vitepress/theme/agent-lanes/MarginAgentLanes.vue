<script setup>
import { useMarginExampleMotion } from '../margin-example-motion.mjs'
import {computed, ref, watch} from 'vue'
import agentLanesDef from './agent-lanes.json'

const props = defineProps({
  definition: { type: Object, default: () => agentLanesDef },
})
const root = ref(null)
useMarginExampleMotion(root)
const emit = defineEmits(['select', 'unblock'])
const filter = ref('all')
const selectedId = ref('')
const notice = ref('Synthetic mission · actions emit requests only.')
const filters = [
  { id: 'all', label: 'All lanes' },
  { id: 'running', label: 'Running' },
  { id: 'blocked', label: 'Blocked' },
]
const phases = computed(() => props.definition.lanes.flatMap(lane =>
  lane.phases.map(phase => ({ ...phase, owner: lane.name, laneId: lane.id })),
))
const visibleLanes = computed(() => props.definition.lanes.filter(lane =>
  filter.value === 'all' || lane.phases.some(phase => phase.status === filter.value),
))
const visiblePhases = computed(() => phases.value.filter(phase =>
  visibleLanes.value.some(lane => lane.id === phase.laneId),
))
const selected = computed(() => visiblePhases.value.find(phase => phase.id === selectedId.value))
const blocked = computed(() => phases.value.filter(phase => phase.status === 'blocked').length)
const running = computed(() => phases.value.filter(phase => phase.status === 'running').length)
const completed = computed(() => phases.value.filter(phase => phase.status === 'completed').length)
const dependency = computed(() => phases.value.find(phase => phase.id === selected.value?.dependsOn))

watch(() => props.definition, () => {
  filter.value = 'all'
  selectedId.value = props.definition.mission.defaultSelectedId
  notice.value = 'Synthetic mission · actions emit requests only.'
}, { immediate: true, deep: true })
watch(visiblePhases, next => {
  if (!next.some(phase => phase.id === selectedId.value)) selectedId.value = next[0]?.id || ''
}, { immediate: true })

function selectPhase(phase) {
  selectedId.value = phase.id
  notice.value = `${phase.owner} · ${phase.title} · ${phase.status}.`
  emit('select', { laneId: phase.laneId, phaseId: phase.id })
}
function navigate(event) {
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (!keys.includes(event.key)) return
  const buttons = [...event.currentTarget.querySelectorAll('button')]
  const index = buttons.indexOf(event.target)
  if (index < 0) return
  event.preventDefault()
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
    : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
  buttons[next].focus()
}
function requestUnblock() {
  if (selected.value?.status !== 'blocked') return
  const { id, laneId, dependsOn } = selected.value
  emit('unblock', { missionId: props.definition.mission.id, laneId, phaseId: id, dependsOn })
  notice.value = `Unblock requested for ${selected.value.title}. Waiting for the host to confirm; mission state is unchanged.`
}
function reset() {
  filter.value = 'all'
  selectedId.value = props.definition.mission.defaultSelectedId
  notice.value = 'View reset. Synthetic mission state is unchanged.'
}
function phaseStyle(phase) {
  return {
    gridColumn: `${phase.start + 1} / span ${phase.end - phase.start}`,
  }
}
</script>

<template>
  <section ref="root" class="mg-al" aria-label="Agent lanes mission timeline">
    <header class="mg-al__header">
      <div>
        <p class="mg-al__eyebrow">Relay · Agents / Mission timeline</p>
        <h3>{{ definition.mission.title }}</h3>
        <p class="mg-al__subtitle">{{ definition.mission.subtitle }}</p>
      </div>
      <span class="mg-al__mission-state">{{ blocked ? 'Blocked handoff' : running ? 'In progress' : 'Idle' }}</span>
    </header>

    <div class="mg-al__summary" aria-label="Mission summary">
      <span><strong>{{ definition.lanes.length }}</strong> lanes</span>
      <span><strong>{{ completed }}</strong> completed</span>
      <span><strong>{{ running }}</strong> running</span>
      <span><strong>{{ blocked }}</strong> blocked</span>
    </div>

    <div class="mg-al__toolbar">
      <div class="mg-al__filters" role="group" aria-label="Filter lanes">
        <button v-for="item in filters" :key="item.id" type="button"
          :aria-pressed="filter === item.id" @click="filter = item.id">{{ item.label }}</button>
      </div>
      <button type="button" class="mg-al__reset" @click="reset">Reset view</button>
    </div>

    <div class="mg-al__workspace">
      <div class="mg-al__timeline">
        <div class="mg-al__ruler" aria-hidden="true">
          <span>Owner / phase</span>
          <div><span v-for="tick in definition.mission.ticks" :key="tick">{{ tick }}</span></div>
        </div>
        <div v-for="lane in visibleLanes" :key="lane.id" class="mg-al__lane">
          <div class="mg-al__owner">
            <span class="mg-al__avatar" aria-hidden="true">{{ lane.name.slice(0, 1) }}</span>
            <div><strong>{{ lane.name }}</strong><small>{{ lane.role }}</small></div>
          </div>
          <div class="mg-al__track" role="group" :aria-label="`${lane.name} phases`"
            :style="{ '--mg-al-slots': definition.mission.slots }" @keydown="navigate">
            <button v-for="phase in lane.phases" :key="phase.id" type="button"
              class="mg-al__phase" :data-status="phase.status" :style="phaseStyle(phase)"
              :aria-pressed="selectedId === phase.id"
              :aria-label="`${lane.name}: ${phase.title}, ${phase.status}, ${phase.time}`"
              @click="selectPhase({ ...phase, laneId: lane.id, owner: lane.name })">
              <span class="mg-al__phase-state">{{ phase.status }}</span>
              <strong>{{ phase.title }}</strong>
              <small>{{ phase.time }}</small>
            </button>
          </div>
        </div>
        <p v-if="!visibleLanes.length" class="mg-al__empty">No {{ filter }} lanes. Choose All lanes to see the mission.</p>
        <p class="mg-al__legend">Completed · Running · Blocked · Queued<br />Select a phase to inspect ownership and handoffs.</p>
      </div>

      <aside v-if="selected" class="mg-al__detail" aria-label="Selected phase details">
        <p class="mg-al__eyebrow">Phase detail · {{ selected.status }}</p>
        <h4>{{ selected.title }}</h4>
        <p>{{ selected.detail }}</p>
        <dl>
          <div><dt>Owner</dt><dd>{{ selected.owner }}</dd></div>
          <div><dt>Window</dt><dd>{{ selected.time }}</dd></div>
          <div><dt>Worktree</dt><dd>{{ definition.mission.worktree }}</dd></div>
        </dl>
        <div v-if="dependency" class="mg-al__handoff">
          <small>{{ selected.status === 'blocked' ? 'Waiting on' : 'Follows' }}</small>
          <strong>{{ dependency.owner }} → {{ selected.owner }}</strong>
          <span>{{ dependency.title }} · {{ dependency.status }}</span>
        </div>
        <p v-if="selected.blocker" class="mg-al__blocker">{{ selected.blocker }}</p>
        <button v-if="selected.status === 'blocked'" class="mg-al__request" type="button" @click="requestUnblock">Request unblock</button>
        <small class="mg-al__hint">Synthetic preview · host confirms all changes.</small>
      </aside>
    </div>
    <p class="mg-al__notice" role="status" aria-live="polite" aria-atomic="true">{{ notice }}</p>
  </section>
</template>
