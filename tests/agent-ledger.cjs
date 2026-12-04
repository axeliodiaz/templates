const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/agent-ledger/'
const definition = JSON.parse(read(`${base}agent-ledger.json`))
const component = read(`${base}MarginAgentLedger.vue`)
const doc = read(`${base}MarginAgentLedgerDoc.vue`)
const agent = read('margin/agent-instructions/agent-ledger.md')
const css = read('.vitepress/theme/margin-agent-ledger.css')

assert.equal(definition.type, 'agent-ledger')
assert.ok(definition.ledger.costSource.includes('USD'))
assert.match(definition.ledger.date, /^\d{4}-\d{2}-\d{2}$/)
const runs = definition.ledger.runs
assert.equal(new Set(runs.map(run => run.id)).size, runs.length)
for (const run of runs) {
  for (const key of ['id', 'title', 'project', 'owner', 'workflow', 'model', 'outcome', 'worktree']) assert.ok(run[key], key)
  assert.ok(['Completed', 'Failed', 'Running'].includes(run.status))
  for (const key of ['inputTokens', 'outputTokens']) assert.ok(Number.isInteger(run[key]) && run[key] >= 0)
  assert.ok(Number.isFinite(run.costUsd) && run.costUsd >= 0)
  assert.ok(Number.isFinite(Date.parse(run.startedAt)) && run.startedAt.endsWith('Z'))
}
assert.deepEqual(new Set(runs.map(run => run.status)), new Set(['Completed', 'Failed', 'Running']))
assert.equal(Math.round(runs.reduce((sum, run) => sum + run.costUsd, 0) * 100), 186)
assert.equal(runs.reduce((sum, run) => sum + run.inputTokens + run.outputTokens, 0), 144000)
for (const file of ['MarginAgentLedger.vue', 'MarginAgentLedgerDemo.vue', 'MarginAgentLedgerDoc.vue']) {
  const source = read(base + file)
  const { descriptor, errors } = parse(source)
  assert.deepEqual(errors, [])
  compileScript(descriptor, { id: file })
  assert.deepEqual(compileTemplate({ source: descriptor.template.content, filename: file, id: file }).errors, [])
}
for (const heading of ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']) {
  assert.ok(doc.includes(`>${heading}</h2>`), heading)
  assert.ok(agent.includes(`## ${heading}`), heading)
}
assert.match(read('margin/agent-ledger.md'), /theme\/agent-ledger\/MarginAgentLedgerDoc.vue/)
assert.match(read('.vitepress/config.mts'), /\/margin\/agent-ledger/)
assert.doesNotMatch(doc + component + agent, /MarginAffectUiPattern/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /AGENT_LEDGER_SCHEMA/)
assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-agent-ledger.css'/)
for (const expression of [/v-model="query"/, /v-model="owner"/, /v-model="status"/, /v-model="sort"/, /aria-pressed/, /aria-live="polite"/, /No matching runs/, /resetFilters/, /emit\('select', \{ runId: run.id \}\)/, /Running totals are provisional/, /<dl>/]) assert.match(component, expression)
for (const expression of [/var\(--surface/, /var\(--ink/, /var\(--motion-duration\)/, /prefers-reduced-motion: reduce/, /outline: 2px solid #6389ea/, /outline-offset: 3px/, /max-width: 860px/, /max-width: 560px/]) assert.match(css, expression)

async function checkSchema() {
  const { AGENT_LEDGER_SCHEMA } = await import('../.vitepress/theme/margin-example-schemas.mjs')
  for (const { field } of AGENT_LEDGER_SCHEMA) {
    let value = definition
    for (const part of field.split('.')) {
      const array = part.endsWith('[]')
      value = value[part.replace('[]', '')]
      assert.notEqual(value, undefined, field)
      if (array) value = value[0]
    }
    assert.ok(agent.includes(field), `Agent instructions must document ${field}`)
  }
  console.log('agent-ledger contract verification: PASS')
}
checkSchema().catch(error => { console.error(error); process.exitCode = 1 })
