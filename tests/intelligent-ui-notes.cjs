const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const root = path.resolve(__dirname, '..')
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8')

const SECTION_TITLES = [
  'Minimal composition & defaults',
  'Streaming & local state preservation',
  'Sandboxed, host-gated actions',
]

async function main() {
  const { aiAnswerIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/ai-answer.mjs')).href
  )
  const { agentCheckpointsIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/agent-checkpoints.mjs')).href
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
      slug: 'agent-checkpoints',
      marginDoc: '.vitepress/theme/agent-checkpoints/MarginAgentCheckpointsDoc.vue',
      felixDoc: '.vitepress/theme/agent-checkpoints/FelixAgentCheckpointsDoc.vue',
      agent: 'margin/agent-instructions/agent-checkpoints.md',
      marginMd: agentCheckpointsIntelligentUiMarkdown('margin'),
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
  }

  assert.match(read('.vitepress/theme/margin-guides.css'), /\.mg-iui-notes/)
  assert.match(read('.vitepress/theme/felix-guides.css'), /\.mg-iui-notes/)

  console.log('intelligent-ui-notes pilot structure: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})