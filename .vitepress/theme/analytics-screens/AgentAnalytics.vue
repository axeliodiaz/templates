<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { areaPath, extent, formatCompact, linePath } from './chart.mjs'
import { AGENT_NAV, AGENT_PERIODS, AGENT_PROJECTS, AGENT_TABS, agentDataset } from './agent-data.mjs'

const props = defineProps({
  theme: { type: String, default: 'margin' },
  workspace: { type: String, default: 'Northline' },
  user: { type: Object, default: () => ({ name: 'Jordan Hale' }) },
  project: { type: String, default: 'Support Copilot' },
  projects: { type: Array, default: () => AGENT_PROJECTS },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
})

const emit = defineEmits(['navigate', 'tab', 'export', 'project'])

const projectName = ref(props.project)
const projectOpen = ref(false)
const tab = ref('Models')
const period = ref('7d')
const customOpen = ref(false)
const customFrom = ref('2026-02-17')
const customTo = ref('2026-03-09')
const hidden = ref([])
const isolated = ref(null)
const hoverModel = ref(null)
const hoverIndex = ref(null)
const rowIndex = ref(0)
const sidebarOpen = ref(true)
const activeNav = ref('usage')
const notice = ref('')
const settingsOpen = ref(false)
const reduced = ref(false)
const root = ref(null)
const chart = { w: 720, h: 240 }

watch(() => props.project, (value) => { if (value) projectName.value = value })

const FELIX_MODEL_COLORS = {
  sonnet: '#0f6f6e',
  opus: '#9a5b2e',
  gpt: '#1f7a62',
  gemini: '#5c4f86',
  haiku: '#9a4d62',
  deepseek: '#2f5f78',
}

const data = computed(() => {
  const dataset = agentDataset(period.value, projectName.value)
  if (props.theme !== 'felix') return dataset
  return {
    ...dataset,
    models: dataset.models.map((model) => ({
      ...model,
      color: FELIX_MODEL_COLORS[model.id] || model.color,
    })),
  }
})
const visibleModels = computed(() => {
  const list = data.value.models.filter((model) => !hidden.value.includes(model.id))
  if (isolated.value) return list.filter((model) => model.id === isolated.value)
  return list
})
const tokenTotal = computed(() => visibleModels.value.reduce((sum, model) => sum + (model.tokensValue || 0), 0).toLocaleString('en-US'))
const tokenExtent = computed(() => extent(visibleModels.value.flatMap((model) => model.daily)))

function pathFor(model) {
  const { min, max } = tokenExtent.value
  return linePath(model.daily, chart.w, chart.h, Math.min(0, min), max)
}
function areaFor(model) {
  const { min, max } = tokenExtent.value
  return areaPath(model.daily, chart.w, chart.h, Math.min(0, min), max)
}

const hoverReadout = computed(() => {
  if (hoverIndex.value == null) return null
  return {
    label: data.value.labels[hoverIndex.value],
    rows: visibleModels.value.map((model) => ({
      id: model.id,
      label: model.name,
      color: model.color,
      value: formatCompact(model.daily[hoverIndex.value]),
    })),
  }
})

function toggleLegend(id) {
  isolated.value = null
  hidden.value = hidden.value.includes(id) ? hidden.value.filter((item) => item !== id) : [...hidden.value, id]
  const model = data.value.models.find((item) => item.id === id)
  notice.value = hidden.value.includes(id) ? `${model.name} hidden.` : `${model.name} shown.`
}

function isolateRow(model) {
  isolated.value = isolated.value === model.id ? null : model.id
  notice.value = isolated.value ? `Chart shows ${model.name} only.` : 'Chart shows every visible model.'
}

function setPeriod(id) {
  period.value = id
  customOpen.value = id === 'custom'
  hoverIndex.value = null
  notice.value = id === 'custom' ? 'Custom range applied to the sample.' : `${AGENT_PERIODS.find((item) => item.id === id)?.label} selected.`
}

function chooseProject(name) {
  projectName.value = name
  projectOpen.value = false
  emit('project', name)
  notice.value = `${name} selected.`
}

function chooseTab(name) {
  tab.value = name
  emit('tab', name)
  notice.value = name === 'Models' ? 'Models is the open tab.' : `${name} opens here — this screen shows Models.`
}

function onNav(item) {
  activeNav.value = item.id
  emit('navigate', item.label)
  notice.value = item.id === 'usage' ? 'Model usage is the open page.' : `${item.label} opens here — this screen shows Model usage.`
}

function onTabsKey(event) {
  const index = AGENT_TABS.indexOf(tab.value)
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    const dir = event.key === 'ArrowRight' ? 1 : -1
    chooseTab(AGENT_TABS[(index + dir + AGENT_TABS.length) % AGENT_TABS.length])
  }
}

function onPeriodKey(event) {
  const index = AGENT_PERIODS.findIndex((item) => item.id === period.value)
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    const dir = event.key === 'ArrowRight' ? 1 : -1
    setPeriod(AGENT_PERIODS[(index + dir + AGENT_PERIODS.length) % AGENT_PERIODS.length].id)
  }
}

function onRowKey(event, index) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const dir = event.key === 'ArrowDown' ? 1 : -1
    const next = Math.min(data.value.models.length - 1, Math.max(0, index + dir))
    rowIndex.value = next
    root.value?.querySelector(`[data-row="${next}"]`)?.focus()
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    isolateRow(data.value.models[index])
  }
}

function onChartKey(event) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  const dir = event.key === 'ArrowRight' ? 1 : -1
  const current = hoverIndex.value ?? 0
  hoverIndex.value = Math.min(data.value.labels.length - 1, Math.max(0, current + dir))
}

function onDocClick(event) {
  if (!event.target.closest?.('[data-aa-menu]')) {
    projectOpen.value = false
    settingsOpen.value = false
  }
}

onMounted(() => {
  reduced.value = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  document.addEventListener('click', onDocClick)
})
onUnmounted(() => document.removeEventListener('click', onDocClick))

function faded(model) {
  if (!hoverModel.value) return false
  return hoverModel.value !== model.id
}
</script>

<template>
  <div class="ui-aa-shell">
  <section ref="root" class="ui-aa" :data-theme="theme" :data-reduced="reduced ? 'true' : 'false'" aria-label="Agent model usage">
    <aside class="ui-aa__side" :class="{ 'is-collapsed': !sidebarOpen }" aria-label="Workspace">
      <div class="ui-aa__brand">
        <span class="ui-aa__mark" aria-hidden="true">{{ workspace.slice(0, 1) }}</span>
        <strong v-if="sidebarOpen">{{ workspace }}</strong>
        <button type="button" class="ui-aa__iconbtn" :aria-label="sidebarOpen ? 'Collapse sidebar' : 'Open sidebar'" :aria-expanded="sidebarOpen ? 'true' : 'false'" @click="sidebarOpen = !sidebarOpen">{{ sidebarOpen ? '⟨' : '⟩' }}</button>
      </div>
      <nav aria-label="Agent pages">
        <button v-for="item in AGENT_NAV" :key="item.id" type="button" class="ui-aa__nav" :aria-current="activeNav === item.id ? 'page' : undefined" @click="onNav(item)">
          {{ sidebarOpen ? item.label : item.label.slice(0, 1) }}
        </button>
      </nav>
      <p class="ui-aa__user">{{ user.name }}</p>
    </aside>

    <div class="ui-aa__main">
      <header class="ui-aa__head">
        <div class="ui-aa__menuwrap" data-aa-menu>
          <button type="button" class="ui-aa__project" :aria-expanded="projectOpen ? 'true' : 'false'" aria-haspopup="listbox" @click="projectOpen = !projectOpen">{{ projectName }}</button>
          <ul v-if="projectOpen" class="ui-aa__menu" role="listbox" aria-label="Projects">
            <li v-for="item in projects" :key="item.name">
              <button type="button" role="option" :aria-selected="projectName === item.name ? 'true' : 'false'" @click="chooseProject(item.name)">
                <strong>{{ item.name }}</strong>
                <small>{{ item.sub }}</small>
              </button>
            </li>
            <li><button type="button" @click="notice = 'New project opens here.'; projectOpen = false">New project</button></li>
          </ul>
        </div>
        <div class="ui-aa__menuwrap" data-aa-menu>
          <button type="button" class="ui-aa__btn" :aria-expanded="settingsOpen ? 'true' : 'false'" @click="settingsOpen = !settingsOpen">Settings</button>
          <div v-if="settingsOpen" class="ui-aa__menu" role="menu">
            <button type="button" role="menuitem" @click="notice = 'Usage alerts stay local in this preview.'; settingsOpen = false">Usage alerts</button>
            <button type="button" role="menuitem" @click="notice = 'Cost center stays Northline.'; settingsOpen = false">Cost center</button>
          </div>
        </div>
      </header>

      <div class="ui-aa__tabs" role="tablist" aria-label="Project sections" @keydown="onTabsKey">
        <button v-for="name in AGENT_TABS" :key="name" type="button" role="tab" :aria-selected="tab === name ? 'true' : 'false'" :tabindex="tab === name ? 0 : -1" @click="chooseTab(name)">{{ name }}</button>
      </div>

      <div class="ui-aa__toolbar">
        <div class="ui-aa__periods" role="radiogroup" aria-label="Period" @keydown="onPeriodKey">
          <button v-for="item in AGENT_PERIODS" :key="item.id" type="button" role="radio" :aria-checked="period === item.id ? 'true' : 'false'" @click="setPeriod(item.id)">{{ item.label }}</button>
        </div>
        <div class="ui-aa__toolbar-end">
          <button type="button" class="ui-aa__btn" @click="emit('export', period); notice = 'model-usage.csv downloaded'">Export</button>
          <button type="button" class="ui-aa__btn" @click="notice = 'All runs open here'">Runs</button>
        </div>
      </div>

      <div v-if="customOpen" class="ui-aa__custom">
        <label>From <input v-model="customFrom" type="date" /></label>
        <label>To <input v-model="customTo" type="date" /></label>
        <button type="button" class="ui-aa__btn" @click="notice = `Custom range ${customFrom} to ${customTo}.`; customOpen = false">Apply</button>
      </div>

      <div class="ui-aa__stats" :aria-busy="loading ? 'true' : 'false'">
        <article>
          <p>Agent runs</p>
          <strong v-if="loading" class="ui-aa__skel" />
          <strong v-else-if="empty">–</strong>
          <strong v-else>{{ data.runs }} <span>{{ data.runDelta }}</span></strong>
        </article>
        <article>
          <p>Success rate</p>
          <strong v-if="loading" class="ui-aa__skel" />
          <strong v-else-if="empty">–</strong>
          <strong v-else>{{ data.success }} <span>{{ data.successDelta }}</span></strong>
        </article>
        <article>
          <p>Tokens used</p>
          <strong v-if="loading" class="ui-aa__skel" />
          <strong v-else-if="empty">–</strong>
          <strong v-else>{{ data.tokens }} <span>{{ data.tokenDelta }}</span></strong>
        </article>
        <article>
          <p>Most used model</p>
          <strong v-if="loading" class="ui-aa__skel" />
          <strong v-else-if="empty">–</strong>
          <strong v-else>{{ data.mostUsed }}</strong>
        </article>
      </div>

      <article class="ui-aa__card">
        <header>
          <div>
            <h3>Tokens by model</h3>
            <p v-if="!loading && !empty"><strong>{{ tokenTotal }}</strong> <span>{{ data.tokenDelta }}</span></p>
          </div>
          <button type="button" class="ui-aa__link" @click="notice = 'Every model’s usage opens here'">View all</button>
        </header>

        <div v-if="loading" class="ui-aa__skel ui-aa__skel--chart" />
        <div v-else-if="empty" class="ui-aa__empty">
          <h3>No runs yet</h3>
          <p>Once this project’s agents run, the tokens each model uses show up here day by day.</p>
        </div>
        <template v-else>
          <div class="ui-aa__legend" role="group" aria-label="Model lines">
            <button
              v-for="model in data.models"
              :key="model.id"
              type="button"
              :aria-pressed="(!hidden.includes(model.id) && (!isolated || isolated === model.id)) ? 'true' : 'false'"
              @click="toggleLegend(model.id)"
              @mouseenter="hoverModel = model.id"
              @mouseleave="hoverModel = null"
              @focus="hoverModel = model.id"
              @blur="hoverModel = null"
            >
              <i :style="{ background: model.color }" />{{ model.name }}
            </button>
          </div>
          <div class="ui-aa__chart" tabindex="0" role="img" :aria-label="`Tokens by model. ${hoverReadout ? hoverReadout.label : 'Arrow keys step through days.'}`" @keydown="onChartKey" @mouseleave="hoverIndex = null">
            <svg :viewBox="`0 0 ${chart.w} ${chart.h}`" preserveAspectRatio="none">
              <path v-for="model in visibleModels" :key="'a' + model.id" :d="areaFor(model)" :fill="model.color" :opacity="faded(model) ? 0.04 : 0.12" />
              <path v-for="model in visibleModels" :key="model.id" :d="pathFor(model)" fill="none" :stroke="model.color" stroke-width="2.4" :opacity="faded(model) ? 0.18 : 1" />
            </svg>
            <button
              v-for="(label, index) in data.labels"
              :key="label + index"
              type="button"
              class="ui-aa__hit"
              :style="{ left: `${(index / Math.max(data.labels.length - 1, 1)) * 100}%` }"
              :aria-label="`${label} token readout`"
              @mouseenter="hoverIndex = index"
              @focus="hoverIndex = index"
            />
            <div v-if="hoverReadout" class="ui-aa__tip" role="status">
              <strong>{{ hoverReadout.label }}</strong>
              <span v-for="row in hoverReadout.rows" :key="row.id"><i :style="{ background: row.color }" />{{ row.label }} {{ row.value }}</span>
            </div>
            <p class="ui-aa__axis"><span>{{ data.labels[0] }}</span><span>{{ data.labels[Math.floor(data.labels.length / 2)] }}</span><span>Today</span></p>
          </div>
        </template>
      </article>

      <div v-if="!empty" class="ui-aa__tablewrap">
        <table>
          <caption class="ui-aa__sr">Model usage for {{ projectName }}</caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Runs</th>
              <th scope="col">Tokens</th>
              <th scope="col" class="ui-aa__col-cost">Cost</th>
              <th scope="col" class="ui-aa__col-success">Success</th>
              <th scope="col" class="ui-aa__col-used">Last used</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading">
              <tr v-for="n in 4" :key="'sk' + n"><td colspan="6"><span class="ui-aa__skel" /></td></tr>
            </template>
            <tr
              v-for="(model, index) in data.models"
              v-else
              :key="model.id"
              role="row"
              tabindex="0"
              :data-row="index"
              :aria-label="`${model.name}, ${model.maker}, ${model.runsLabel} runs, ${model.tokensLabel} tokens, ${model.costLabel}, ${model.successLabel} success, last used ${model.lastUsed}`"
              :aria-selected="isolated === model.id ? 'true' : 'false'"
              @mouseenter="hoverModel = model.id"
              @mouseleave="hoverModel = null"
              @focus="hoverModel = model.id; rowIndex = index"
              @blur="hoverModel = null"
              @click="isolateRow(model)"
              @keydown="onRowKey($event, index)"
            >
              <td><strong>{{ model.name }}</strong> <small>{{ model.maker }}</small></td>
              <td>{{ model.runsLabel }} <span :data-dir="model.runDelta >= 0 ? 'up' : 'down'">{{ model.runDeltaLabel }}</span><i class="ui-aa__share" :style="{ width: model.sharePct + '%', background: model.color }" /></td>
              <td>{{ model.tokensLabel }} <span :data-dir="model.tokenDelta >= 0 ? 'up' : 'down'">{{ model.tokenDeltaLabel }}</span><i class="ui-aa__share" :style="{ width: model.sharePct + '%', background: model.color }" /></td>
              <td class="ui-aa__col-cost">{{ model.costLabel }}</td>
              <td class="ui-aa__col-success">{{ model.successLabel }}</td>
              <td class="ui-aa__col-used">{{ model.lastUsed }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="ui-aa__status" role="status">{{ notice }}</p>
    </div>
  </section>
  </div>
</template>
