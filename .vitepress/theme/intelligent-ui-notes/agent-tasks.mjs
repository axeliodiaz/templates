import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function agentTasksIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/agent-tasks' : '/margin/examples/agent-tasks'
  return {
    lead: 'Agent Tasks shows work as projects and tasks. The screen follows a stable tasks array and emits select, create, inbox, and artifact intents.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<AgentTasksScreen :definition="definition" theme="${surface}" />\`.`,
          'Keep project order, step rings, and Needs you counts derived from the fixture.',
          `Keep \`${route}\` aligned with \`agent-tasks.json\`.`,
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Hosts may update statusText, steps, history, and updatedAt while the selected task stays open.',
          'Folded groups and Active / Done stay local until the definition is replaced.',
          'A new task lists at the top of its project in planning state.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`open-inbox` carries the task id and ask id; the decision itself happens in the host inbox.',
          '`open-artifact` opens a panel tab; the host owns persistence.',
          '`navigate` may carry Inbox, Agents, or sidebar labels.',
        ],
      },
    ],
  }
}

export const agentTasksIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(agentTasksIntelligentUiSpec(surface))
