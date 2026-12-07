const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/number-ticker/'
const component = read(`${base}MarginNumberTicker.vue`)
const demo = read(`${base}MarginNumberTickerDemo.vue`)
const doc = read(`${base}MarginNumberTickerDoc.vue`)
const css = read('.vitepress/theme/margin-number-ticker.css')
const agent = read('margin/agent-instructions/number-ticker.md')
const definition = JSON.parse(read(`${base}number-ticker.json`))
const sections = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']

async function verify() {
  assert.match(read('margin/number-ticker.md'), /theme\/number-ticker\/MarginNumberTickerDoc.vue/)
  assert.doesNotMatch(component + demo + doc + agent, /MarginAffectUiPattern/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-number-ticker.css'/)
  assert.match(doc, /<MarginExampleTabs/)
  assert.match(doc, /:schema-fields="NUMBER_TICKER_SCHEMA"/)
  assert.match(demo, /marginGuidePreviewDark/)
  for (const section of sections) {
    assert.ok(doc.includes(`>${section}</h2>`), `Missing documentation section: ${section}`)
    assert.ok(agent.includes(`## ${section}`), `Missing agent section: ${section}`)
  }
  for (const text of ['Tab / Shift+Tab', 'Enter / Space', 'var(--motion-duration)', 'prefers-reduced-motion: reduce']) {
    assert.ok(doc.includes(text) && agent.includes(text), `Missing guidance: ${text}`)
  }
  for (const text of ['aria-live="polite"', 'aria-atomic="true"', 'role="status"', 'aria-hidden="true"', ':disabled="index === 0"', ':disabled="index === snapshots.length - 1"', 'No snapshots available', 'No change', 'defineEmits([\'change\'])']) {
    assert.ok(component.includes(text), `Missing component contract: ${text}`)
  }
  assert.match(css, /html\[data-tpl='margin'\] section\.mg-nt/)
  for (const token of ['--surface', '--ink', '--muted', '--line', '--soft', '--motion-duration']) assert.ok(css.includes(`var(${token}`))
  assert.match(css, /-webkit-text-fill-color: currentColor/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /transition: none/)
  assert.match(css, /max-width: 860px/)
  assert.match(css, /max-width: 560px/)
  assert.equal(definition.type, 'number-ticker')
  const { NUMBER_TICKER_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(NUMBER_TICKER_SCHEMA.map(({ field }) => field).sort(), Object.keys(definition).sort())
  assert.equal(new Set(definition.metrics.map(({ id }) => id)).size, definition.metrics.length)
  assert.equal(new Set(definition.snapshots.map(({ id }) => id)).size, definition.snapshots.length)
  for (const metric of definition.metrics) {
    assert.ok(metric.id && metric.label && metric.detail)
    if (metric.capacity !== undefined) assert.ok(Number.isSafeInteger(metric.capacity) && metric.capacity > 0)
  }
  for (const snapshot of definition.snapshots) {
    assert.ok(snapshot.id && snapshot.label && snapshot.reason)
    assert.deepEqual(Object.keys(snapshot.values).sort(), definition.metrics.map(({ id }) => id).sort())
    for (const metric of definition.metrics) {
      const value = snapshot.values[metric.id]
      assert.ok(Number.isSafeInteger(value) && value >= 0)
      if (metric.capacity !== undefined) assert.ok(value <= metric.capacity)
    }
  }
  const differences = definition.snapshots.slice(1).flatMap((snapshot, i) => definition.metrics.map(({ id }) => snapshot.values[id] - definition.snapshots[i].values[id]))
  assert.ok(differences.some((v) => v > 0) && differences.some((v) => v < 0) && differences.includes(0), 'Exercise increase, decrease and unchanged states')
  assert.ok(Object.values(definition.snapshots.at(-1).values).every((value) => value === 0), 'Exercise zero counts')
  console.log('number-ticker bespoke contract verification: PASS')
}
verify().catch((error) => { console.error(error); process.exitCode = 1 })
