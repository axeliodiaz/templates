<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import fixture from './file-browser.json'

const props = defineProps({
  mode: { type: String, default: 'files' },
  theme: { type: String, default: 'margin' },
  loading: { type: Boolean, default: false },
  empty: { type: Boolean, default: false },
  folder: { type: String, default: '' },
  workspace: { type: String, default: fixture.workspace },
  user: { type: Object, default: () => fixture.user },
})

const emit = defineEmits(['navigate'])

const folders = ref(clone(fixture.folders))
const templates = ref(clone(fixture.templates))
const view = ref(props.mode === 'folder' ? 'folder' : 'files')
const openFolderId = ref(props.folder || fixture.defaultFolder)
const folderTab = ref('all')
const templateTab = ref('all')
const typeFilters = ref([])
const typeOpen = ref(false)
const sortDir = ref('asc')
const layout = ref('grid')
const query = ref('')
const shellQuery = ref('')
const sidebarOpen = ref(true)
const notice = ref('')
const selectedFileId = ref(null)
const workOpen = ref(false)
const searchOpen = ref(false)
const root = ref(null)
const reduced = ref(false)

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

const openFolder = computed(() => folders.value.find((f) => f.id === openFolderId.value) || folders.value[0])
const selectedFile = computed(() => openFolder.value?.files.find((f) => f.id === selectedFileId.value) || null)

const visibleFolders = computed(() => {
  let list = folders.value.slice()
  if (folderTab.value === 'shared') list = list.filter((f) => f.visibility === 'shared')
  if (folderTab.value === 'private') list = list.filter((f) => f.visibility === 'private')
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((f) => f.name.toLowerCase().includes(q))
  list.sort((a, b) => a.name.localeCompare(b.name) * (sortDir.value === 'asc' ? 1 : -1))
  return list
})

const visibleTemplates = computed(() => {
  let list = templates.value.slice()
  if (templateTab.value === 'mine') list = list.filter((t) => t.scope === 'mine')
  if (templateTab.value === 'shared') list = list.filter((t) => t.scope === 'shared')
  if (typeFilters.value.length) list = list.filter((t) => typeFilters.value.includes(t.type))
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((t) => t.name.toLowerCase().includes(q) || t.owner.toLowerCase().includes(q))
  list.sort((a, b) => a.name.localeCompare(b.name) * (sortDir.value === 'asc' ? 1 : -1))
  return list
})

const visibleFiles = computed(() => {
  const files = openFolder.value?.files || []
  const q = query.value.trim().toLowerCase()
  const list = q ? files.filter((f) => f.name.toLowerCase().includes(q)) : files.slice()
  list.sort((a, b) => a.name.localeCompare(b.name) * (sortDir.value === 'asc' ? 1 : -1))
  return list
})

watch(
  () => [props.mode, props.folder, props.empty, props.loading],
  () => {
    view.value = props.mode === 'folder' ? 'folder' : 'files'
    if (props.folder) openFolderId.value = props.folder
    selectedFileId.value = null
    workOpen.value = false
  },
)

function announce(text) {
  notice.value = text
}

function navigate(label) {
  emit('navigate', label)
  announce(`Navigate: ${label}`)
  if (label === 'Folders' || label === 'Files') {
    view.value = 'files'
    selectedFileId.value = null
    workOpen.value = false
  }
  const project = folders.value.find((f) => f.name === label)
  if (project) openFolderById(project.id)
}

function openFolderById(id) {
  openFolderId.value = id
  view.value = 'folder'
  selectedFileId.value = null
  workOpen.value = false
  const folder = folders.value.find((f) => f.id === id)
  announce(`Opened ${folder?.name || 'folder'}`)
}

function createFolder() {
  const folder = {
    id: `folder-${Date.now()}`,
    name: 'Untitled folder',
    visibility: 'private',
    updated: 'Just now',
    files: [],
  }
  folders.value = [...folders.value, folder]
  announce('Created Untitled folder')
}

function addTemplate() {
  templates.value = [
    ...templates.value,
    {
      id: `tpl-${Date.now()}`,
      name: 'Untitled',
      kind: 'doc',
      ext: 'DOC',
      type: 'Document',
      owner: props.user.name,
      scope: 'mine',
    },
  ]
  announce('Added Untitled template')
}

function toggleSort() {
  sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  announce(sortDir.value === 'asc' ? 'Sorted A to Z' : 'Sorted Z to A')
}

function toggleType(type) {
  typeFilters.value = typeFilters.value.includes(type)
    ? typeFilters.value.filter((t) => t !== type)
    : [...typeFilters.value, type]
}

function openFile(file) {
  selectedFileId.value = file.id
  workOpen.value = true
  announce(`Opened ${file.name}`)
}

function uploadFile() {
  if (!openFolder.value) return
  const file = {
    id: `file-${Date.now()}`,
    name: 'Uploaded-Notes',
    kind: 'doc',
    ext: 'DOC',
    meta: 'Document · Just now',
    owner: props.user.name,
    preview: ['Uploaded in this preview only'],
  }
  openFolder.value.files = [...openFolder.value.files, file]
  announce('Uploaded Uploaded-Notes')
}

async function shareFolder() {
  announce('Link copied')
}

function workInFolder() {
  announce('Started a chat in this folder')
  navigate('New chat')
}

function closeWork() {
  workOpen.value = false
  selectedFileId.value = null
}

function onKey(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = true
    nextTick(() => root.value?.querySelector('.fb-shell-search input')?.focus())
  }
  if (event.key === 'Escape') {
    typeOpen.value = false
    searchOpen.value = false
    if (workOpen.value) closeWork()
  }
}

onMounted(() => {
  reduced.value = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
})

const initials = computed(() =>
  props.user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(),
)
</script>

<template>
  <div class="ui-fb-shell">
  <div
    ref="root"
    class="ui-fb"
    :class="[`ui-fb--${theme}`, { 'is-sidebar-collapsed': !sidebarOpen, 'is-reduced': reduced }]"
    :data-view="view"
  >
    <aside class="ui-fb__sidebar" :aria-hidden="!sidebarOpen" aria-label="Workspace">
      <div class="ui-fb__brand">
        <span class="ui-fb__mark" aria-hidden="true">{{ workspace.slice(0, 1) }}</span>
        <strong>{{ workspace }}</strong>
        <button type="button" class="ui-fb__icon-btn" aria-label="Collapse sidebar" @click="sidebarOpen = false">⟨</button>
      </div>
      <button type="button" class="ui-fb__search-btn" @click="searchOpen = true">
        Search… <kbd>⌘K</kbd>
      </button>
      <nav aria-label="App">
        <button
          v-for="item in fixture.nav"
          :key="item"
          type="button"
          class="ui-fb__nav"
          :aria-current="item === 'Folders' ? 'page' : undefined"
          @click="navigate(item)"
        >
          {{ item }}
        </button>
      </nav>
      <p class="ui-fb__side-label">Projects</p>
      <button
        v-for="project in fixture.projects"
        :key="project"
        type="button"
        class="ui-fb__nav"
        :aria-current="openFolder?.name === project && view === 'folder' ? 'page' : undefined"
        @click="navigate(project)"
      >
        {{ project }}
      </button>
      <div class="ui-fb__user">
        <span class="ui-fb__avatar" aria-hidden="true">{{ initials }}</span>
        <span>{{ user.name }}</span>
      </div>
    </aside>

    <div class="ui-fb__main">
      <header class="ui-fb__top">
        <button
          v-if="!sidebarOpen"
          type="button"
          class="ui-fb__icon-btn"
          aria-label="Open sidebar"
          @click="sidebarOpen = true"
        >
          ☰
        </button>
        <nav v-if="view === 'folder'" class="ui-fb__crumbs" aria-label="Breadcrumb">
          <button type="button" @click="view = 'files'">Files</button>
          <span aria-hidden="true">/</span>
          <span>{{ openFolder?.name }}</span>
        </nav>
        <h2 v-else>Files</h2>
        <label class="ui-fb__find">
          <span class="visually-hidden">Search files and folders</span>
          <input v-model="query" type="search" placeholder="Search files and folders" />
        </label>
      </header>

      <p class="ui-fb__status" role="status">{{ notice }}</p>

      <section v-if="view === 'files'" class="ui-fb__page" aria-labelledby="fb-files-title">
        <h3 id="fb-files-title" class="visually-hidden">Files overview</h3>
        <p class="ui-fb__lede">See files you recently used in chats and manage files saved in folders.</p>

        <div class="ui-fb__section-head">
          <h4>Folders <span>{{ empty ? 0 : visibleFolders.length }}</span></h4>
          <div class="ui-fb__tabs" role="tablist" aria-label="Folder visibility">
            <button v-for="tab in [['all','All'],['shared','Shared'],['private','Private']]" :key="tab[0]" type="button" role="tab" :aria-selected="folderTab === tab[0]" @click="folderTab = tab[0]">{{ tab[1] }}</button>
          </div>
          <button type="button" class="ui-fb__text-btn" :aria-label="sortDir === 'asc' ? 'Sorted A to Z – sort Z to A' : 'Sorted Z to A – sort A to Z'" @click="toggleSort">{{ sortDir === 'asc' ? 'A–Z' : 'Z–A' }}</button>
          <div class="ui-fb__seg" role="group" aria-label="Folder layout">
            <button type="button" :aria-pressed="layout === 'grid'" @click="layout = 'grid'">Grid</button>
            <button type="button" :aria-pressed="layout === 'list'" @click="layout = 'list'">List</button>
          </div>
          <button type="button" class="ui-fb__primary" @click="createFolder">Create folder</button>
        </div>

        <div v-if="loading" class="ui-fb__grid" aria-busy="true" aria-label="Loading folders">
          <div v-for="n in 4" :key="n" class="ui-fb__skel"></div>
        </div>
        <div v-else-if="empty" class="ui-fb__empty">
          <p>No folders yet</p>
          <button type="button" class="ui-fb__primary" @click="createFolder">New folder</button>
        </div>
        <div v-else-if="!visibleFolders.length" class="ui-fb__empty">
          <p>No matching folders</p>
        </div>
        <div v-else class="ui-fb__grid" :class="{ 'is-list': layout === 'list' }">
          <button
            v-for="folder in visibleFolders"
            :key="folder.id"
            type="button"
            class="ui-fb__card"
            @click="openFolderById(folder.id)"
          >
            <span class="ui-fb__glyph" aria-hidden="true">📁</span>
            <strong>{{ folder.name }}</strong>
            <span>{{ folder.visibility === 'shared' ? 'Shared' : 'Private' }} · {{ folder.files.length }} files</span>
          </button>
        </div>

        <div class="ui-fb__section-head">
          <h4>File templates <span>{{ empty ? 0 : visibleTemplates.length }}</span></h4>
          <div class="ui-fb__tabs" role="tablist" aria-label="Template scope">
            <button v-for="tab in [['all','All'],['mine','Mine'],['shared','Shared with me']]" :key="tab[0]" type="button" role="tab" :aria-selected="templateTab === tab[0]" @click="templateTab = tab[0]">{{ tab[1] }}</button>
          </div>
          <div class="ui-fb__menu">
            <button type="button" class="ui-fb__text-btn" :aria-expanded="typeOpen" @click="typeOpen = !typeOpen">Type</button>
            <div v-if="typeOpen" class="ui-fb__popover" role="group" aria-label="Template type">
              <button type="button" @click="typeFilters = []">Clear all</button>
              <label v-for="type in ['Document', 'PDF', 'Spreadsheet']" :key="type">
                <input type="checkbox" :checked="typeFilters.includes(type)" @change="toggleType(type)" />
                {{ type }}
              </label>
            </div>
          </div>
          <button type="button" class="ui-fb__text-btn" :aria-label="sortDir === 'asc' ? 'Sorted A to Z – sort Z to A' : 'Sorted Z to A – sort A to Z'" @click="toggleSort">{{ sortDir === 'asc' ? 'A–Z' : 'Z–A' }}</button>
          <button type="button" class="ui-fb__primary" @click="addTemplate">Add template</button>
        </div>

        <div v-if="loading" class="ui-fb__grid" aria-busy="true" aria-label="Loading templates">
          <div v-for="n in 4" :key="n" class="ui-fb__skel"></div>
        </div>
        <div v-else-if="empty" class="ui-fb__empty">
          <p>No templates yet</p>
          <button type="button" class="ui-fb__primary" @click="addTemplate">Add template</button>
        </div>
        <div v-else-if="!visibleTemplates.length" class="ui-fb__empty">
          <p>No matching templates</p>
        </div>
        <div v-else class="ui-fb__grid" :class="{ 'is-list': layout === 'list' }">
          <article v-for="tpl in visibleTemplates" :key="tpl.id" class="ui-fb__card ui-fb__card--file">
            <span class="ui-fb__ext">{{ tpl.ext }}</span>
            <strong>{{ tpl.name }}</strong>
            <span>{{ tpl.type }} · {{ tpl.owner }}</span>
            <span>{{ tpl.scope === 'shared' ? 'Shared' : 'Private' }}</span>
          </article>
        </div>
      </section>

      <section v-else class="ui-fb__page" aria-labelledby="fb-folder-title">
        <div class="ui-fb__folder-head">
          <div>
            <p class="ui-fb__eyebrow">Files</p>
            <h3 id="fb-folder-title">{{ openFolder?.name }}</h3>
          </div>
          <div class="ui-fb__folder-actions">
            <button type="button" class="ui-fb__text-btn" @click="shareFolder">Share</button>
            <button type="button" class="ui-fb__primary" @click="uploadFile">Upload files</button>
          </div>
        </div>

        <div v-if="loading" class="ui-fb__grid" aria-busy="true" aria-label="Loading files">
          <div v-for="n in 5" :key="n" class="ui-fb__skel ui-fb__skel--file"></div>
        </div>
        <div v-else-if="empty" class="ui-fb__empty">
          <p>No files yet</p>
          <p>Drop files here or start a chat to draft the first brief.</p>
          <button type="button" class="ui-fb__primary" @click="workInFolder">Work in folder</button>
        </div>
        <div v-else-if="!visibleFiles.length" class="ui-fb__empty">
          <p>No matching files</p>
        </div>
        <div v-else class="ui-fb__grid">
          <button
            v-for="file in visibleFiles"
            :key="file.id"
            type="button"
            class="ui-fb__card ui-fb__card--file"
            :aria-pressed="selectedFileId === file.id"
            @click="openFile(file)"
          >
            <span class="ui-fb__preview" aria-hidden="true">
              <span v-for="line in file.preview" :key="line">{{ line }}</span>
            </span>
            <span class="ui-fb__ext">{{ file.ext }}</span>
            <strong>{{ file.name }}</strong>
            <span>{{ file.meta }}</span>
          </button>
        </div>
      </section>
    </div>

    <aside v-if="workOpen && selectedFile" class="ui-fb__work" aria-label="File preview">
      <header>
        <strong>{{ selectedFile.name }}</strong>
        <button type="button" class="ui-fb__icon-btn" :aria-label="`Close ${selectedFile.name}`" @click="closeWork">×</button>
      </header>
      <p>{{ selectedFile.meta }} · {{ selectedFile.owner }}</p>
      <ul>
        <li v-for="line in selectedFile.preview" :key="line">{{ line }}</li>
      </ul>
    </aside>

    <div v-if="searchOpen" class="ui-fb__overlay" role="dialog" aria-label="Search workspace" @click.self="searchOpen = false">
      <div class="ui-fb__shell-search">
        <input v-model="shellQuery" type="search" placeholder="Search…" />
        <button
          v-for="folder in folders.filter((f) => f.name.toLowerCase().includes(shellQuery.toLowerCase()))"
          :key="folder.id"
          type="button"
          @click="openFolderById(folder.id); searchOpen = false"
        >
          {{ folder.name }}
        </button>
      </div>
    </div>
  </div>
  </div>
</template>
