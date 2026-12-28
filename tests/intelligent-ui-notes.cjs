const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { spawnSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8')

const SECTION_TITLES = [
  'Minimal composition & defaults',
  'Streaming & local state preservation',
  'Sandboxed, host-gated actions',
]

const PILOT_AGENT_MD = [
  'margin/agent-instructions/ai-answer.md',
  'margin/agent-instructions/agent-activity-log.md',
  'margin/agent-instructions/agent-checkpoints.md',
  'margin/agent-instructions/live-session.md',
]

function assertIntelligentUiSectionsOnce(rel, text) {
  const h3 = [...text.matchAll(/### Intelligent UI composition/g)]
  assert.equal(h3.length, 1, `${rel} has exactly one ### Intelligent UI composition`)
  for (const title of SECTION_TITLES) {
    const re = new RegExp(`#### ${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g')
    assert.equal([...text.matchAll(re)].length, 1, `${rel} has exactly one #### ${title}`)
  }
}

async function main() {
  const { aiAnswerIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/ai-answer.mjs')).href
  )
  const { agentActivityLogIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/agent-activity-log.mjs')).href
  )
  const { agentCheckpointsIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/agent-checkpoints.mjs')).href
  )
  const { liveSessionIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/live-session.mjs')).href
  )

  const pairs = [
    {
      slug: 'ai-answer',
      marginDoc: '.vitepress/theme/ai-answer/MarginAiAnswerDoc.vue',
      felixDoc: '.vitepress/theme/ai-answer/FelixAiAnswerDoc.vue',
      agent: 'margin/agent-instructions/ai-answer.md',
      marginMd: aiAnswerIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'agent-activity-log',
      marginDoc: '.vitepress/theme/agent-activity-log/MarginAgentActivityLogDoc.vue',
      felixDoc: '.vitepress/theme/agent-activity-log/FelixAgentActivityLogDoc.vue',
      agent: 'margin/agent-instructions/agent-activity-log.md',
      marginMd: agentActivityLogIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'agent-checkpoints',
      marginDoc: '.vitepress/theme/agent-checkpoints/MarginAgentCheckpointsDoc.vue',
      felixDoc: '.vitepress/theme/agent-checkpoints/FelixAgentCheckpointsDoc.vue',
      agent: 'margin/agent-instructions/agent-checkpoints.md',
      marginMd: agentCheckpointsIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'live-session',
      marginDoc: '.vitepress/theme/live-session/MarginLiveSessionDoc.vue',
      felixDoc: '.vitepress/theme/live-session/FelixLiveSessionDoc.vue',
      agent: 'margin/agent-instructions/live-session.md',
      marginMd: liveSessionIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
  ]

  for (const { slug, marginDoc, felixDoc, agent, marginMd, felixSurface } of pairs) {
    const mDoc = read(marginDoc)
    const fDoc = read(felixDoc)
    const agentText = read(agent)

    assert.match(mDoc, /IntelligentUiNotesBlock/, `${slug} margin doc`)
    assert.match(fDoc, /IntelligentUiNotesBlock/, `${slug} felix doc`)
    assert.match(fDoc, new RegExp(`\\('${felixSurface}'\\)`), `${slug} felix spec surface`)

    assert.match(agentText, /### Intelligent UI composition/, `${slug} agent md`)
    assert.equal(agentText.includes(marginMd), true, `${slug} agent md matches generated block`)

    const specMjs = read(`.vitepress/theme/intelligent-ui-notes/${slug}.mjs`)
    for (const title of SECTION_TITLES) {
      assert.ok(specMjs.includes(title), `${slug} spec section ${title}`)
      assert.ok(agentText.includes(`#### ${title}`), `${slug} agent section ${title}`)
    }
    assert.match(mDoc, /intelligent-ui-notes/)
    assert.match(fDoc, /intelligent-ui-notes/)
    assertIntelligentUiSectionsOnce(agent, agentText)
  }

  assert.match(read('.vitepress/theme/margin-guides.css'), /\.mg-iui-notes/)
  assert.match(read('.vitepress/theme/felix-guides.css'), /\.mg-iui-notes/)

  const syncScript = path.join(root, 'scripts/sync-intelligent-ui-agent-notes.mjs')
  const first = spawnSync('node', [syncScript], { cwd: root, encoding: 'utf8' })
  assert.equal(first.status, 0, `sync pass 1: ${first.stderr || first.stdout}`)
  const afterFirst = Object.fromEntries(PILOT_AGENT_MD.map((rel) => [rel, fs.readFileSync(path.join(root, rel))]))

  const second = spawnSync('node', [syncScript], { cwd: root, encoding: 'utf8' })
  assert.equal(second.status, 0, `sync pass 2: ${second.stderr || second.stdout}`)
  for (const rel of PILOT_AGENT_MD) {
    const afterSecond = fs.readFileSync(path.join(root, rel))
    assert.deepEqual(afterSecond, afterFirst[rel], `${rel} byte-identical after second sync`)
    assertIntelligentUiSectionsOnce(rel, afterSecond.toString('utf8'))
  }

  console.log('intelligent-ui-notes pilot structure: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})