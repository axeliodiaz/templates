<script setup>
import { computed } from 'vue'
import MarginExampleTabs from '../MarginExampleTabs.vue'
import MarginGuidePreview from '../MarginGuidePreview.vue'
import FelixGuidePreview from '../agent-flame-graph/FelixGuidePreview.vue'
import PrlCopyBlock from '../pr-lifecycle/PrlCopyBlock.vue'
import IntelligentUiNotesBlock from '../intelligent-ui-notes/IntelligentUiNotesBlock.vue'
import AgentScreensDemo from './AgentScreensDemo.vue'
import agentsDef from './agents.json'
import tasksDef from './agent-tasks.json'
import skillsDef from './agent-skills.json'
import { agentsIntelligentUiSpec } from '../intelligent-ui-notes/agents.mjs'
import { agentTasksIntelligentUiSpec } from '../intelligent-ui-notes/agent-tasks.mjs'
import { agentSkillsIntelligentUiSpec } from '../intelligent-ui-notes/agent-skills.mjs'
import {
  AGENTS_SCREEN_SCHEMA,
  AGENT_TASKS_SCREEN_SCHEMA,
  AGENT_SKILLS_SCREEN_SCHEMA,
} from '../margin-example-schemas.mjs'

const props = defineProps({
  screen: { type: String, required: true },
  surface: { type: String, default: 'margin' },
})

const isFelix = computed(() => props.surface === 'felix')
const Preview = computed(() => (isFelix.value ? FelixGuidePreview : MarginGuidePreview))
const theme = computed(() => (isFelix.value ? 'felix' : 'margin'))
const definition = computed(() => (props.screen === 'tasks' ? tasksDef : props.screen === 'skills' ? skillsDef : agentsDef))
const schema = computed(() =>
  props.screen === 'tasks' ? AGENT_TASKS_SCREEN_SCHEMA : props.screen === 'skills' ? AGENT_SKILLS_SCREEN_SCHEMA : AGENTS_SCREEN_SCHEMA,
)
const jsonPath = computed(() =>
  props.screen === 'tasks'
    ? '.vitepress/theme/agent-screens/agent-tasks.json'
    : props.screen === 'skills'
      ? '.vitepress/theme/agent-screens/agent-skills.json'
      : '.vitepress/theme/agent-screens/agents.json',
)
const spec = computed(() => {
  if (props.screen === 'tasks') return agentTasksIntelligentUiSpec(props.surface)
  if (props.screen === 'skills') return agentSkillsIntelligentUiSpec(props.surface)
  return agentsIntelligentUiSpec(props.surface)
})

const copy = computed(() => {
  const tag = props.screen === 'tasks' ? 'AgentTasksScreen' : props.screen === 'skills' ? 'AgentSkillsScreen' : 'AgentsScreen'
  return {
    install: `import ${tag} from './agent-screens/${tag}.vue'\nimport './margin-agent-screens.css'\n\n<${tag} :definition="definition" theme="${theme.value}" />`,
    usage: `<${tag}\n  :definition="definition"\n  theme="${theme.value}"\n  @navigate="onNavigate"\n/>`,
  }
})

const when = {
  agents: {
    use: [
      'Showing every agent you run — who it is, what it does, and what it is doing right now.',
      'Pausing an agent, messaging it, or checking what it may use before you trust it with more.',
      'Adding a new agent to the team.',
    ],
    avoid: [
      'The tasks the agents work on — use Agent Tasks.',
      'What one agent may do in your apps — use a permissions surface.',
      'Spend across all agents over time — use a usage screen.',
    ],
  },
  tasks: {
    use: [
      'You talk to one orchestrator and want to see the work as tasks and projects.',
      'Understanding a task at a glance: where it is, what it made, and whether it needs you.',
    ],
    avoid: [
      'Watching agents, calls and traces — use Agent orchestration.',
      'Answering what waits on you — use an inbox.',
      'Moving issues through stages by hand — use a kanban.',
    ],
  },
  skills: {
    use: [
      'Showing what an agent knows how to do, where skills come from, and how often they run.',
      'Adding skills from a catalog, and switching ones off without removing them.',
      'Answering when a skill steps in and what it needs before you turn it on.',
    ],
    avoid: [
      'What the agent may do in your apps — use permissions.',
      'What it knows about you — use Memory panel.',
      'Connecting apps — use integrations.',
    ],
  },
}

const api = {
  agents: [
    ['definition', 'AgentsScreenDefinition', 'agents.json', 'Workspace, owner, agents, models, and colors.'],
    ['theme', '"margin" | "felix"', '"margin"', 'Token surface for the screen.'],
    ['loading / empty', 'boolean', 'false', 'Skeleton cards or the empty first-run state.'],
    ['navigate / pause / message / create / select', 'events', '—', 'Host-gated intents. Previews never call a network.'],
  ],
  tasks: [
    ['definition', 'AgentTasksDefinition', 'agent-tasks.json', 'Projects, tasks, asks, artifacts, and owner.'],
    ['theme', '"margin" | "felix"', '"margin"', 'Token surface for the screen.'],
    ['loading / empty', 'boolean', 'false', 'Skeleton rows or empty Active/Done copy.'],
    ['select / create / open-inbox / open-artifact / navigate', 'events', '—', 'Host-gated intents for the list and panel.'],
  ],
  skills: [
    ['definition', 'AgentSkillsDefinition', 'agent-skills.json', 'Installed and discoverable skills with runs and needs.'],
    ['theme', '"margin" | "felix"', '"margin"', 'Token surface for the screen.'],
    ['install / toggle / remove / create / select / navigate', 'events', '—', 'Host-gated skill actions.'],
  ],
}

const keys = {
  agents: [
    'J / K or arrows move from agent to agent. Enter opens the agent on the right.',
    'Left / Right move between status tabs and Grid / List.',
    'Escape closes New agent. Meta+Enter creates it.',
  ],
  tasks: [
    'J / K move rows when you are not typing. Arrows, Home, and End move the tree.',
    'Enter or Space opens a row or folds a group. C or N starts a new task.',
    'Left / Right switch Active / Done. Escape closes the new-task line.',
  ],
  skills: [
    'J / K or arrows move through Installed, then Discover. Enter opens the skill.',
    'Space on a switch turns the skill on or off. / focuses search.',
    'Left / Right move category filters. Escape closes New skill.',
  ],
}
</script>

<template>
  <div class="mg-ags-doc">
    <h2 id="preview-code">Preview / Code</h2>
    <MarginExampleTabs
      :definition="definition"
      :json-path="jsonPath"
      :schema-fields="schema"
      :code-snippet="copy.usage"
      :structure-id="`mg-ags-${screen}-structure`"
      :tabs-aria-label="screen"
    >
      <component :is="Preview" :label="`${isFelix ? 'Felix' : 'Margin'} · ${screen}`">
        <AgentScreensDemo :screen="screen" :theme="theme" :surface="surface" />
      </component>
    </MarginExampleTabs>

    <h2 id="when-to-use">When to use</h2>
    <ul>
      <li v-for="item in when[screen].use" :key="item">{{ item }}</li>
    </ul>

    <h2 id="when-not-to-use">When not to use</h2>
    <ul>
      <li v-for="item in when[screen].avoid" :key="item">{{ item }}</li>
    </ul>

    <h2 id="installation">Installation</h2>
    <p>Copy the Vue screen, shared chrome, and scoped stylesheet. Mount inside the {{ isFelix ? 'Felix' : "Margin Bootstrap 6" }} token surface.</p>
    <PrlCopyBlock :label="`Install ${screen}`" :code="copy.install" />

    <h2 id="usage">Usage</h2>
    <p>Pass a stable <code>definition</code>. Wire events to your host. The three screens share chrome, marks, and the runs chart.</p>
    <PrlCopyBlock label="Usage" :code="copy.usage" />

    <h2 id="api-reference">API reference</h2>
    <table class="mg-prl-schema-table">
      <thead>
        <tr><th>Prop / Event</th><th>Type</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        <tr v-for="[name, type, def, desc] in api[screen]" :key="name">
          <td><code>{{ name }}</code></td>
          <td><code>{{ type }}</code></td>
          <td><code>{{ def }}</code></td>
          <td>{{ desc }}</td>
        </tr>
      </tbody>
    </table>

    <h2 id="keyboard-interactions">Keyboard interactions</h2>
    <ul>
      <li v-for="item in keys[screen]" :key="item">{{ item }}</li>
    </ul>

    <h2 id="accessibility">Accessibility</h2>
    <ul>
      <li>The screen is a labelled region. Status, Needs you, and Off are written in text, not color alone.</li>
      <li>A polite live region announces counts, installs, and created tasks.</li>
      <li>Focus rings show for the keyboard. Touch targets are at least 44px and inputs use 16px type on small screens.</li>
    </ul>

    <h2 id="motion">Motion</h2>
    <p v-if="screen === 'agents'">Working marks twinkle, the status dot breathes, a new agent lands out of a blur, and the runs chart grows bar by bar. Reduced motion makes every change instant.</p>
    <p v-else-if="screen === 'tasks'">A new task grows in at the top of its project, the new-task line drops in, and group chevrons turn as they fold. Reduced motion skips the glide.</p>
    <p v-else>Install fills a ring, then the skill lands among yours. The runs chart grows from the baseline. Reduced motion fills the ring at once and skips the glow.</p>

    <h2 id="responsive-behavior">Responsive behavior</h2>
    <ul>
      <li>The layout is container-based: list and detail sit side by side when the container is wide, and stack when it is narrow.</li>
      <li>At 375px there is no horizontal overflow. Primary actions stay reachable and search fields use 16px type.</li>
      <li>Light and dark previews both keep AA contrast.</li>
    </ul>

    <h2 id="notes-for-ai">Notes for AI</h2>
    <ul>
      <li>Keep the three screens sharing chrome, pixel marks, and the runs chart.</li>
      <li>Use the JSON fixtures as the source of truth and keep events host-gated.</li>
      <li>Do not add credit lines to the public docs.</li>
    </ul>
    <IntelligentUiNotesBlock :spec="spec" />
  </div>
</template>
