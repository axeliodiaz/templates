const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/tool-call-cards/'

async function verify() {
  const component = read(base + 'MarginToolCallCards.vue')
  const demo = read(base + 'MarginToolCallCardsDemo.vue')
  const doc = read(base + 'MarginToolCallCardsDoc.vue')
  const agent = read('margin/agent-instructions/tool-call-cards.md')
  const css = read('.vitepress/theme/margin-tool-call-cards.css')
  const fixture = JSON.parse(read(base + 'tool-call-cards.json'))
  assert.equal(fixture.type, 'tool-call-cards')
  assert.equal(fixture.groups.length, 3)
  assert.deepEqual(fixture.groups.map((group) => group.title), ['ClickUp task sync', 'GitHub context', 'Render follow-up'])
  const calls = fixture.groups.flatMap((group) => group.calls)
  assert.equal(calls.length, 6)
  assert.equal(new Set(calls.map((call) => call.id)).size, calls.length)
  assert.equal(new Set(fixture.groups.map((group) => group.id)).size, fixture.groups.length)
  assert.deepEqual([...new Set(calls.map((call) => call.status))].sort(), ['failed', 'queued', 'running', 'success'])
  for (const group of fixture.groups) assert.ok(group.id && group.title && group.calls.length)
  for (const call of calls) {
    for (const key of ['id', 'name', 'description', 'input', 'output']) assert.equal(typeof call[key], 'string', key)
    assert.ok(call.source.provider && call.source.context)
    assert.ok(call.latencyMs === null || (Number.isFinite(call.latencyMs) && call.latencyMs >= 0))
    if (call.status === 'queued') assert.equal(call.latencyMs, null)
  }
  assert.ok(fixture.meta.title && fixture.meta.subtitle && fixture.session.id && fixture.session.label && fixture.session.worktree && fixture.footerNote)
  const { TOOL_CALL_CARDS_SCHEMA: schema } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(schema.filter((row) => !row.field.includes('[')).map((row) => row.field).sort(), Object.keys(fixture).sort())
  for (const key of Object.keys(calls[0])) assert.ok(schema.find((row) => row.field === 'groups[].calls[]').role.includes(key), `schema documents ${key}`)
  const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of headings) {
      const next = text.indexOf(heading)
      assert.ok(next > previous, `section ${heading} in order`)
      previous = next
    }
    for (const field of ['definition', 'retry', 'callId', 'groupId', 'latencyMs', 'prefers-reduced-motion: reduce', 'var(--motion-duration)']) assert.ok(text.includes(field), field)
    assert.doesNotMatch(text, /MarginAffectUiPattern/)
  }
  assert.match(read('margin/tool-call-cards.md'), /theme\/tool-call-cards\/MarginToolCallCardsDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/tool-call-cards/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-tool-call-cards.css'/)
  for (const token of ['<details', '<summary', '<progress', 'aria-label="Completed tool calls"', 'aria-pressed', 'aria-live="polite"', 'aria-atomic="true"', "defineEmits(['retry'])", "call.status === 'failed'", "emit('retry', { callId: call.id, groupId: group.id })"]) assert.ok(component.includes(token), token)
  assert.doesNotMatch(component, /v-html|fetch\(|setInterval|props\.definition\s*=/)
  for (const token of ['Advance demo', 'Reset demo', "call.status = 'queued'", ':disabled="!hasNext"', '@retry="retry"']) assert.ok(demo.includes(token), token)
  assert.match(doc, /<MarginExampleTabs/)
  assert.match(doc, /TOOL_CALL_CARDS_SCHEMA/)
  for (const token of ['--surface', '--ink', '--line', '--muted', '--soft', '--bg', 'var(--motion-duration)', 'prefers-reduced-motion: reduce', 'animation: none', 'transition: none', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(token), token)
  console.log('tool-call-cards contract verification: PASS')
}
verify().catch((error) => { console.error(error); process.exitCode = 1 })
