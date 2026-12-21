import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

/** @type {'margin' | 'felix'} */
export function agentCheckpointsIntelligentUiSpec(surface = 'margin') {
  const component = surface === 'felix' ? 'FelixAgentCheckpoints' : 'MarginAgentCheckpoints'
  const route = surface === 'felix' ? '/felix/agent-checkpoints' : '/margin/agent-checkpoints'

  return {
    lead:
      'Recovery controls expose saved snapshots and emit intent only — the host owns validation, persistence, and side effects.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Token-efficient default: \`<${component} :definition="definition" />\` with bundled \`agent-checkpoints.json\` on the ${surface === 'felix' ? 'Felix' : 'Margin'} token surface.`,
          'Do not rebuild checkpoint cards, safety gates, or recovery buttons in raw HTML; extend via props/events on the library component.',
          `Keep \`${route}\`, \`AGENT_CHECKPOINTS_SCHEMA\`, fixture shape, and doc copy aligned.`,
          'Use Relay vocabulary and synthetic session metadata in fixtures; never embed credentials or private worktree contents.',
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Hosts may stream or patch `definition` as checkpoints arrive; partial lists render immediately — empty `checkpoints[]` shows the empty state with no recovery actions.',
          'Replacing the entire `definition` object resets selection to the first checkpoint and clears local action simulation (same as remounting).',
          'While `definition` reference/content is stable between host updates, preserve: `selectedId` / inspector focus, per-checkpoint local states (`running`, `handed-over`), and `actionTaken` lock until **Reset preview**.',
          'Reset preview restores the fixture locally and emits **no** event; do not use it as a host-level rollback API.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          'Recovery buttons emit only `@resume`, `@retry`, and `@handoff` with detached `{ runId, checkpointId, checkpoint }` snapshots — no tools, tests, messages, or approvals run inside the component.',
          'Resume is enabled only for `resume-safe`, retry for `needs-verification`, handoff for `handoff-required`; after one action, all recovery controls lock until Reset preview.',
          'The host must verify snapshot freshness, operator permissions, and verification results before executing any emitted intent.',
          'Do not treat `retry` as a passing verification result or `handoff` as publish authorization; persist snapshots and enforce gates server-side.',
        ],
      },
    ],
  }
}

export const agentCheckpointsIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(agentCheckpointsIntelligentUiSpec(surface))