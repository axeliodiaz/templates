const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')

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

function assertHeadings(doc, agent) {
  let docIdx = -1
  let agentIdx = -1
  for (const [id, title] of headings) {
    const nextDoc = doc.indexOf(`<h2 id="${id}">${title}</h2>`)
    const nextAgent = agent.indexOf(`## ${title}`)
    assert.ok(nextDoc > docIdx, `doc section ${title}`)
    assert.ok(nextAgent > agentIdx, `agent section ${title}`)
    docIdx = nextDoc
    agentIdx = nextAgent
  }
}

function compileVue(file) {
  const { descriptor, errors } = parse(read(file))
  assert.deepEqual(errors, [])
  compileScript(descriptor, { id: file })
  const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
  assert.deepEqual(template.errors, [], `${file} template compiles`)
}

async function main() {
  const revenue = JSON.parse(read('.vitepress/theme/analytics-screens/revenue-analytics.json'))
  const agent = JSON.parse(read('.vitepress/theme/analytics-screens/agent-analytics.json'))
  assert.equal(revenue.type, 'revenue-analytics')
  assert.equal(agent.type, 'agent-analytics')

  const { revenueDataset } = await import(path.join(root, '.vitepress/theme/analytics-screens/revenue-data.mjs'))
  const { agentDataset } = await import(path.join(root, '.vitepress/theme/analytics-screens/agent-data.mjs'))
  assert.equal(revenueDataset('7d').stats[0].value, '$96,412')
  assert.equal(revenueDataset('30d').stats[0].value, '$414,572')
  assert.equal(agentDataset('7d', 'Support Copilot').runs, '12.4k')
  assert.equal(agentDataset('30d', 'Support Copilot').tokens, '207M')
  assert.equal(agentDataset('custom', 'Support Copilot').runs, '37.1k')

  const revenueDoc = read('.vitepress/theme/analytics-screens/RevenueAnalyticsDoc.vue')
  const agentDoc = read('.vitepress/theme/analytics-screens/AgentAnalyticsDoc.vue')
  assertHeadings(revenueDoc, read('margin/agent-instructions/examples/analytics.md'))
  assertHeadings(agentDoc, read('margin/agent-instructions/examples/agent-analytics.md'))
  assert.match(revenueDoc, /IntelligentUiNotesBlock/)
  assert.match(agentDoc, /IntelligentUiNotesBlock/)
  assert.match(read('margin/examples/analytics.md'), /RevenueAnalyticsDoc/)
  assert.match(read('margin/examples/agent-analytics.md'), /AgentAnalyticsDoc/)
  assert.match(read('felix/revenue-analytics.md'), /surface="felix"/)
  assert.match(read('felix/agent-analytics.md'), /surface="felix"/)
  assert.match(read('margin/analytics.md'), /\/margin\/examples\/analytics/)
  assert.match(read('felix/analytics.md'), /\/felix\/revenue-analytics/)

  const config = read('.vitepress/config.mts')
  for (const route of ['/margin/examples/analytics', '/margin/examples/agent-analytics', '/felix/revenue-analytics', '/felix/agent-analytics']) {
    assert.match(config, new RegExp(route.replace(/\//g, '\\/')))
  }
  assert.match(read('.vitepress/theme/index.ts'), /margin-revenue-analytics\.css/)
  assert.match(read('.vitepress/theme/index.ts'), /margin-agent-analytics\.css/)
  assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-revenue-analytics\.css/)
  assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-agent-analytics\.css/)

  const revenueVue = read('.vitepress/theme/analytics-screens/RevenueAnalytics.vue')
  const agentVue = read('.vitepress/theme/analytics-screens/AgentAnalytics.vue')
  assert.match(revenueVue, /aria-label="Revenue analytics"/)
  assert.match(revenueVue, /Export started/)
  assert.match(revenueVue, /Saved to Reports/)
  assert.match(revenueVue, /Store connected/)
  assert.match(agentVue, /model-usage\.csv downloaded/)
  assert.match(agentVue, /tokenTotal/)
  const mountedAt = revenueVue.indexOf('onMounted(')
  assert.ok(mountedAt > 0, 'revenue screen reads motion preference after mount')
  assert.doesNotMatch(revenueVue.slice(0, mountedAt), /matchMedia|IntersectionObserver|requestAnimationFrame/)
  assert.match(revenueVue, /onMounted/)
  assert.doesNotMatch(read('.vitepress/theme/felix-revenue-analytics.css'), /#6389ea|#3a5ec4|#233c8a/)
  assert.doesNotMatch(read('.vitepress/theme/felix-agent-analytics.css'), /#6389ea|#233c8a/)
  assert.match(read('.vitepress/theme/margin-revenue-analytics.css'), /min-height: 44px/)
  assert.match(read('.vitepress/theme/margin-revenue-analytics.css'), /font-size: 16px/)
  assert.match(read('.vitepress/theme/margin-agent-analytics.css'), /prefers-reduced-motion/)
  assert.match(read('.vitepress/theme/analytics-screens/kpi-board-bridge.mjs'), /kpiBoardReady/)

  for (const file of [
    'RevenueAnalytics.vue',
    'AgentAnalytics.vue',
    'RevenueAnalyticsDoc.vue',
    'AgentAnalyticsDoc.vue',
    'AnalyticsScreenDemo.vue',
  ]) {
    compileVue('.vitepress/theme/analytics-screens/' + file)
  }

  console.log('analytics-screens structure: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
