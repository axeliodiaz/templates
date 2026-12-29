<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import AgentScreenChrome from './AgentScreenChrome.vue'
import defaultDefinition from './agent-tasks.json'
import {
  groupTasks,
  needsCount,
  relativeTime,
  stepProgress,
  taskAccessibleName,
} from './agent-screens-logic.mjs'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
  theme: { type: String, default: 'margin' },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
})

const emit = defineEmits(['select', 'create', 'open-inbox', 'open-artifact', 'navigate'])

const tasks = ref([])
const tab = ref(props.definition.defaultTab || 'active')
const selectedId = ref(props.definition.defaultSelected || null)
const folded = ref({})
const creating = ref(false)
const draftTitle = ref('')
const draftProject = ref(props.definition.projects?.[0] || 'Harbor')
const live = ref('')
const now = ref(Date.now())
const root = ref(null)
const titleInput = ref(null)
const panelTabs = ref(['task'])
const panelTab = ref('task')
const focusIndex = ref(0)
const justCreated = ref('')

function hydrate() {
  tasks.value = (props.definition.tasks || []).map((t) => ({ ...t, steps: (t.steps || []).map((s) => ({ ...s })) }))
  selectedId.value = props.empty ? null : (props.definition.defaultSelected || null)
  panelTabs.value = ['task']
  panelTab.value = 'task'
}
hydrate()
watch(() => props.definition, hydrate, { deep: true })

const visibleTasks = computed(() =>
  tasks.value.filter((t) => (tab.value === 'done' ? Boolean(t.done) : !t.done)),
)
const groups = computed(() => groupTasks(visibleTasks.value, props.definition.projects))
const selected = computed(() => tasks.value.find((t) => t.id === selectedId.value) || null)
const inboxCount = computed(() => tasks.value.reduce((n, t) => n + needsCount(t), 0))
const treeItems = computed(() => {
  const items = []
  for (const group of groups.value) {
    items.push({ kind: 'group', id: `g-${group.project}`, project: group.project, count: group.tasks.length })
    if (!folded.value[group.project]) {
      group.tasks.forEach((task, i) => items.push({ kind: 'task', id: task.id, task, pos: i + 1, size: group.tasks.length }))
    }
  }
  return items
})

function selectTask(id) {
  selectedId.value = id
  panelTabs.value = ['task']
  panelTab.value = 'task'
  emit('select', id)
}

function toggleGroup(project) {
  folded.value = { ...folded.value, [project]: !folded.value[project] }
}

function openCreate() {
  creating.value = true
  draftTitle.value = ''
  nextTick(() => titleInput.value?.focus())
}

function createTask() {
  const title = draftTitle.value.trim()
  if (!title) return
  const task = {
    id: `task-${Date.now()}`,
    title,
    project: draftProject.value,
    status: 'planning',
    statusText: 'Planning',
    goal: title,
    started: 'Today',
    updatedAt: Date.now(),
    steps: [{ label: 'Plan the work', done: false }],
    history: ['Created and waiting to start'],
    artifacts: [],
    decided: [],
  }
  tasks.value = [task, ...tasks.value]
  justCreated.value = task.id
  tab.value = 'active'
  selectTask(task.id)
  emit('create', task)
  live.value = `Task created in ${task.project}`
  draftTitle.value = ''
}

function decide(task) {
  const ask = task.asks?.[0]
  emit('open-inbox', task.id, ask?.id)
  emit('navigate', 'Inbox')
}

function openArtifact(name) {
  if (!selected.value) return
  if (!panelTabs.value.includes(name)) panelTabs.value = [...panelTabs.value, name]
  panelTab.value = name
  emit('open-artifact', selected.value.id, name)
}

function closePanelTab(name) {
  if (name === 'task') return
  panelTabs.value = panelTabs.value.filter((t) => t !== name)
  if (panelTab.value === name) panelTab.value = panelTabs.value[panelTabs.value.length - 1] || 'task'
  if (panelTabs.value.length === 0) {
    selectedId.value = null
    panelTabs.value = ['task']
  }
}

function moveFocus(delta) {
  const items = treeItems.value
  if (!items.length) return
  focusIndex.value = (focusIndex.value + delta + items.length) % items.length
  nextTick(() => root.value?.querySelector(`[data-tree="${items[focusIndex.value].id}"]`)?.focus())
}

function onKey(event) {
  const tag = event.target?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
  if (creating.value && event.key === 'Escape') {
    event.preventDefault()
    creating.value = false
    return
  }
  if (typing) {
    if (creating.value && event.key === 'Enter') {
      event.preventDefault()
      createTask()
    }
    return
  }
  if (event.key === 'j' || event.key === 'J') {
    event.preventDefault()
    moveFocus(1)
  } else if (event.key === 'k' || event.key === 'K') {
    event.preventDefault()
    moveFocus(-1)
  } else if (event.key === 'c' || event.key === 'n' || event.key === 'C' || event.key === 'N') {
    event.preventDefault()
    openCreate()
  } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && event.target?.closest?.('.ui-ags-tabs')) {
    tab.value = tab.value === 'active' ? 'done' : 'active'
  }
}

function onTreeKey(event, item) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveFocus(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveFocus(-1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    focusIndex.value = 0
    moveFocus(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    focusIndex.value = treeItems.value.length - 1
    nextTick(() => root.value?.querySelector(`[data-tree="${treeItems.value[focusIndex.value].id}"]`)?.focus())
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (item.kind === 'group') toggleGroup(item.project)
    else selectTask(item.task.id)
  } else if (event.key === 'ArrowRight' && item.kind === 'group') {
    event.preventDefault()
    if (folded.value[item.project]) toggleGroup(item.project)
    else moveFocus(1)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    if (item.kind === 'group') folded.value = { ...folded.value, [item.project]: true }
    else {
      const group = treeItems.value.find((x) => x.kind === 'group' && x.project === item.task.project)
      if (group) root.value?.querySelector(`[data-tree="${group.id}"]`)?.focus()
    }
  }
}

onMounted(() => {
  now.value = Date.now()
  root.value?.addEventListener('keydown', onKey)
})
onUnmounted(() => root.value?.removeEventListener('keydown', onKey))
</script>

<template>
  <section ref="root" class="ui-ags ui-ags--tasks" :data-theme="theme" aria-label="Tasks" tabindex="-1">
    <AgentScreenChrome
      :workspace="definition.workspace"
      :owner="definition.owner"
      current="Tasks"
      :inbox-count="inboxCount"
      :theme="theme"
      @navigate="emit('navigate', $event)"
    >
      <div class="ui-ags-layout">
        <div class="ui-ags-main">
          <header class="ui-ags-toolbar">
            <div class="ui-ags-titleline">
              <h2>Tasks <span>{{ visibleTasks.length }}</span></h2>
              <div class="ui-ags-tabs" role="tablist" aria-label="Task lists">
                <button type="button" role="tab" class="ui-ags-tab" :aria-selected="tab === 'active'" :class="{ 'is-on': tab === 'active' }" @click="tab = 'active'">Active</button>
                <button type="button" role="tab" class="ui-ags-tab" :aria-selected="tab === 'done'" :class="{ 'is-on': tab === 'done' }" @click="tab = 'done'">Done</button>
              </div>
            </div>
            <button type="button" class="ui-ags-primary" aria-label="New task" aria-keyshortcuts="C N" @click="openCreate">
              <span class="ui-ags-primary__full">+ New task</span>
              <span class="ui-ags-primary__short" aria-hidden="true">+</span>
            </button>
          </header>

          <form v-if="creating" class="ui-ags-newline" @submit.prevent="createTask">
            <input ref="titleInput" v-model="draftTitle" placeholder="Describe what you want done…" />
            <select v-model="draftProject" aria-label="Project">
              <option v-for="project in definition.projects" :key="project" :value="project">{{ project }}</option>
            </select>
            <button type="submit" class="ui-ags-primary" :disabled="!draftTitle.trim()">Create</button>
          </form>

          <p class="ui-ags-live" aria-live="polite">{{ live }}</p>

          <div v-if="loading" class="ui-ags-skel" aria-hidden="true">
            <div v-for="n in 6" :key="n" class="ui-ags-skel__row" />
          </div>
          <div v-else-if="empty || !visibleTasks.length" class="ui-ags-empty">
            <p>{{ tab === 'done' ? 'Nothing done yet.' : 'No active tasks. Start one and the orchestrator will pick it up.' }}</p>
            <button v-if="tab !== 'done'" type="button" class="ui-ags-primary" @click="openCreate">New task</button>
          </div>
          <div v-else class="ui-ags-tree" role="tree" aria-label="Tasks by project">
            <template v-for="item in treeItems" :key="item.id">
              <button
                v-if="item.kind === 'group'"
                type="button"
                class="ui-ags-group"
                role="treeitem"
                :aria-expanded="!folded[item.project]"
                :aria-level="1"
                :data-tree="item.id"
                @click="toggleGroup(item.project)"
                @keydown="onTreeKey($event, item)"
              >
                <span class="ui-ags-chevron" :class="{ 'is-closed': folded[item.project] }" aria-hidden="true">▾</span>
                {{ item.project }}
                <span>{{ item.count }}</span>
              </button>
              <button
                v-else
                type="button"
                class="ui-ags-row"
                :class="{ 'is-current': selectedId === item.task.id, 'is-new': justCreated === item.task.id }"
                role="treeitem"
                :aria-level="2"
                :aria-posinset="item.pos"
                :aria-setsize="item.size"
                :aria-current="selectedId === item.task.id ? 'true' : undefined"
                :aria-label="taskAccessibleName(item.task, now)"
                :data-tree="item.id"
                @click="selectTask(item.task.id)"
                @keydown="onTreeKey($event, item)"
              >
                <span class="ui-ags-ring" :style="{ '--p': stepProgress(item.task.steps).total ? (stepProgress(item.task.steps).done / stepProgress(item.task.steps).total) : 0 }" :class="{ 'is-plan': item.task.status === 'planning' }" aria-hidden="true" />
                <span class="ui-ags-row__title">{{ item.task.title }}</span>
                <span class="ui-ags-row__status">{{ item.task.done ? `Done · ${item.task.done}` : item.task.statusText }}</span>
                <span v-if="needsCount(item.task)" class="ui-ags-needs" @click.stop="decide(item.task)">Needs you</span>
                <span class="ui-ags-row__steps">{{ stepProgress(item.task.steps).label }}</span>
                <span class="ui-ags-row__arts">{{ item.task.artifacts?.length || 0 }}</span>
                <span class="ui-ags-row__time">{{ relativeTime(item.task.updatedAt, now) }}</span>
              </button>
            </template>
          </div>
        </div>

        <aside v-if="selected && !empty" class="ui-ags-detail" :aria-label="`${selected.title} details`">
          <div class="ui-ags-ptabs" role="tablist" aria-label="Task panel">
            <button
              v-for="name in panelTabs"
              :key="name"
              type="button"
              role="tab"
              class="ui-ags-ptab"
              :aria-selected="panelTab === name"
              @click="panelTab = name"
            >
              {{ name === 'task' ? selected.title : name }}
              <span v-if="name !== 'task'" class="ui-ags-ptab__x" role="button" :aria-label="`Close ${name}`" @click.stop="closePanelTab(name)">×</span>
            </button>
            <button type="button" class="ui-ags-iconbtn" aria-label="New tab" @click="openArtifact((selected.artifacts || [])[0] || 'notes.md')">+</button>
          </div>

          <div v-if="panelTab === 'task'">
            <p>{{ selected.goal }}</p>
            <div v-if="needsCount(selected)" class="ui-ags-decide">
              <div>
                <strong>Needs you</strong>
                <span>{{ needsCount(selected) }} decision waiting</span>
                <p>{{ selected.asks?.[0]?.question }}</p>
              </div>
              <button type="button" class="ui-ags-primary" :aria-label="`Decide: ${selected.asks?.[0]?.question || ''}`" @click="decide(selected)">Decide</button>
            </div>
            <dl class="ui-ags-kv">
              <div><dt>Status</dt><dd>{{ selected.statusText }} {{ stepProgress(selected.steps).label }}</dd></div>
              <div><dt>Project</dt><dd>{{ selected.project }}</dd></div>
              <div><dt>Started</dt><dd>{{ selected.started }}</dd></div>
            </dl>
            <section>
              <h3>Steps</h3>
              <ol class="ui-ags-steps">
                <li v-for="step in selected.steps" :key="step.label" :class="{ 'is-done': step.done, 'is-wait': !step.done && needsCount(selected) }">{{ step.label }}</li>
              </ol>
            </section>
            <section>
              <h3>What happened so far</h3>
              <ul class="ui-ags-history">
                <li v-for="line in selected.history || []" :key="line">{{ line }}</li>
              </ul>
            </section>
            <section>
              <h3>Artifacts {{ selected.artifacts?.length || 0 }}</h3>
              <div class="ui-ags-chips">
                <button v-for="name in selected.artifacts || []" :key="name" type="button" class="ui-ags-chipbtn" @click="openArtifact(name)">{{ name }}</button>
              </div>
            </section>
            <section v-if="selected.decided?.length">
              <h3>Decided</h3>
              <ul class="ui-ags-history">
                <li v-for="item in selected.decided" :key="item.question">{{ item.question }} {{ item.answer }} · {{ item.at }}</li>
              </ul>
            </section>
            <button type="button" class="ui-ags-link" @click="emit('navigate', 'Agents')">Show agents</button>
          </div>
          <div v-else class="ui-ags-artifact">
            <h3>{{ panelTab }}</h3>
            <pre>{{ definition.artifacts?.[panelTab]?.body || `${panelTab} preview` }}</pre>
          </div>
        </aside>
      </div>
    </AgentScreenChrome>
  </section>
</template>
