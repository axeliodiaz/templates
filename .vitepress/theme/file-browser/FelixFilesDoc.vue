<script setup>
import ExampleScreenDoc from './ExampleScreenDoc.vue'
import FelixFilesDemo from './FelixFilesDemo.vue'
import definition from './file-browser.json'
import { filesIntelligentUiSpec } from '../intelligent-ui-notes/files.mjs'

const intelligentUiSpec = filesIntelligentUiSpec('felix')
const usageSnippet = '<FileBrowserScreen mode="files" theme="felix" />'
const installSnippet = `import FileBrowserScreen from './file-browser/FileBrowserScreen.vue'\nimport './felix-file-browser.css'\n\n<FileBrowserScreen mode="files" theme="felix" />`
const schemaFields = [
  { field: 'type', role: 'Discriminator `file-browser`.' },
  { field: 'folders', role: 'Folder cards with visibility and nested files.' },
  { field: 'templates', role: 'Reusable file templates with type and scope.' },
]
</script>

<template>
  <ExampleScreenDoc
    surface="felix"
    preview-label="Felix · Files"
    :definition="definition"
    json-path=".vitepress/theme/file-browser/file-browser.json"
    :schema-fields="schemaFields"
    :code-snippet="usageSnippet"
    structure-id="fx-files-structure"
    tabs-aria-label="Files"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    :when-to-use="['File, knowledge, or document areas in an app.', 'Overviews of projects or workspaces as cards.']"
    :when-not-to-use="['Thousands of files — use a virtualised table.', 'A single folder’s contents — use the Folder example.']"
    :api-rows="[
      ['mode', `'files' | 'folder'`, `'files'`, 'Overview or folder detail. Files and Folder share this screen.'],
      ['theme', `'margin' | 'felix'`, `'felix'`, 'Token surface for the host template.'],
      ['loading', 'boolean', 'false', 'Card-shaped skeletons in both sections.'],
      ['empty', 'boolean', 'false', 'No folders yet / No templates yet, with create actions.'],
      ['workspace', 'string', 'Northline', 'Workspace name in the sidebar.'],
      ['user', '{ name, email? }', 'Maya Chen', 'Account at the bottom of the sidebar.'],
      ['navigate', '(label: string)', '—', 'Sidebar item or project label.'],
    ]"
    :keyboard="[
      'Tab / Shift+Tab move through sidebar, search, tabs, sort, layout, and cards.',
      'Enter or Space opens the focused folder or runs the focused action.',
      '⌘K or Ctrl+K opens workspace search; Escape closes search, type filter, or the file preview.',
    ]"
    :accessibility="[
      'Sidebar items, projects, and the collapse toggle are labelled buttons.',
      'Folder and template tabs use tablist / tab semantics with aria-selected.',
      'Felix focus uses turquoise; status is never color alone.',
    ]"
    motion="Cards lift slightly on hover and skeletons use a sheen. Under prefers-reduced-motion, hover and sheen are instant and still."
    :responsive="[
      'The shell is container-based: below 860px the sidebar stacks above the page.',
      'At 375px there is no horizontal overflow; controls are at least 44px and search inputs use 16px type.',
    ]"
    :ai-notes="['Keep /felix/files aligned with FileBrowserScreen and Felix tokens only.', 'Support html.felix.felix-dark as well as the preview toggle.']"
    :intelligent-ui-spec="intelligentUiSpec"
  >
    <FelixFilesDemo />
  </ExampleScreenDoc>
</template>
