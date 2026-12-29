import { intelligentUiNotesMarkdown } from './render-markdown.mjs'

export function agentSkillsIntelligentUiSpec(surface = 'margin') {
  const route = surface === 'felix' ? '/felix/agent-skills' : '/margin/examples/agent-skills'
  return {
    lead: 'Agent Skills lists installed skills and a discover catalog. Install, toggle, remove, and create are host-gated intents.',
    sections: [
      {
        id: 'minimal-composition',
        title: 'Minimal composition & defaults',
        items: [
          `Default: \`<AgentSkillsScreen :definition="definition" theme="${surface}" />\`.`,
          'Category filters come from the skills array; do not hard-code a second catalog.',
          `Keep \`${route}\` aligned with \`agent-skills.json\`.`,
        ],
      },
      {
        id: 'streaming-state',
        title: 'Streaming & local state preservation',
        items: [
          'Search, category, and the selected skill stay local while the host patches uses or enabled.',
          'Install keeps a ring for at least 1.4s unless reduced motion is on.',
          'A created skill lands among yours and opens on the right.',
        ],
      },
      {
        id: 'host-gated-actions',
        title: 'Sandboxed, host-gated actions',
        items: [
          '`install`, `toggle`, `remove`, and `create` emit intents only.',
          'Built-in skills can be turned off and stay installed.',
          '`navigate` may carry Permissions from What it needs.',
        ],
      },
    ],
  }
}

export const agentSkillsIntelligentUiMarkdown = (surface = 'margin') =>
  intelligentUiNotesMarkdown(agentSkillsIntelligentUiSpec(surface))
