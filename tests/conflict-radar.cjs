const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const dir = '.vitepress/theme/conflict-radar/'
const component = read(dir + 'MarginConflictRadar.vue')
const doc = read(dir + 'MarginConflictRadarDoc.vue')
const agent = read('margin/agent-instructions/conflict-radar.md')
const css = read('.vitepress/theme/margin-conflict-radar.css')
const definition = JSON.parse(read(dir + 'conflict-radar.json'))
const sections = ['preview-code', 'when-to-use', 'when-not-to-use', 'installation', 'usage', 'api-reference', 'keyboard-interactions', 'accessibility', 'motion', 'responsive-behavior', 'notes-for-ai']
for (const section of sections) assert.ok(doc.includes(`id="${section}"`), section)
assert.equal((agent.match(/^## /gm) || []).length, 11)
assert.ok(read('margin/conflict-radar.md').includes('theme/conflict-radar/MarginConflictRadarDoc.vue'))
assert.ok(!component.includes('MarginAffectUiPattern'))
assert.ok(doc.includes('CONFLICT_RADAR_SCHEMA'))
assert.ok(read('.vitepress/theme/index.ts').includes("import './margin-conflict-radar.css'"))
for (const token of ['var(--motion-duration)', 'prefers-reduced-motion: reduce', 'outline: 2px solid #6389ea', 'outline-offset: 3px', 'var(--surface', 'var(--ink', 'var(--line']) assert.ok(css.includes(token), token)
for (const token of ['aria-pressed', 'role="status"', 'type="search"', 'type="checkbox"', 'No matching branch pairs']) assert.ok(component.includes(token), token)
assert.equal(definition.type, 'conflict-radar')
assert.ok(definition.radar.staleAfterHours > 0)
for (const key of ['repository', 'baseBranch', 'snapshot']) assert.equal(typeof definition.radar[key], 'string')
assert.ok(agent.includes('select emits { pairId }'))
assert.ok(agent.includes('action emits { action: inspect|recover'))
assert.ok(read(dir + 'MarginConflictRadarDemo.vue').includes('marginGuidePreviewDark'))
assert.ok(read(dir + 'MarginConflictRadarDemo.vue').includes('<MarginConflictRadar'))
const ids = new Set()
for (const pair of definition.radar.pairs) {
  assert.ok(!ids.has(pair.id)); ids.add(pair.id)
  for (const key of ['id', 'branch', 'competingBranch', 'owner', 'worktree', 'summary', 'recovery']) assert.equal(typeof pair[key], 'string')
  assert.ok(['high', 'watch', 'low'].includes(pair.risk))
  for (const key of ['ageHours', 'behind']) assert.ok(Number.isFinite(pair[key]) && pair[key] >= 0)
  assert.ok(pair.files.length)
  for (const file of pair.files) { assert.ok(file.path); assert.ok(file.detail) }
}
;(async () => {
  const { CONFLICT_RADAR_SCHEMA } = await import('../.vitepress/theme/margin-example-schemas.mjs')
  for (const { field } of CONFLICT_RADAR_SCHEMA) {
    let value = definition
    for (const segment of field.split('.')) {
      const array = segment.endsWith('[]')
      value = value[segment.replace('[]', '')]
      assert.notEqual(value, undefined, field)
      if (array) value = value[0]
    }
  }
  console.log('conflict-radar contract verification: PASS')
})().catch(error => { console.error(error); process.exitCode = 1 })
