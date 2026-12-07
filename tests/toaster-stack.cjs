const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { build } = require('esbuild')
const { parse, compileScript } = require('@vue/compiler-sfc')
const { chromium } = require('playwright')
const root = path.resolve(__dirname, '..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const base = '.vitepress/theme/toaster-stack/'
const definition = JSON.parse(read(base + 'toaster-stack.json'))
const component = read(base + 'MarginToasterStack.vue')
const doc = read(base + 'MarginToasterStackDoc.vue')
const agent = read('margin/agent-instructions/toaster-stack.md')
const css = read('.vitepress/theme/margin-toaster-stack.css')
const headings = ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']
for (const source of [doc, agent]) {
  let previous = -1
  for (const heading of headings) {
    const next = source.indexOf(heading)
    assert.ok(next > previous, `Missing or unordered section: ${heading}`)
    previous = next
  }
}
assert.equal(definition.type, 'toaster-stack')
const { stack } = definition
assert.ok(Number.isInteger(stack.maxVisible) && stack.maxVisible > 0)
assert.ok(stack.initial.length <= stack.maxVisible)
assert.equal(new Set(stack.actions.map(a => a.id)).size, stack.actions.length)
assert.equal(new Set(stack.initial.map(a => a.id)).size, stack.initial.length)
for (const action of stack.actions) {
  assert.deepEqual(Object.keys(action).sort(), ['id', 'label', 'context', 'pending', 'success', 'failure', 'detail'].sort())
  for (const value of Object.values(action)) assert.ok(typeof value === 'string' && value.trim())
}
for (const toast of stack.initial) {
  assert.ok(stack.actions.some(action => action.id === toast.id))
  assert.ok(['success', 'failure'].includes(toast.status))
}
assert.match(read('margin/toaster-stack.md'), /theme\/toaster-stack\/MarginToasterStackDoc.vue/)
assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-toaster-stack.css'/)
assert.match(doc, /MarginExampleTabs/)
assert.match(doc, /TOASTER_STACK_SCHEMA/)
assert.doesNotMatch(doc + agent + component, /MarginAffectUiPattern/)
for (const text of ['role="status"', 'aria-live="polite"', 'aria-atomic="true"', '@keydown.esc', "defineExpose({ track })"]) assert.ok(component.includes(text), text)
for (const text of ['var(--motion-duration)', 'prefers-reduced-motion: reduce', 'outline: 2px solid #6389ea', 'outline-offset: 3px', "html[data-tpl='margin']", 'var(--surface', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(text), text)

async function main() {
  const { TOASTER_STACK_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  assert.deepEqual(TOASTER_STACK_SCHEMA.map(row => row.field), ['type', ...Object.keys(stack).map(key => `stack.${key}`)])
  for (const row of TOASTER_STACK_SCHEMA) assert.ok(row.role)
  const docDescriptor = parse(doc).descriptor
  compileScript(docDescriptor, { id: 'toaster-doc-contract', inlineTemplate: true })
  const bundle = await build({
    stdin: {
      contents: `import { createApp, h, ref } from 'vue';
import Demo from './${base}MarginToasterStackDemo.vue';
import Stack from './${base}MarginToasterStack.vue';
import definition from './${base}toaster-stack.json';
window.events = [];
window.mountStack = () => {
  window.app?.unmount();
  const api = ref(null);
  window.app = createApp({render: () => h(Stack, {ref: api, definition: {...definition, stack: {...definition.stack, maxVisible: 2, initial: []}}, onChange: e => window.events.push(e)})});
  window.app.mount('#app'); window.api = api.value;
};
window.app = createApp(Demo); window.app.mount('#app');`,
      resolveDir: root,
    },
    bundle: true, write: false, format: 'iife', define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'vue-sfc', setup(builder) {
      builder.onLoad({ filter: /\.vue$/ }, args => {
        const { descriptor, errors } = parse(fs.readFileSync(args.path, 'utf8'))
        assert.deepEqual(errors, [])
        const compiled = compileScript(descriptor, { id: 'toaster-contract', inlineTemplate: true })
        return { contents: compiled.content, loader: 'js', resolveDir: path.dirname(args.path) }
      })
    }}],
  })
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setContent(`<html data-tpl="margin"><style>:root { --motion-duration: 1ms; } body { margin: 24px; font-family: system-ui; } ${css}</style><div id="app"></div></html>`)
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    const cleanup = page.locator('.mg-ts__toast').filter({ hasText: 'General Tasks' })
    await page.getByRole('button', { name: 'Clean worktree', exact: true }).click()
    await cleanup.locator('[class="mg-ts__state"]').filter({ hasText: 'Pending' }).waitFor()
    assert.equal(await cleanup.getByRole('button').count(), 0, 'Pending work cannot be dismissed')
    await cleanup.getByRole('button', { name: 'Retry action' }).waitFor()
    await page.getByRole('checkbox', { name: 'Simulate worktree lock' }).uncheck()
    await cleanup.getByRole('button', { name: 'Retry action' }).click()
    assert.equal(await page.getByRole('button', { name: 'Clear completed' }).evaluate(el => el === document.activeElement), true)
    await cleanup.getByText('Worktree cleaned up', { exact: true }).waitFor()
    assert.match(await cleanup.innerText(), /attempt 2/)
    await cleanup.getByRole('button', { name: /Dismiss/ }).focus()
    await page.keyboard.press('Escape')
    await cleanup.waitFor({ state: 'detached' })
    assert.equal(await page.getByRole('button', { name: 'Clear completed' }).evaluate(el => el === document.activeElement), true)
    await page.getByRole('button', { name: 'Clear completed' }).click()
    await page.getByText('All caught up.', { exact: false }).waitFor()
    // Mobile and reduced motion must preserve content and controls.
    await page.setViewportSize({ width: 375, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByRole('button', { name: 'Sync PR lifecycle', exact: true }).click()
    await page.locator('[data-status="success"]').waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    assert.equal(await page.locator('.mg-ts button').first().evaluate(el => getComputedStyle(el).transitionDuration), '0s')
    await page.screenshot({ path: '/tmp/margin-toaster-stack-mobile.png', fullPage: true })
    // Exercise the exposed promise contract, including failure and concurrent work.
    await page.evaluate(() => window.mountStack())
    const result = await page.evaluate(async () => {
      const api = window.api
      let calls = 0
      let release
      const pending = api.track('sync', () => new Promise(resolve => { release = resolve }))
      const busy = await api.track('sync', () => { calls++; return Promise.resolve() })
      const failed = await api.track('cleanup', () => { throw new Error('private error') })
      const full = await api.track('tests', () => { calls++; return Promise.resolve() })
      const invalid = await api.track('unknown', () => { calls++; return Promise.resolve() })
      release('synced')
      const success = await pending
      return { busy, failed: failed.status, full, invalid, success, calls }
    })
    assert.deepEqual(result, { busy: { status: 'busy' }, failed: 'failure', full: { status: 'full' }, invalid: { status: 'invalid' }, success: { status: 'success', value: 'synced' }, calls: 0 })
    assert.doesNotMatch(await page.locator('.mg-ts').innerText(), /private error/)
    assert.deepEqual(await page.evaluate(() => window.events.map(e => e.status)), ['pending', 'pending', 'failure', 'success'])
    const lateEvents = await page.evaluate(async () => {
      let release
      const promise = window.api.track('sync', () => new Promise(resolve => { release = resolve }))
      const before = window.events.length
      window.app.unmount()
      release()
      await promise
      return window.events.length - before
    })
    assert.equal(lateEvents, 0, 'Unmount suppresses late completion events')
    assert.deepEqual(errors, [])
  } finally { await browser.close() }
  console.log('toaster-stack contract and interaction verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
