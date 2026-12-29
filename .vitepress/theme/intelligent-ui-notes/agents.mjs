import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function agentsIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/agents' : '/margin/examples/agents'
  const tag = 'AgentsScreen'
  return {
    lead: 'Agents is a host-controlled team roster: the screen renders cards and a detail panel, then emits pause, message, create, and navigate intents.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<${tag} :definition="definition" theme="${surface}" />\` on the ${surface === 'felix' ? 'Felix' : 'Margin'} surface.`,
          'Reuse the shared chrome, pixel mark, and runs chart instead of rebuilding the roster.',
          `Keep \`${route}\` aligned with \`agents.json\` and the Tasks / Skills sibling screens.`,
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Hosts may patch agent status, doing text, and daily runs while the open agent stays selected.',
          'Replacing the definition resets view, tab, and the New agent draft.',
          'Keep the open agent id stable across live status updates.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`pause`, `message`, and `create` emit intents only; the host persists them.',
          '`navigate` carries Skills, Permissions, or Thread labels.',
          'Documentation previews never call a network.',
        ],
      },
    ],
  }
}

export const agentsIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(agentsIntelligentUiSpec(surface))
