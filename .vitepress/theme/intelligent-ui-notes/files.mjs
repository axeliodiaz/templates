import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function filesIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/files' : '/margin/examples/files'
  return {
    lead: 'Files is a folder overview: tabs, search, sort, grid/list, and templates. The screen renders host data and emits navigation intents.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<FileBrowserScreen mode="files" />\` on the ${surface} surface at \`${route}\`.`,
          'Keep folder visibility, template scope, and type filters in the screen; do not rebuild the cards as static markup.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Loading keeps card-shaped skeletons; empty keeps tabs, search, and actions while showing New folder / Add template.',
          'Preserve query, sort, layout, and tab selection while folder arrays update.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`navigate` emits a sidebar or project label only. Opening a folder is local in the preview and should route in a host app.',
          'Create folder and Add template are preview mutations; persist them in the host.',
        ],
      },
    ],
  }
}

export const filesIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(filesIntelligentUiSpec(surface))
