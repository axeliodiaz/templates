const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const base = '.vitepress/theme/agent-findings/'
const component = read(base + 'MarginAgentFindings.vue')
const doc = read(base + 'MarginAgentFindingsDoc.vue')
const agent = read('margin/agent-instructions/agent-findings.md')
const definition = JSON.parse(read(base + 'agent-findings.json'))
const css = read('.vitepress/theme/margin-agent-findings.css')
assert.equal(definition.type, 'agent-findings')
assert.match(read('margin/agent-findings.md'), /theme\/agent-findings\/MarginAgentFindingsDoc.vue/)
assert.match(read(base + 'MarginAgentFindingsDemo.vue'), /<MarginAgentFindings/)
assert.doesNotMatch(component + doc + agent, /MarginAffectUiPattern/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /AGENT_FINDINGS_SCHEMA/)
assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-agent-findings.css'/)
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const text of [doc, agent]) {
  let previous = -1
  for (const heading of headings) {
    const index = text.indexOf(heading)
    assert.ok(index > previous, `Missing or unordered heading: ${heading}`)
    previous = index
  }
}
for (const marker of ['aria-pressed', 'aria-live="polite"', 'role="status"', '@keydown.esc', 'No findings match', 'No findings in this scan', 'resetFilters', 'defineEmits', 'Acknowledged', 'Dismissed', 'Reopen']) assert.ok(component.includes(marker), marker)
for (const marker of ['var(--motion-duration)', 'prefers-reduced-motion: reduce', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'var(--surface', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(marker), marker)
const ids = new Set()
for (const finding of definition.findings) {
  assert.ok(!ids.has(finding.id)); ids.add(finding.id)
  for (const field of ['id', 'title', 'file', 'category', 'summary', 'evidence', 'reason', 'suggestion']) assert.ok(typeof finding[field] === 'string' && finding[field].length, field)
  assert.ok(['High', 'Medium', 'Low'].includes(finding.severity))
  assert.ok(['Open', 'Acknowledged', 'Dismissed'].includes(finding.status))
  assert.ok(Number.isInteger(finding.line) && finding.line > 0)
  assert.ok(finding.confidence >= 0 && finding.confidence <= 100)
}
;(async () => {
  const { AGENT_FINDINGS_SCHEMA } = await import('../.vitepress/theme/margin-example-schemas.mjs')
  assert.deepEqual(AGENT_FINDINGS_SCHEMA.map(({ field }) => field).sort(), Object.keys(definition).sort())
  for (const field of Object.keys(definition.review)) assert.ok(AGENT_FINDINGS_SCHEMA[1].role.includes(field), field)
  for (const field of Object.keys(definition.findings[0])) assert.ok(AGENT_FINDINGS_SCHEMA[2].role.includes(field), field)
  console.log('agent-findings contract verification: PASS')
})().catch((error) => { console.error(error); process.exitCode = 1 })
