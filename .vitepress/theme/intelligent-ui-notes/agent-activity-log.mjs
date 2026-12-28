import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

/** @type {'margin' | 'felix'} */
export function agentActivityLogIntelligentUiSpec(surface = 'margin') {
  const component = surface === 'felix' ? 'FelixAgentActivityLog' : 'MarginAgentActivityLog'
  const route = surface === 'felix' ? '/felix/agent-activity-log' : '/margin/agent-activity-log'

  return {
    lead:
      'The log is append-only narrative — hosts stream entries in arrival order and own side effects for tool calls, edits, and approvals.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Token-efficient default: \`<${component} :entries="entries" :agents="agents" />\` on the ${surface === 'felix' ? 'Felix' : 'Margin'} token surface with \`title\` defaulting to "Activity".`,
          'Do not rebuild rails, lane forks, or Approve / Not now controls in raw HTML; extend via props and the `@answer` event.',
          `Keep \`${route}\`, \`AGENT_ACTIVITY_LOG_SCHEMA\`, fixture shape, and doc copy aligned.`,
          'Use Relay vocabulary and synthetic session metadata in fixtures; never embed credentials or private thread contents.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Append entries in chronological order only — never reorder; `thread` and `merges` derive fork and merge lanes.',
          'Partial lists render immediately; an empty `entries[]` shows the `empty` copy.',
          'Preserve scroll position when the reader scrolled up; otherwise follow new rows unless `userPinnedScroll` is set by the host.',
          'Questions (`kind: ask`) without an `@answer` listener render without buttons; set `answer` on the entry after the host records a choice.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`@answer` emits `(entry, "approved" | "denied")` — the component does not call tools, send messages, or persist approvals.',
          'Chip `href` values open in a new tab; the host must validate destinations before emitting links in entries.',
          'Running rows (`status: "running"`) are presentational until the host marks them `done` or `failed`.',
          'Do not treat Approve in the preview as publish authorization; enforce gates server-side.',
        ],
      },
    ],
  }
}

export const agentActivityLogIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(agentActivityLogIntelligentUiSpec(surface))