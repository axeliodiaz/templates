import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function agentAnalyticsIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/agent-analytics' : '/margin/examples/agent-analytics'
  return {
    lead: 'Agent analytics shows model usage for one project. The screen owns legend and row isolation; the host owns export and navigation.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<AgentAnalytics theme="${surface === 'felix' ? 'felix' : 'margin'}" project="Support Copilot" />\` on ${route}.`,
          'Keep tabs, period, chart, and table together.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Period and project changes rescale the sample.',
          'Hidden legend lines and an isolated row stay until the operator clears them.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          'export emits the current range only.',
          'Preview toasts do not download files or open other product pages.',
        ],
      },
    ],
  }
}

export const agentAnalyticsIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(agentAnalyticsIntelligentUiSpec(surface))
