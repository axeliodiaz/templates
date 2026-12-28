import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

/** @type {'margin' | 'felix'} */
export function liveSessionIntelligentUiSpec(surface = 'margin') {
  const component = surface === 'felix' ? 'FelixLiveSession' : 'MarginLiveSession'
  const route = surface === 'felix' ? '/felix/live-session' : '/margin/live-session'

  return {
    lead:
      'Live session surfaces team chatter, a shared plan, and context fill in one host-controlled view — the component renders state and emits intents only.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Token-efficient default: \`<${component} :agents="agents" :messages="messages" :task="task" :steps="steps" />\` on the ${surface === 'felix' ? 'Felix' : 'Margin'} token surface with optional \`context\` and \`live\`.`,
          'Do not rebuild agent tabs, message labels, plan steps, or the context bar in raw markup; extend via props and events.',
          `Keep \`${route}\`, \`LIVE_SESSION_SCHEMA\`, fixture shape, and doc copy aligned.`,
          'Use synthetic Relay session copy in fixtures; never embed credentials or private attachments.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Hosts may append `messages[]`, patch `steps[]` status, and update `context.parts[].tokens` while `live` scrolls the stream; empty arrays render the shell with an idle composer.',
          'Replacing the entire props object resets focus-agent narrowing and expanded message details (same as remounting).',
          'While arrays are stable between host updates, preserve: `focusAgent` / internal tab focus, expanded message id, composer draft, and follow-live scroll preference until the host clears them.',
          'Demo **Replay** resets scripted fixtures locally and emits no host events.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`@send` emits `{ text, to, replyTo? }` only — no routing, persistence, or tool execution inside the component.',
          '`@pause` / `@resume` reflect plan status; the host owns orchestration, queues, and cancellation.',
          '`@focusAgentChange` / `v-model:focusAgent` narrow the stream and plan for inspection; Esc releases focus without mutating messages.',
          'Validate operator permissions and session freshness before acting on sends or plan toggles server-side.',
        ],
      },
    ],
  }
}

export const liveSessionIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(liveSessionIntelligentUiSpec(surface))