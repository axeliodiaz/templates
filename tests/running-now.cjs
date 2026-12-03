const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = p => fs.readFileSync(path.join(root, p), 'utf8')
const base = '.vitepress/theme/running-now/'
const component = read(base + 'MarginRunningNow.vue')
const doc = read(base + 'MarginRunningNowDoc.vue')
const demo = read(base + 'MarginRunningNowDemo.vue')
const agent = read('margin/agent-instructions/running-now.md')
const css = read('.vitepress/theme/margin-running-now.css')
const fixture = JSON.parse(read(base + 'running-now.json'))

async function main() {
  assert.match(read('margin/running-now.md'), /theme\/running-now\/MarginRunningNowDoc.vue/)
  assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-running-now.css'/)
  for (const text of [component, doc, demo, agent]) assert.doesNotMatch(text, /MarginAffectUiPattern/)
  const sections = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
  for (const title of sections) {
    assert.ok(doc.includes(`>${title}</h2>`), title)
    assert.ok(agent.includes(`## ${title}`), title)
  }
  for (const text of ['aria-expanded', 'aria-controls', 'aria-current', 'aria-live="polite"', 'role="region"', '@keydown.esc', 'trigger.value?.focus()', 'useId()', 'v-show="expanded"']) assert.ok(component.includes(text), text)
  for (const state of ['running', 'paused', 'blocked', 'completed', 'idle']) {
    assert.ok(component.includes(state))
    assert.ok(demo.includes(state))
  }
  assert.match(demo, /MarginExampleTabs/)
  assert.match(demo, /RUNNING_NOW_SCHEMA/)
  assert.match(css, /var\(--motion-duration\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  for (const token of ['--ink', '--surface', '--line', '--muted', '--soft']) assert.ok(css.includes(`var(${token}`))
  assert.equal(fixture.type, 'running-now')
  assert.equal(fixture.run.status, 'running')
  assert.ok(fixture.run.completedSteps >= 0 && fixture.run.completedSteps <= fixture.run.steps.length)
  assert.equal(new Set(fixture.run.steps).size, fixture.run.steps.length)
  assert.ok(fixture.run.steps.every(step => typeof step === 'string' && step.length))
  const { RUNNING_NOW_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  const fields = ['type', 'activeJobs', ...Object.keys(fixture.run).map(key => `run.${key}`)]
  assert.deepEqual(RUNNING_NOW_SCHEMA.map(row => row.field).sort(), fields.sort())
  for (const key of Object.keys(fixture.run)) assert.ok(agent.includes(key), key)
  console.log('running-now contract verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
