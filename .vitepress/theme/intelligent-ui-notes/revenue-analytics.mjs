import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function revenueAnalyticsIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/revenue-analytics' : '/margin/examples/analytics'
  return {
    lead: 'Revenue analytics is a host-fed overview. The screen renders figures and emits range, export, and connect intents.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<RevenueAnalytics theme="${surface === 'felix' ? 'felix' : 'margin'}" />\` on ${route}.`,
          'Do not rebuild the channel chart or breakdown in raw markup.',
          'Keep profitability analytics on /margin/analytics and /felix/analytics.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'loading and empty replace the body while the header stays.',
          'Range, channel filter, and sidebar collapse are local until the host replaces the screen.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          'connect, export, and save emit intents only.',
          'Documentation previews announce the result and do not download files.',
        ],
      },
    ],
  }
}

export const revenueAnalyticsIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(revenueAnalyticsIntelligentUiSpec(surface))
