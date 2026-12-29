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
  'margin/agent-instructions/examples/files.md',
  'margin/agent-instructions/examples/folder.md',
  'margin/agent-instructions/examples/accounts-database.md',
  'margin/agent-instructions/examples/agents.md',
  'margin/agent-instructions/examples/agent-tasks.md',
  'margin/agent-instructions/examples/agent-skills.md',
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
  const { filesIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/files.mjs')).href
  )
  const { folderIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/folder.mjs')).href
  )
  const { accountsDatabaseIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/accounts-database.mjs')).href
  )
  const { agentsIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/agents.mjs')).href
  )
  const { agentTasksIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/agent-tasks.mjs')).href
  )
  const { agentSkillsIntelligentUiMarkdown } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/intelligent-ui-notes/agent-skills.mjs')).href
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
    {
      slug: 'files',
      marginDoc: '.vitepress/theme/file-browser/MarginFilesDoc.vue',
      felixDoc: '.vitepress/theme/file-browser/FelixFilesDoc.vue',
      agent: 'margin/agent-instructions/examples/files.md',
      marginMd: filesIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'folder',
      marginDoc: '.vitepress/theme/file-browser/MarginFolderDoc.vue',
      felixDoc: '.vitepress/theme/file-browser/FelixFolderDoc.vue',
      agent: 'margin/agent-instructions/examples/folder.md',
      marginMd: folderIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'accounts-database',
      marginDoc: '.vitepress/theme/accounts-database/MarginAccountsDatabaseDoc.vue',
      felixDoc: '.vitepress/theme/accounts-database/FelixAccountsDatabaseDoc.vue',
      agent: 'margin/agent-instructions/examples/accounts-database.md',
      marginMd: accountsDatabaseIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'agents',
      marginDoc: '.vitepress/theme/agent-screens/AgentScreensDoc.vue',
      felixDoc: '.vitepress/theme/agent-screens/AgentScreensDoc.vue',
      agent: 'margin/agent-instructions/examples/agents.md',
      marginMd: agentsIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'agent-tasks',
      marginDoc: '.vitepress/theme/agent-screens/AgentScreensDoc.vue',
      felixDoc: '.vitepress/theme/agent-screens/AgentScreensDoc.vue',
      agent: 'margin/agent-instructions/examples/agent-tasks.md',
      marginMd: agentTasksIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
    {
      slug: 'agent-skills',
      marginDoc: '.vitepress/theme/agent-screens/AgentScreensDoc.vue',
      felixDoc: '.vitepress/theme/agent-screens/AgentScreensDoc.vue',
      agent: 'margin/agent-instructions/examples/agent-skills.md',
      marginMd: agentSkillsIntelligentUiMarkdown('margin'),
      felixSurface: 'felix',
    },
  ]

  for (const { slug, marginDoc, felixDoc, agent, marginMd, felixSurface } of pairs) {
    const mDoc = read(marginDoc)
    const fDoc = read(felixDoc)
    const agentText = read(agent)

    const sharedDoc = fs.existsSync(path.join(root, '.vitepress/theme/file-browser/ExampleScreenDoc.vue'))
      ? read('.vitepress/theme/file-browser/ExampleScreenDoc.vue')
      : ''
    assert.ok(
      /IntelligentUiNotesBlock/.test(mDoc) || (/ExampleScreenDoc/.test(mDoc) && /IntelligentUiNotesBlock/.test(sharedDoc)),
      `${slug} margin doc`,
    )
    assert.ok(
      /IntelligentUiNotesBlock/.test(fDoc) || (/ExampleScreenDoc/.test(fDoc) && /IntelligentUiNotesBlock/.test(sharedDoc)),
      `${slug} felix doc`,
    )
    if (marginDoc === felixDoc) {
      assert.match(fDoc, /surface/, `${slug} shared doc uses surface prop`)
    } else {
      assert.match(fDoc, new RegExp(`\\('${felixSurface}'\\)`), `${slug} felix spec surface`)
    }

    assert.match(agentText, /### Intelligent UI composition/, `${slug} agent md`)
    assert.equal(agentText.includes(marginMd), true, `${slug} agent md matches generated block`)

    const specMjs = read(`.vitepress/theme/intelligent-ui-notes/${slug}.mjs`)
    for (const title of SECTION_TITLES) {
      assert.ok(specMjs.includes(title), `${slug} spec section ${title}`)
      assert.ok(agentText.includes(`#### ${title}`), `${slug} agent section ${title}`)
    }
    assert.ok(/intelligent-ui-notes/.test(mDoc) || /ExampleScreenDoc/.test(mDoc), `${slug} margin notes import`)
    assert.ok(/intelligent-ui-notes/.test(fDoc) || /ExampleScreenDoc/.test(fDoc), `${slug} felix notes import`)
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