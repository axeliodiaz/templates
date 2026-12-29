<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import AgentPixelMark from './AgentPixelMark.vue'
import AgentRunsChart from './AgentRunsChart.vue'
import AgentScreenChrome from './AgentScreenChrome.vue'
import defaultDefinition from './agents.json'
import {
  agentAccessibleName,
  filterAgents,
  formatCost,
  statusCounts,
  statusSummary,
} from './agent-screens-logic.mjs'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
  theme: { type: String, default: 'margin' },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
})

const emit = defineEmits(['pause', 'message', 'create', 'navigate', 'select'])

const agents = ref([])
const view = ref(props.definition.defaultView || 'grid')
const tab = ref('all')
const openId = ref(props.definition.defaultOpen || null)
const creating = ref(false)
const draft = ref({ name: '', role: '', model: props.definition.models?.[0] || 'Opus 5.6', color: props.definition.colors?.[0] || '#3a5ec4' })
const live = ref('')
const reduced = ref(false)
const root = ref(null)
const nameInput = ref(null)
const justCreated = ref('')

function hydrate() {
  agents.value = (props.definition.agents || []).map((a) => ({ ...a }))
  openId.value = props.empty ? null : (props.definition.defaultOpen || agents.value[0]?.id || null)
}

hydrate()
watch(() => props.definition, hydrate, { deep: true })
watch(() => props.empty, (v) => { if (v) openId.value = null })

const visible = computed(() => filterAgents(agents.value, tab.value))
const counts = computed(() => statusCounts(agents.value))
const openAgent = computed(() => agents.value.find((a) => a.id === openId.value) || null)
const tabs = computed(() => [
  { id: 'all', label: 'All agents', count: agents.value.length },
  { id: 'working', label: 'Working', count: counts.value.working },
  { id: 'idle', label: 'Idle', count: counts.value.idle },
  { id: 'paused', label: 'Paused', count: counts.value.paused },
])

function announce() {
  live.value = statusSummary(agents.value)
}

function selectAgent(id) {
  openId.value = id
  emit('select', id)
}

function move(delta) {
  const list = visible.value
  if (!list.length) return
  const idx = Math.max(0, list.findIndex((a) => a.id === openId.value))
  const next = list[(idx + delta + list.length) % list.length]
  selectAgent(next.id)
  nextTick(() => root.value?.querySelector(`[data-agent="${next.id}"]`)?.focus())
}

function togglePause() {
  const agent = openAgent.value
  if (!agent) return
  const paused = agent.status !== 'paused'
  agent.status = paused ? 'paused' : 'idle'
  if (paused) agent.doing = ''
  emit('pause', { ...agent }, paused)
  announce()
}

function messageAgent() {
  if (!openAgent.value) return
  emit('message', { ...openAgent.value })
  emit('navigate', 'Thread')
}

function openCreate() {
  creating.value = true
  draft.value = { name: '', role: '', model: props.definition.models?.[0] || 'Opus 5.6', color: props.definition.colors?.[0] || '#3a5ec4' }
  nextTick(() => nameInput.value?.focus())
}

function closeCreate() {
  creating.value = false
}

function createAgent() {
  const name = draft.value.name.trim()
  if (!name) return
  const agent = {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `agent-${Date.now()}`,
    name,
    role: draft.value.role.trim() || 'New teammate',
    color: draft.value.color,
    model: draft.value.model,
    status: 'idle',
    lastRun: 'just now',
    runs: 0,
    cost: 0,
    daily: Array.from({ length: 14 }, () => 0),
    owner: props.definition.owner?.name,
    instructions: draft.value.role.trim() || 'New agent on the Relay team.',
    skills: [],
    apps: [],
    recent: [],
  }
  agents.value = [agent, ...agents.value]
  justCreated.value = agent.id
  selectAgent(agent.id)
  emit('create', agent)
  creating.value = false
  announce()
  live.value = `${agent.name} joined the team`
}

function onKey(event) {
  const tag = event.target?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable
  if (creating.value) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeCreate()
    }
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      createAgent()
    }
    return
  }
  if (typing) return
  if (['j', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
    event.preventDefault()
    move(1)
  } else if (['k', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'Enter' && openId.value) {
    event.preventDefault()
    selectAgent(openId.value)
  }
}

function onTabKey(event, list, current, setter) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  const idx = list.findIndex((item) => item.id === current)
  const next = list[(idx + (event.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length]
  setter(next.id)
}

onMounted(() => {
  reduced.value = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  announce()
  root.value?.addEventListener('keydown', onKey)
})
onUnmounted(() => root.value?.removeEventListener('keydown', onKey))
</script>

<template>
  <section
    ref="root"
    class="ui-ags ui-ags--agents"
    :data-theme="theme"
    aria-label="Agents"
    tabindex="-1"
  >
    <AgentScreenChrome
      :workspace="definition.workspace"
      :owner="definition.owner"
      current="Agents"
      :inbox-count="2"
      :theme="theme"
      @navigate="emit('navigate', $event)"
    >
      <div class="ui-ags-layout">
        <div class="ui-ags-main">
          <header class="ui-ags-toolbar">
            <div class="ui-ags-tabs" role="tablist" aria-label="Agent status">
              <button
                v-for="item in tabs"
                :key="item.id"
                type="button"
                role="tab"
                class="ui-ags-tab"
                :aria-selected="tab === item.id"
                :class="{ 'is-on': tab === item.id }"
                @click="tab = item.id"
                @keydown="onTabKey($event, tabs, tab, (id) => { tab = id })"
              >
                {{ item.label }} <span>{{ item.count }}</span>
              </button>
            </div>
            <div class="ui-ags-tools">
              <div class="ui-ags-seg" role="group" aria-label="View">
                <button type="button" class="ui-ags-iconbtn" :aria-pressed="view === 'grid'" aria-label="Grid" title="Grid" @click="view = 'grid'" @keydown="onTabKey($event, [{ id: 'grid' }, { id: 'list' }], view, (id) => { view = id })">▦</button>
                <button type="button" class="ui-ags-iconbtn" :aria-pressed="view === 'list'" aria-label="List" title="List" @click="view = 'list'">☰</button>
              </div>
              <button type="button" class="ui-ags-primary" aria-label="New agent" @click="openCreate">
                <span class="ui-ags-primary__full">+ New agent</span>
                <span class="ui-ags-primary__short" aria-hidden="true">+</span>
              </button>
            </div>
          </header>

          <p class="ui-ags-live" aria-live="polite">{{ live }}</p>

          <div v-if="loading" class="ui-ags-skel" aria-hidden="true">
            <div v-for="n in 4" :key="n" class="ui-ags-skel__card" />
          </div>
          <div v-else-if="empty || !agents.length" class="ui-ags-empty">
            <p>No agents yet. Add the first teammate to start handing off work.</p>
            <button type="button" class="ui-ags-primary" @click="openCreate">New agent</button>
          </div>
          <div v-else :class="view === 'grid' ? 'ui-ags-grid' : 'ui-ags-list'" role="list">
            <button
              v-for="agent in visible"
              :key="agent.id"
              type="button"
              class="ui-ags-card"
              :class="{ 'is-current': openId === agent.id, 'is-new': justCreated === agent.id, 'is-list': view === 'list' }"
              :data-agent="agent.id"
              :aria-current="openId === agent.id ? 'true' : undefined"
              :aria-label="agentAccessibleName(agent)"
              role="listitem"
              @click="selectAgent(agent.id)"
            >
              <AgentPixelMark :seed="agent.name" :color="agent.color" :twinkle="agent.status === 'working' && !reduced" />
              <span class="ui-ags-card__body">
                <strong>{{ agent.name }}</strong>
                <span class="ui-ags-card__role">{{ agent.role }}</span>
                <span class="ui-ags-card__meta">
                  <span>{{ agent.apps?.length || 0 }} apps</span>
                  <span>{{ agent.model }}</span>
                </span>
              </span>
              <span class="ui-ags-status" :data-status="agent.status">{{ agent.status === 'working' ? 'Working' : agent.status === 'idle' ? 'Idle' : 'Paused' }}</span>
              <span class="ui-ags-card__nums">{{ agent.runs }} runs · {{ formatCost(agent.cost) }}</span>
            </button>
          </div>
        </div>

        <aside v-if="openAgent && !empty" class="ui-ags-detail" :aria-label="`${openAgent.name} details`">
          <header class="ui-ags-detail__head">
            <AgentPixelMark :seed="openAgent.name" :color="openAgent.color" :twinkle="openAgent.status === 'working' && !reduced" />
            <div>
              <h2>{{ openAgent.name }}</h2>
              <p>{{ openAgent.role }}</p>
            </div>
            <button type="button" class="ui-ags-ghost" @click="messageAgent">Message</button>
            <button type="button" class="ui-ags-ghost" @click="togglePause">{{ openAgent.status === 'paused' ? 'Resume' : 'Pause' }}</button>
          </header>
          <dl class="ui-ags-kv">
            <div><dt>Status</dt><dd><i class="ui-ags-dot" :class="{ 'is-live': openAgent.status === 'working' && !reduced }" /> {{ openAgent.status === 'working' ? openAgent.doing : openAgent.status === 'paused' ? 'Paused' : `Idle · ${openAgent.lastRun || 'recently'}` }}</dd></div>
            <div><dt>Model</dt><dd>{{ openAgent.model }}</dd></div>
            <div><dt>Reports to</dt><dd>{{ openAgent.owner }}</dd></div>
          </dl>
          <AgentRunsChart :values="openAgent.daily || []" :label="`${openAgent.runs} this week · ${formatCost(openAgent.cost)}`" />
          <section>
            <h3>Instructions</h3>
            <p>{{ openAgent.instructions }}</p>
          </section>
          <section>
            <h3>Skills <button type="button" class="ui-ags-link" @click="emit('navigate', 'Skills')">Open skills</button></h3>
            <ul class="ui-ags-chips">
              <li v-for="skill in openAgent.skills || []" :key="skill">{{ skill }}</li>
            </ul>
          </section>
          <section>
            <h3>Can use <button type="button" class="ui-ags-link" @click="emit('navigate', 'Permissions')">Permissions</button></h3>
            <ul class="ui-ags-chips">
              <li v-for="app in openAgent.apps || []" :key="app">{{ app }}</li>
            </ul>
          </section>
          <section>
            <h3>Recent tasks</h3>
            <ul class="ui-ags-recent">
              <li v-for="item in openAgent.recent || []" :key="item.title">
                <span>{{ item.title }}</span>
                <time>{{ item.at }}</time>
              </li>
            </ul>
          </section>
        </aside>
        <aside v-else-if="loading" class="ui-ags-detail" aria-hidden="true">
          <div class="ui-ags-skel__line" /><div class="ui-ags-skel__line" /><div class="ui-ags-skel__line" />
        </aside>
      </div>
    </AgentScreenChrome>

    <div v-if="creating" class="ui-ags-modal" role="dialog" aria-modal="true" aria-labelledby="ags-new-agent">
      <form class="ui-ags-dialog" @submit.prevent="createAgent">
        <header>
          <AgentPixelMark :seed="draft.name || 'new'" :color="draft.color" />
          <div>
            <h2 id="ags-new-agent">New agent</h2>
            <p>Give it a job, then the apps it may use.</p>
          </div>
          <button type="button" class="ui-ags-iconbtn" aria-label="Close" @click="closeCreate">×</button>
        </header>
        <label>Name <input ref="nameInput" v-model="draft.name" required placeholder="e.g. Scout" /></label>
        <label>What does it do? <textarea v-model="draft.role" rows="3" placeholder="e.g. Finds leads that look like our best customers" /></label>
        <fieldset>
          <legend>Model</legend>
          <div class="ui-ags-models">
            <button
              v-for="model in definition.models"
              :key="model"
              type="button"
              class="ui-ags-chipbtn"
              :aria-pressed="draft.model === model"
              @click="draft.model = model"
            >{{ model }}</button>
          </div>
        </fieldset>
        <fieldset>
          <legend>Color</legend>
          <div class="ui-ags-colors">
            <button
              v-for="color in definition.colors"
              :key="color"
              type="button"
              class="ui-ags-swatch"
              :style="{ background: color }"
              :aria-label="`Color ${color}`"
              :aria-pressed="draft.color === color"
              @click="draft.color = color"
            />
          </div>
        </fieldset>
        <footer>
          <button type="button" class="ui-ags-ghost" @click="closeCreate">Cancel</button>
          <button type="submit" class="ui-ags-primary" :disabled="!draft.name.trim()">Create agent</button>
        </footer>
      </form>
    </div>
  </section>
</template>
