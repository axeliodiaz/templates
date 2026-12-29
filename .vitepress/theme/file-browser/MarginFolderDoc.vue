<script setup>
import ExampleScreenDoc from './ExampleScreenDoc.vue'
import MarginFolderDemo from './MarginFolderDemo.vue'
import definition from './file-browser.json'
import { folderIntelligentUiSpec } from '../intelligent-ui-notes/folder.mjs'

const intelligentUiSpec = folderIntelligentUiSpec('margin')
const usageSnippet = '<FileBrowserScreen mode="folder" folder="spring-launch" theme="margin" />'
const installSnippet = `import FileBrowserScreen from './file-browser/FileBrowserScreen.vue'\nimport './margin-file-browser.css'\n\n<FileBrowserScreen mode="folder" folder="spring-launch" theme="margin" />`
const schemaFields = [
  { field: 'defaultFolder', role: 'Folder opened by the Folder example.' },
  { field: 'folders[].files', role: 'File cards with preview lines.' },
]
</script>

<template>
  <ExampleScreenDoc
    surface="margin"
    preview-label="Margin · Folder"
    :definition="definition"
    json-path=".vitepress/theme/file-browser/file-browser.json"
    :schema-fields="schemaFields"
    :code-snippet="usageSnippet"
    structure-id="mg-folder-structure"
    tabs-aria-label="Folder"
    :install-snippet="installSnippet"
    :usage-snippet="usageSnippet"
    :when-to-use="['Detail view of a project, folder, or collection.', 'Pairs with the Files overview.']"
    :when-not-to-use="['Nested trees deeper than one level.', 'A workspace-wide folder index — use Files.']"
    :api-rows="[
      ['mode', `'folder'`, `'folder'`, 'Opens the detail view.'],
      ['folder', 'string', 'spring-launch', 'Folder id; title, crumbs, and files follow it.'],
      ['loading', 'boolean', 'false', 'Gray file cards; title, crumbs, and actions stay.'],
      ['empty', 'boolean', 'false', 'No files yet, with Work in folder. Uploads still land in the list.'],
      ['navigate', '(label: string)', '—', 'Sidebar item or project label.'],
    ]"
    :keyboard="[
      'Tab reaches crumbs, Share, Upload files, and file cards.',
      'Enter or Space opens the focused file in the preview panel.',
      'Escape closes the file preview.',
    ]"
    :accessibility="[
      'Breadcrumbs are a labelled nav. Share announces Link copied.',
      'Each file card names the file, type, and modified time.',
      'The preview panel is a labelled complementary region with a named close button.',
    ]"
    motion="File cards lift on hover and the preview panel appears without a slide. Reduced motion keeps every change instant."
    :responsive="[
      'Below 860px the sidebar and file preview stack with the page.',
      'At 375px file cards stay in one column and actions remain 44px tall.',
    ]"
    :ai-notes="['Keep /margin/examples/folder on the shared FileBrowserScreen.', 'Empty folders still accept uploads after Work in folder.']"
    :intelligent-ui-spec="intelligentUiSpec"
  >
    <MarginFolderDemo />
  </ExampleScreenDoc>
</template>
