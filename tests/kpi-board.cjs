const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8')

const base = '.vitepress/theme/kpi-board/'
const definition = JSON.parse(read(base + 'kpi-board.json'))
const comp = read(base + 'MarginKpiBoard.vue')
const demo = read(base + 'MarginKpiBoardDemo.vue')
const doc = read(base + 'MarginKpiBoardDoc.vue')
const md = read('margin/kpi-board.md')
const felixMd = read('felix/kpi-board.md')
const felixDoc = read(base + 'FelixKpiBoardDoc.vue')
const felixDemo = read(base + 'FelixKpiBoardDemo.vue')
const agent = read('margin/agent-instructions/kpi-board.md')
const css = read('.vitepress/theme/margin-kpi-board.css')
const felixCss = read('.vitepress/theme/felix-kpi-board.css')

function sum(arr) {
  return arr.reduce((acc, v) => acc + (typeof v === 'number' && Number.isFinite(v) ? v : 0), 0)
}

// 1. JSON contract & data integrity
assert.equal(definition.type, 'kpi-board')
assert.equal(definition.ranges.length, 3)
assert.equal(definition.segments.length, 3)
assert.deepEqual(
  definition.ranges.map((r) => r.id),
  ['7d', '30d', '90d'],
)
assert.deepEqual(
  definition.segments.map((s) => s.id),
  ['all', 'pro', 'team'],
)

// Differing point counts per range (7 days, 30 days, 13 weeks)
assert.equal(definition.data['7d'].dates.length, 7)
assert.equal(definition.data['30d'].dates.length, 30)
assert.equal(definition.data['90d'].dates.length, 13)

for (const rangeId of ['7d', '30d', '90d']) {
  const ds = definition.data[rangeId]
  const n = ds.dates.length
  assert.equal(ds.stats.length, 3, `${rangeId} must have 3 stats`)
  for (const st of ds.stats) {
    assert.equal(st.series.length, n, `${rangeId}.${st.id} series length matches dates`)
    assert.ok(sum(st.series) > 0, `${rangeId}.${st.id} total > 0`)
  }
  const refunds = ds.stats.find((s) => s.id === 'refunds')
  assert.equal(refunds.lowerIsBetter, true, `${rangeId} refunds must set lowerIsBetter: true`)

  for (const segId of ['all', 'pro', 'team']) {
    const seg = ds.overview.segments[segId]
    assert.equal(seg.series.length, n, `${rangeId}.overview.${segId} series length`)
    assert.equal(seg.previousSeries.length, n, `${rangeId}.overview.${segId} previousSeries length`)
    assert.equal(sum(seg.previousSeries), seg.previous, `${rangeId}.overview.${segId} previous equals previousSeries sum`)
  }
  assert.equal(
    sum(ds.overview.segments.pro.series) + sum(ds.overview.segments.team.series),
    sum(ds.overview.segments.all.series),
    `${rangeId} overview pro + team equals all`,
  )
  assert.equal(ds.focus.series.length, n, `${rangeId}.focus series length`)
  assert.ok(ds.focus.unitOne, `${rangeId}.focus specifies unitOne`)
}

// 2. Wiring, sidebar, schema, CSS, docs, agent instructions
assert.match(read('.vitepress/config.mts'), /link: '\/margin\/kpi-board'/)
assert.match(read('.vitepress/config.mts'), /link: '\/felix\/kpi-board'/)
assert.match(read('scripts/patch-margin-sidebar.mjs'), /link: '\/margin\/kpi-board'/)
assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-kpi-board\.css'/)
assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-kpi-board\.css/)
assert.match(read('.vitepress/theme/margin-example-schemas.mjs'), /export const KPI_BOARD_SCHEMA\b/)

assert.match(md, /pageClass:\s*margin-scoped-guide/)
assert.match(md, /<MarginKpiBoardDoc\s*\/>/)
assert.match(md, /id="mg-margin-kpi-board"/)

for (const heading of [
  'id="preview-code"',
  'id="when-to-use"',
  'id="when-not-to-use"',
  'id="anatomy"',
  'id="installation"',
  'id="usage"',
  'id="api-reference"',
  'id="keyboard-interactions"',
  'id="accessibility"',
  'id="motion"',
  'id="responsive-behavior"',
  'id="notes-for-ai"',
]) {
  assert.ok(doc.includes(heading), `MarginKpiBoardDoc missing ${heading}`)
}

assert.match(agent, /\/margin\/kpi-board/)
assert.match(agent, /KPI_BOARD_SCHEMA/)
assert.match(comp, /role="combobox"/)
assert.match(comp, /role="listbox"/)
assert.match(comp, /aria-activedescendant/)
assert.match(comp, /role="status"/)
assert.match(demo, /marginGuidePreviewDark/)
assert.match(css, /container-type:\s*inline-size/)
assert.match(css, /@container\s*\(max-width:\s*820px\)/)
assert.match(css, /@container\s*\(max-width:\s*600px\)/)
assert.match(css, /VPDoc:has\(\.mg-kbc-doc\)/)
assert.match(css, /prefers-reduced-motion:\s*reduce/)
assert.match(css, /color-scheme:\s*light/)

assert.match(felixMd, /pageClass:\s*felix-scoped-guide/)
assert.match(felixMd, /<FelixKpiBoardDoc\s*\/>/)
assert.match(felixMd, /id="fx-felix-kpi-board"/)
assert.match(felixMd, /\/margin\/kpi-board/)
assert.match(read('felix/index.md'), /\/felix\/kpi-board/)

for (const heading of [
  'id="preview-code"',
  'id="when-to-use"',
  'id="when-not-to-use"',
  'id="installation"',
  'id="usage"',
  'id="api-reference"',
  'id="keyboard-interactions"',
  'id="accessibility"',
  'id="motion"',
  'id="responsive-behavior"',
  'id="notes-for-ai"',
]) {
  assert.ok(felixDoc.includes(heading), `FelixKpiBoardDoc missing ${heading}`)
}

assert.match(felixDoc, /FelixGuidePreview/)
assert.match(felixDoc, /FelixKpiBoard/)
assert.match(felixDoc, /html\.felix\.felix-dark/)
assert.match(felixDemo, /FelixKpiBoard/)
assert.match(felixDemo, /marginGuidePreviewDark/)
assert.match(felixCss, /html\.felix/)
assert.match(felixCss, /html\.felix\.felix-dark/)
assert.match(felixCss, /lab-light/)
assert.match(felixCss, /container-type:\s*inline-size/)
assert.match(felixCss, /prefers-reduced-motion:\s*reduce/)
assert.doesNotMatch(felixCss, /#6389ea|#2b59d4|#3a5ec4|#7da0f5|#88a8f5|#e8edfc/i)
assert.doesNotMatch(felixDoc, /#6389ea|#2b59d4/)
assert.doesNotMatch(felixCss, /DM Sans|Space Grotesk/)

console.log('kpi-board contract verification: PASS')
