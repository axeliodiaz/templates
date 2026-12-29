<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import AgentPixelMark from './AgentPixelMark.vue'
import AgentRunsChart from './AgentRunsChart.vue'
import AgentScreenChrome from './AgentScreenChrome.vue'
import defaultDefinition from './agent-skills.json'
import {
  draftSkillFromPrompt,
  filterSkills,
  parseSkillMarkdown,
  skillAccessibleName,
  skillCategories,
} from './agent-screens-logic.mjs'

const props = defineProps({
  definition: { type: Object, default: () => defaultDefinition },
  theme: { type: String, default: 'margin' },
})

const emit = defineEmits(['install', 'toggle', 'remove', 'create', 'select', 'navigate'])

const skills = ref([])
const selectedId = ref(props.definition.defaultSelected || null)
const category = ref('All')
const query = ref('')
const searchOpen = ref(false)
const creating = ref(false)
const createWay = ref('')
const draftText = ref('')
const live = ref('')
const installing = ref('')
const justInstalled = ref('')
const reduced = ref(false)
const root = ref(null)
const searchInput = ref(null)
const fileInput = ref(null)

function hydrate() {
  skills.value = (props.definition.skills || []).map((s) => ({ ...s }))
  selectedId.value = props.definition.defaultSelected || skills.value[0]?.id || null
}
hydrate()
watch(() => props.definition, hydrate, { deep: true })

const categories = computed(() => skillCategories(skills.value))
const installed = computed(() => filterSkills(skills.value, { category: category.value, query: query.value, installed: true }))
const discover = computed(() => filterSkills(skills.value, { category: category.value, query: query.value, installed: false }))
const selected = computed(() => skills.value.find((s) => s.id === selectedId.value) || null)
const walk = computed(() => [...installed.value, ...discover.value])

function selectSkill(id) {
  selectedId.value = id
  emit('select', id)
}

function toggleSkill(skill, event) {
  event?.stopPropagation()
  skill.enabled = !skill.enabled
  emit('toggle', skill.id, skill.enabled)
  live.value = `${skill.name} ${skill.enabled ? 'on' : 'off'}`
}

async function installSkill(skill, event) {
  event?.stopPropagation()
  if (installing.value) return
  installing.value = skill.id
  live.value = `Installing ${skill.name}`
  emit('install', skill.id)
  const wait = reduced.value ? 0 : 1400
  await new Promise((r) => setTimeout(r, wait))
  skill.installed = true
  skill.enabled = true
  skill.uses = skill.uses || 0
  skill.daily = skill.daily || Array.from({ length: 14 }, () => 0)
  installing.value = ''
  justInstalled.value = skill.id
  selectSkill(skill.id)
  live.value = `${skill.name}: Installed`
}

function removeSkill() {
  const skill = selected.value
  if (!skill || skill.source === 'builtin') return
  skill.installed = false
  emit('remove', skill.id)
  live.value = `${skill.name} removed`
}

function openCreate() {
  creating.value = true
  createWay.value = ''
  draftText.value = ''
}

function finishCreate(skill) {
  skills.value = [skill, ...skills.value]
  creating.value = false
  justInstalled.value = skill.id
  selectSkill(skill.id)
  emit('create', skill)
  live.value = `${skill.name} added`
}

function createFromDraft() {
  if (createWay.value === 'upload') return
  finishCreate(draftSkillFromPrompt(draftText.value))
}

function onFile(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => finishCreate(parseSkillMarkdown(String(reader.result || '')))
  reader.readAsText(file)
}

function move(delta) {
  const list = walk.value
  if (!list.length) return
  const idx = Math.max(0, list.findIndex((s) => s.id === selectedId.value))
  const next = list[(idx + delta + list.length) % list.length]
  selectSkill(next.id)
  nextTick(() => root.value?.querySelector(`[data-skill="${next.id}"]`)?.focus())
}

function onKey(event) {
  const tag = event.target?.tagName
  const typing = tag === 'INPUT' || tag === 'TEXTAREA'
  if (event.key === '/' && !typing) {
    event.preventDefault()
    searchOpen.value = true
    nextTick(() => searchInput.value?.focus())
    return
  }
  if (creating.value) {
    if (event.key === 'Escape') creating.value = false
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') createFromDraft()
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const ways = ['describe', 'write', 'upload', 'browse']
      const idx = Math.max(0, ways.indexOf(createWay.value))
      createWay.value = ways[(idx + (event.key === 'ArrowDown' ? 1 : -1) + ways.length) % ways.length]
    }
    return
  }
  if (typing) {
    if (event.key === 'Escape') {
      query.value = ''
      searchOpen.value = false
    }
    if (event.key === 'ArrowDown') move(1)
    return
  }
  if (['j', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
    event.preventDefault()
    move(1)
  } else if (['k', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'Enter' && selectedId.value) {
    selectSkill(selectedId.value)
  }
}

function onFilterKey(event) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  const idx = categories.value.indexOf(category.value)
  category.value = categories.value[(idx + (event.key === 'ArrowRight' ? 1 : -1) + categories.value.length) % categories.value.length]
}

onMounted(() => {
  reduced.value = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  root.value?.addEventListener('keydown', onKey)
})
onUnmounted(() => root.value?.removeEventListener('keydown', onKey))
</script>

<template>
  <section ref="root" class="ui-ags ui-ags--skills" :data-theme="theme" aria-label="Skills" tabindex="-1">
    <AgentScreenChrome
      :workspace="definition.workspace"
      :owner="definition.owner"
      current="Skills"
      :inbox-count="5"
      :theme="theme"
      @navigate="emit('navigate', $event)"
    >
      <div class="ui-ags-layout">
        <div class="ui-ags-main">
          <header class="ui-ags-toolbar">
            <h2>Skills</h2>
            <div class="ui-ags-tools">
              <label class="ui-ags-search" :class="{ 'is-open': searchOpen || query }">
                <span class="ui-ags-search__icon" aria-hidden="true">⌕</span>
                <input
                  ref="searchInput"
                  v-model="query"
                  type="search"
                  placeholder="Search skills"
                  aria-label="Search skills"
                  @focus="searchOpen = true"
                />
              </label>
              <button type="button" class="ui-ags-primary" aria-label="New skill" @click="openCreate">
                <span class="ui-ags-primary__full">+ New skill</span>
                <span class="ui-ags-primary__short" aria-hidden="true">+</span>
              </button>
            </div>
          </header>

          <div class="ui-ags-filters" role="tablist" aria-label="Skill categories">
            <button
              v-for="item in categories"
              :key="item"
              type="button"
              role="tab"
              class="ui-ags-tab"
              :aria-selected="category === item"
              :class="{ 'is-on': category === item }"
              @click="category = item"
              @keydown="onFilterKey"
            >{{ item }}</button>
          </div>

          <p class="ui-ags-live" aria-live="polite">{{ live }}</p>

          <section>
            <h3>Installed <span>{{ installed.length }}</span></h3>
            <div class="ui-ags-grid ui-ags-grid--skills">
              <article
                v-for="skill in installed"
                :key="skill.id"
                class="ui-ags-skill"
                :class="{ 'is-current': selectedId === skill.id, 'is-new': justInstalled === skill.id, 'is-off': skill.enabled === false }"
              >
                <button
                  type="button"
                  class="ui-ags-skill__open"
                  :data-skill="skill.id"
                  :aria-label="skillAccessibleName(skill)"
                  :aria-current="selectedId === skill.id ? 'true' : undefined"
                  @click="selectSkill(skill.id)"
                >
                  <strong>{{ skill.name }}</strong>
                  <span>{{ skill.description }}</span>
                  <small>{{ skill.source === 'yours' ? 'Yours' : skill.source === 'community' ? skill.author : 'Built-in' }}</small>
                </button>
                <button
                  type="button"
                  class="ui-ags-switch"
                  role="switch"
                  :aria-checked="skill.enabled !== false"
                  :aria-label="`${skill.name}: ${skill.enabled === false ? 'Turn on' : 'Turn off'}`"
                  @click="toggleSkill(skill, $event)"
                >
                  <i />
                </button>
              </article>
            </div>
          </section>

          <section>
            <h3>Discover <span>{{ discover.length }}</span></h3>
            <p class="ui-ags-muted">Skills others use — add one and your agent can do it right away.</p>
            <div class="ui-ags-grid ui-ags-grid--skills">
              <article v-for="skill in discover" :key="skill.id" class="ui-ags-skill" :class="{ 'is-current': selectedId === skill.id }">
                <button
                  type="button"
                  class="ui-ags-skill__open"
                  :data-skill="skill.id"
                  :aria-label="skillAccessibleName(skill)"
                  @click="selectSkill(skill.id)"
                >
                  <strong>{{ skill.name }}</strong>
                  <span>{{ skill.description }}</span>
                  <small>{{ skill.source === 'community' ? skill.author : 'Built-in' }} · {{ skill.installs }} use it</small>
                </button>
                <button
                  type="button"
                  class="ui-ags-install"
                  :class="{ 'is-busy': installing === skill.id }"
                  :aria-label="`Install ${skill.name}`"
                  @click="installSkill(skill, $event)"
                >
                  <span v-if="installing === skill.id" class="ui-ags-ring is-fill" aria-hidden="true" />
                  <span v-else>+</span>
                </button>
              </article>
            </div>
          </section>
        </div>

        <aside v-if="selected" class="ui-ags-detail" :aria-label="`${selected.name} details`">
          <header class="ui-ags-detail__head">
            <AgentPixelMark :seed="selected.name" color="#c44b8a" />
            <div>
              <h2>{{ selected.name }}</h2>
              <p>{{ selected.source === 'yours' ? `Yours · v${selected.version || '1.0'}` : selected.source === 'community' ? selected.author : 'Built-in' }}</p>
            </div>
          </header>
          <p>{{ selected.description }}</p>
          <div class="ui-ags-detail__actions">
            <button v-if="selected.installed" type="button" class="ui-ags-ghost" @click="toggleSkill(selected)">{{ selected.enabled === false ? 'Turn on' : 'Turn off' }}</button>
            <button v-if="selected.installed && selected.source !== 'builtin'" type="button" class="ui-ags-ghost" @click="removeSkill">Remove</button>
            <button v-if="!selected.installed" type="button" class="ui-ags-primary" @click="installSkill(selected)">Install</button>
          </div>
          <AgentRunsChart v-if="selected.daily" :values="selected.daily" :label="`${selected.uses || 0} this week`" />
          <section>
            <h3>Steps in when you say</h3>
            <ul class="ui-ags-quotes">
              <li v-for="line in selected.triggers || []" :key="line">“{{ line }}”</li>
            </ul>
          </section>
          <section>
            <h3>What it does</h3>
            <ol class="ui-ags-steps">
              <li v-for="step in selected.steps || []" :key="step">{{ step }}</li>
            </ol>
          </section>
          <section>
            <h3>What it needs <button type="button" class="ui-ags-link" @click="emit('navigate', 'Permissions')">Open permissions</button></h3>
            <ul class="ui-ags-chips">
              <li v-for="need in selected.needs || []" :key="need">{{ need }}</li>
            </ul>
          </section>
          <section v-if="selected.usedIn?.length">
            <h3>Run lately</h3>
            <ul class="ui-ags-recent">
              <li v-for="item in selected.usedIn" :key="item.task"><span>{{ item.task }}</span><time>{{ item.at }}</time></li>
            </ul>
          </section>
        </aside>
      </div>
    </AgentScreenChrome>

    <div v-if="creating" class="ui-ags-modal" role="dialog" aria-modal="true" aria-labelledby="ags-new-skill">
      <div class="ui-ags-dialog">
        <header>
          <div>
            <h2 id="ags-new-skill">New skill</h2>
            <p>Teach your agent something it can do again and again.</p>
          </div>
          <button type="button" class="ui-ags-iconbtn" aria-label="Close" @click="creating = false">×</button>
        </header>
        <div v-if="!createWay" class="ui-ags-ways">
          <button type="button" @click="createWay = 'describe'"><strong>Describe it</strong><span>Say what it should do — your agent writes it.</span></button>
          <button type="button" @click="createWay = 'write'"><strong>Write it yourself</strong><span>Name, when to use it and the steps.</span></button>
          <button type="button" @click="createWay = 'upload'; fileInput?.click()"><strong>Upload a file</strong><span>A SKILL.md or a .zip with its files.</span></button>
          <button type="button" @click="creating = false; category = 'All'"><strong>Browse skills</strong><span>Skills others use, ready to add.</span></button>
        </div>
        <form v-else-if="createWay !== 'upload'" @submit.prevent="createFromDraft">
          <label>
            {{ createWay === 'describe' ? 'Describe the skill' : 'Write the skill' }}
            <textarea v-model="draftText" rows="5" />
          </label>
          <p v-if="createWay === 'describe'" class="ui-ags-drafting">
            <AgentPixelMark seed="drafter" color="#3a5ec4" :twinkle="!reduced" />
            Drafting name, use, and steps
          </p>
          <footer>
            <button type="button" class="ui-ags-ghost" @click="createWay = ''">Back</button>
            <button type="submit" class="ui-ags-primary">Create skill</button>
          </footer>
        </form>
        <input ref="fileInput" class="ui-ags-file" type="file" accept=".md,.txt,.zip" @change="onFile" />
      </div>
    </div>
  </section>
</template>
