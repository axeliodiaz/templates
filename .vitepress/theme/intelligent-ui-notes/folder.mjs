import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function folderIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/folder' : '/margin/examples/folder'
  return {
    lead: 'Folder is the detail view of one collection: breadcrumbs, file cards with previews, share, and upload.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<FileBrowserScreen mode="folder" folder="spring-launch" />\` at \`${route}\`.`,
          'Reuse FileBrowserScreen with Files; do not fork a second shell.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Loading keeps the title, crumbs, and actions; empty shows Work in folder and still accepts uploads.',
          'Keep the selected file preview open while the file list refreshes if the id still exists.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          'Share copies a preview notice only. Upload appends a local file; the host owns storage.',
          'Work in folder emits a chat intent; do not start a real session from the docs preview.',
        ],
      },
    ],
  }
}

export const folderIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(folderIntelligentUiSpec(surface))
