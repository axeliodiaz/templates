const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/agent-screens/'

async function main() {
  const logic = await import(pathToFileURL(path.join(root, base + 'agent-screens-logic.mjs')))
  const agents = JSON.parse(read(base + 'agents.json'))
  const tasks = JSON.parse(read(base + 'agent-tasks.json'))
  const skills = JSON.parse(read(base + 'agent-skills.json'))

  assert.equal(agents.type, 'agents-screen')
  assert.equal(tasks.type, 'agent-tasks-screen')
  assert.equal(skills.type, 'agent-skills-screen')
  assert.equal(logic.statusCounts(agents.agents).working, 3)
  assert.ok(logic.groupTasks(tasks.tasks.filter((t) => !t.done), tasks.projects).length >= 3)
  assert.ok(logic.filterSkills(skills.skills, { category: 'Writing', installed: true }).length >= 2)
  assert.match(logic.agentAccessibleName(agents.agents[0]), /Builder/)

  const headings = [
    ['preview-code', 'Preview / Code'],
    ['when-to-use', 'When to use'],
    ['when-not-to-use', 'When not to use'],
    ['installation', 'Installation'],
    ['usage', 'Usage'],
    ['api-reference', 'API reference'],
    ['keyboard-interactions', 'Keyboard interactions'],
    ['accessibility', 'Accessibility'],
    ['motion', 'Motion'],
    ['responsive-behavior', 'Responsive behavior'],
    ['notes-for-ai', 'Notes for AI'],
  ]
  const doc = read(base + 'AgentScreensDoc.vue')
  for (const [id, title] of headings) {
    assert.ok(doc.includes(`<h2 id="${id}">${title}</h2>`), `doc section ${title}`)
  }
  for (const slug of ['agents', 'agent-tasks', 'agent-skills']) {
    const agent = read(`margin/agent-instructions/examples/${slug}.md`)
    for (const [, title] of headings) assert.ok(agent.includes(`## ${title}`), `${slug} agent ${title}`)
    assert.match(read('.vitepress/config.mts'), new RegExp(`/margin/examples/${slug}`))
    const felix = slug === 'agents' ? '/felix/agents' : `/felix/${slug}`
    assert.match(read('.vitepress/config.mts'), new RegExp(felix.replace(/\//g, '\\/')))
  }

  assert.match(read('.vitepress/theme/index.ts'), /margin-agent-screens\.css/)
  assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-agent-screens\.css/)
  assert.match(read('.vitepress/theme/margin-agent-screens.css'), /min-height: 44px/)
  assert.match(read('.vitepress/theme/margin-agent-screens.css'), /font-size: 16px/)
  assert.match(read('.vitepress/theme/margin-agent-screens.css'), /prefers-reduced-motion/)
  assert.match(read('.vitepress/theme/felix-agent-screens.css'), /#0f8c8b/)
  assert.doesNotMatch(read('.vitepress/theme/felix-agent-screens.css'), /#6389ea/)

  for (const file of [
    'AgentsScreen.vue',
    'AgentTasksScreen.vue',
    'AgentSkillsScreen.vue',
    'AgentScreensDemo.vue',
    'AgentScreensDoc.vue',
    'AgentScreenChrome.vue',
    'AgentPixelMark.vue',
    'AgentRunsChart.vue',
  ]) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  console.log('agent-screens: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
