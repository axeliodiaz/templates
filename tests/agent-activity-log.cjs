const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const {
  agentMarkCells,
  groupDisplayBlocks,
  headerCountLabel,
  threadMeta,
} = require('../.vitepress/theme/agent-activity-log/agent-activity-log-logic.mjs')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/agent-activity-log/'
const source = read(`${base}MarginAgentActivityLog.vue`)
const doc = read(`${base}MarginAgentActivityLogDoc.vue`)
const demo = read(`${base}MarginAgentActivityLogDemoTabs.vue`)
const agent = read('margin/agent-instructions/agent-activity-log.md')
const css = read('.vitepress/theme/margin-agent-activity-log.css')
const definition = JSON.parse(read(`${base}agent-activity-log.json`))

async function main() {
  assert.equal(definition.type, 'agent-activity-log')
  assert.ok(definition.entries.length >= 5)
  assert.equal(new Set(definition.entries.map((e) => e.id)).size, definition.entries.length)
  const cells = agentMarkCells('builder')
  assert.equal(cells.length, 9)

  const { lanes, meta } = threadMeta(definition.entries)
  assert.ok(lanes.get('checkout'))
  assert.ok(meta.get('checkout')?.merged)

  const blocks = groupDisplayBlocks(definition.entries)
  assert.ok(blocks.some((b) => b.kind === 'group' && b.label === 'Plan'))
  assert.equal(headerCountLabel(definition.entries), 'Working')

  const sections = [
    'Preview / Code',
    'When to use',
    'When not to use',
    'Installation',
    'Usage',
    'API reference',
    'Keyboard interactions',
    'Accessibility',
    'Motion',
    'Responsive behavior',
    'Notes for AI',
  ]
  let docIndex = -1
  let agentIndex = -1
  for (const heading of sections) {
    const nextDoc = doc.indexOf(`>${heading}</h2>`)
    const nextAgent = agent.indexOf(`## ${heading}`)
    assert.ok(nextDoc > docIndex, heading)
    assert.ok(nextAgent > agentIndex, heading)
    docIndex = nextDoc
    agentIndex = nextAgent
  }
  assert.match(doc, /IntelligentUiNotesBlock/)
  assert.match(agent, /### Intelligent UI composition/)
  assert.match(read('margin/agent-activity-log.md'), /MarginAgentActivityLogDoc/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/agent-activity-log/)
  assert.match(read('felix/agent-activity-log.md'), /FelixAgentActivityLogDoc/)
  assert.match(demo, /MarginExampleTabs/)
  assert.match(demo, /example-question/)
  assert.match(css, /--aal-link/)
  assert.match(css, /--aal-head/)
  assert.match(css, /--aal-max/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(read('.vitepress/theme/index.ts'), /margin-agent-activity-log.css/)
  assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-agent-activity-log.css/)

  const { AGENT_ACTIVITY_LOG_SCHEMA: schema } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')).href
  )
  for (const { field } of schema) {
    let value = definition
    for (const part of field.replaceAll('[]', '.0').split('.')) value = value[part]
    assert.notEqual(value, undefined, field)
  }

  for (const name of ['MarginAgentActivityLog', 'MarginAgentActivityLogDemo', 'MarginAgentActivityLogDoc']) {
    const { descriptor, errors } = parse(read(`${base}${name}.vue`))
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: name })
    const template = compileTemplate({
      source: descriptor.template.content,
      filename: `${name}.vue`,
      id: name,
      compilerOptions: { bindingMetadata: script.bindings },
    })
    assert.deepEqual(template.errors, [], name)
  }

  assert.match(source, /aria-live="polite"/)
  assert.match(source, /mg-aal__sr/)
  assert.match(source, /Nothing happened yet|resolvedEmpty/)
  assert.doesNotMatch(source, /affectui/i)
  assert.doesNotMatch(doc, /affectui/i)
  console.log('agent-activity-log contract: PASS')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})