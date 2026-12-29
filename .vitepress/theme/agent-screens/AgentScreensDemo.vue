<script setup>
import { computed, inject, onMounted, onUnmounted, ref } from 'vue'
import AgentsScreen from './AgentsScreen.vue'
import AgentTasksScreen from './AgentTasksScreen.vue'
import AgentSkillsScreen from './AgentSkillsScreen.vue'
import agentsDef from './agents.json'
import tasksDef from './agent-tasks.json'
import skillsDef from './agent-skills.json'

const props = defineProps({
  screen: { type: String, default: 'agents' },
  theme: { type: String, default: 'margin' },
  surface: { type: String, default: 'margin' },
})

const dark = inject('marginGuidePreviewDark', ref(false))
const loading = ref(false)
const empty = ref(false)
const notice = ref('Synthetic Relay workspace — actions stay in this preview.')
const liveAgents = ref(structuredClone(agentsDef))
const liveTasks = ref(structuredClone(tasksDef))
let timer

const routes = computed(() => {
  const prefix = props.surface === 'felix' ? '/felix' : '/margin/examples'
  return {
    Agents: `${prefix}/agents`,
    Tasks: props.surface === 'felix' ? '/felix/agent-tasks' : '/margin/examples/agent-tasks',
    Skills: props.surface === 'felix' ? '/felix/agent-skills' : '/margin/examples/agent-skills',
  }
})

function onNavigate(label) {
  const href = routes.value[label]
  notice.value = href ? `Navigate to ${label}` : `${label} stays in this preview.`
  if (href && typeof window !== 'undefined') window.location.assign(href)
}

function onPause(agent, paused) {
  notice.value = `${agent.name} ${paused ? 'paused' : 'resumed'}`
}

function onArtifact(_taskId, name) {
  notice.value = `Opened ${name}`
}

function tick() {
  const builder = liveAgents.value.agents.find((a) => a.id === 'builder')
  if (builder?.status === 'working') {
    builder.doing = builder.doing?.includes('staging')
      ? 'Checking 48,210 ledger rows'
      : 'Running the ledger migration on staging'
  }
  const evals = liveTasks.value.tasks.find((t) => t.id === 'evals')
  if (evals) evals.updatedAt = Date.now()
}

onMounted(() => {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  timer = setInterval(tick, reduced ? 12000 : 5000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div
    class="lab b2-bs6 b2-margin mg-ags-demo"
    :class="{ 'lab-dark': dark, 'is-felix': theme === 'felix' }"
    :data-bs-theme="dark ? 'dark' : 'light'"
    :data-tpl="theme === 'felix' ? undefined : 'margin'"
  >
    <div class="mg-ags-demo__bar" role="toolbar" :aria-label="`${screen} demo controls`">
      <button type="button" class="mg-ags-demo__btn" :aria-pressed="loading" @click="loading = !loading; empty = false">
        {{ loading ? 'Loading on' : 'Loading off' }}
      </button>
      <button type="button" class="mg-ags-demo__btn" :aria-pressed="empty" @click="empty = !empty; loading = false">
        {{ empty ? 'Empty on' : 'Empty off' }}
      </button>
      <p class="mg-ags-demo__status" role="status">{{ notice }}</p>
    </div>
    <AgentsScreen
      v-if="screen === 'agents'"
      :definition="liveAgents"
      :theme="theme"
      :loading="loading"
      :empty="empty"
      @navigate="onNavigate"
      @pause="onPause"
      @message="notice = `Message ${$event.name}`"
      @create="notice = `Created ${$event.name}`"
    />
    <AgentTasksScreen
      v-else-if="screen === 'tasks'"
      :definition="liveTasks"
      :theme="theme"
      :loading="loading"
      :empty="empty"
      @navigate="onNavigate"
      @create="notice = `Created ${$event.title}`"
      @open-inbox="notice = 'Open Inbox to decide'"
      @open-artifact="onArtifact"
    />
    <AgentSkillsScreen
      v-else
      :definition="skillsDef"
      :theme="theme"
      @navigate="onNavigate"
      @install="notice = 'Installing skill'"
      @toggle="notice = 'Skill switched'"
      @create="notice = `Created ${$event.name}`"
    />
  </div>
</template>
