import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function accountsDatabaseIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/accounts-database' : '/margin/examples/accounts-database'
  return {
    lead: 'Accounts database is an airy research table with signal tags, fit rings, filters, and a work-area detail tab.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<AccountsDatabase />\` at \`${route}\` with the bundled synthetic accounts.`,
          'Keep the real table, single tab-stop rows, and fit ring labels; do not replace them with a card list.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'A live found account may append; keep sort, filters, page, and open tabs when rows update.',
          'Messy rows stay readable: missing names, unknown signals, dashes, and clamped fit scores.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`open` emits the account; the preview opens a local work-area tab.',
          'Add to list and Open account are intents. The host decides CRM writes.',
        ],
      },
    ],
  }
}

export const accountsDatabaseIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(accountsDatabaseIntelligentUiSpec(surface))
