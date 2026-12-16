const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/workflow-run-timeline/'
const definition = JSON.parse(read(base + 'workflow-run-timeline.json'))
const source = read(base + 'MarginWorkflowRunTimeline.vue')
const doc = read(base + 'MarginWorkflowRunTimelineDoc.vue')
const demo = read(base + 'MarginWorkflowRunTimelineDemo.vue')
const md = read('margin/workflow-run-timeline.md')
const agent = read('margin/agent-instructions/workflow-run-timeline.md')
const css = read('.vitepress/theme/margin-workflow-run-timeline.css')

async function main() {
  const { WORKFLOW_RUN_TIMELINE_SCHEMA } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs'))
  )
  assert.equal(definition.type, 'workflow-run-timeline')
  for (const field of ['type', 'meta', 'from / to / now', 'labels', 'runs', 'runs[].phases']) {
    assert.ok(WORKFLOW_RUN_TIMELINE_SCHEMA.some((row) => row.field === field), `schema documents ${field}`)
  }

  const kinds = ['trigger', 'lookup', 'agent', 'approval', 'action', 'wait', 'record']
  assert.deepEqual(Object.keys(definition.labels).sort(), [...kinds].sort())
  const usedKinds = new Set(definition.runs.flatMap((r) => r.phases.map((p) => p.kind)))
  for (const kind of kinds) assert.ok(usedKinds.has(kind), `fixture covers phase kind ${kind}`)

  const statuses = new Set(definition.runs.map((r) => r.status))
  for (const st of ['completed', 'running', 'needs-you', 'failed', 'scheduled']) {
    assert.ok(statuses.has(st), `fixture covers status ${st}`)
  }

  assert.equal(new Set(definition.runs.map((r) => r.id)).size, definition.runs.length, 'unique run ids')
  const phaseIds = definition.runs.flatMap((r) => r.phases.map((p) => p.id))
  assert.equal(new Set(phaseIds).size, phaseIds.length, 'unique phase ids')

  // Verify doc & agent sections in order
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

  // Ensure intro paragraph is NOT duplicated in Doc.vue and legacy table/controls are removed
  assert.ok(!doc.includes('The runs of an automation on a time axis'), 'no duplicated intro in Doc.vue')
  assert.ok(!demo.includes('36h overview'), 'demo removes 36h/6h/Advance/Reset button bar')
  assert.ok(!source.includes('Run / status'), 'component has no RUN / STATUS table column')
  assert.match(md, /MarginWorkflowRunTimelineDoc/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/workflow-run-timeline/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-workflow-run-timeline\.css'/)
  assert.match(demo, /b2-bs6 b2-margin/)
  assert.match(demo, /marginGuidePreviewDark/)

  // CSS contract checks
  assert.match(css, /--ui-wrtc-max-height: 560px/)
  assert.match(css, /--ui-wrtc-min-width, 530px/)
  assert.match(css, /position: sticky/)
  assert.match(css, /direction: ltr/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /height: 44px/)
  // Prevent BS6 @scope (.b2-bs6) reboot body bg from darkening light previews under OS dark mode
  assert.match(css, /html\[data-tpl='margin'\] \.mg-wrtc-demo\s*\{[^}]*color-scheme:\s*light/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-wrtc-demo\s*\{[^}]*background:\s*transparent/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-wrtc-demo\s*\{[^}]*--bs-bg-body:\s*var\(--wrtc-bg\)/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-wrtc-demo\.lab-dark[^}]*color-scheme:\s*dark/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-wrtc-demo :focus-visible/)
  const marginBs6Css = read('.vitepress/theme/margin-bs6.css')
  assert.match(
    marginBs6Css,
    /html\[data-tpl='margin'\] \.mg-guide-preview \.mg-guide-frame > \.b2-bs6\.b2-margin/,
    'shared Margin guide preview rule covers any .b2-bs6.b2-margin demo shell',
  )

  // Compile all 3 SFCs
  for (const file of ['MarginWorkflowRunTimeline.vue', 'MarginWorkflowRunTimelineDemo.vue', 'MarginWorkflowRunTimelineDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  // Execute real SFC via Vue custom renderer
  const { descriptor } = parse(source)
  let compiled = compileScript(descriptor, { id: 'wrtc-test', inlineTemplate: true }).content
  compiled = compiled
    .replace(/import\s*\{([^}]+)\}\s*from ['"]vue['"]/g, (_, names) =>
      `const {${names.replace(/\bas\b/g, ':')}} = require('vue')`,
    )
    .replace(/import\s*\{[^}]+\}\s*from ['"]\.\.\/margin-example-motion\.mjs['"]/, 'const useMarginExampleMotion = () => {}')
    .replace(/import defaultDefinition from ['"]\.\/workflow-run-timeline\.json['"]/, 'const defaultDefinition = definition')
    .replace('export default', 'return')

  const Component = new Function('require', 'definition', compiled)(require, definition)

  function node(type, text = '') {
    return { type, text, props: {}, style: {}, children: [], parent: null }
  }
  function all(current, predicate) {
    return current.children.flatMap((child) => [
      ...(predicate(child) ? [child] : []),
      ...all(child, predicate),
    ])
  }
  const renderer = Vue.createRenderer({
    createElement: (type) => node(type),
    createText: (text) => node('#text', text),
    createComment: (text) => node('#comment', text),
    setText: (n, text) => { n.text = text },
    setElementText: (n, text) => { n.children = []; n.text = text },
    patchProp: (n, key, prev, next) => { n.props[key] = next },
    insert(n, parent, anchor = null) {
      if (n.parent) n.parent.children.splice(n.parent.children.indexOf(n), 1)
      n.parent = parent
      const index = anchor ? parent.children.indexOf(anchor) : -1
      if (index < 0) parent.children.push(n)
      else parent.children.splice(index, 0, n)
    },
    remove(n) {
      n.parent.children.splice(n.parent.children.indexOf(n), 1)
      n.parent = null
    },
    parentNode: (n) => n.parent,
    nextSibling: (n) => n.parent?.children[n.parent.children.indexOf(n) + 1] || null,
  })

  const fromRef = Vue.ref(definition.from)
  const toRef = Vue.ref(definition.to)
  const nowRef = Vue.ref(definition.now)
  const labelsRef = Vue.ref({ approval: 'Human check' })
  const events = { shift: [], open: [] }

  const tree = node('root')
  const app = renderer.createApp({
    render: () =>
      Vue.h(Component, {
        runs: definition.runs,
        from: fromRef.value,
        to: toRef.value,
        now: nowRef.value,
        labels: labelsRef.value,
        onShift: (dir) => events.shift.push(dir),
        onOpen: (id) => events.open.push(id),
      }),
  })
  app.mount(tree)

  const find = (pred) => all(tree, pred)
  const textOf = (n) => (n.type === '#comment' ? '' : n.text + n.children.map(textOf).join(''))

  // 1. Runs outside [from, to] are filtered out (run-1280 is before Mon Dec 14)
  const trackButtons = () => find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-wrtc__track'))
  assert.equal(trackButtons().length, 5, '5 runs inside default Dec 14–Dec 17 window (excluding run-1280)')

  // 2. Accessible name includes label, subject, written status, and time
  const velaBtn = trackButtons().find((b) => b.props['aria-label']?.includes('Vela Freight'))
  assert.ok(velaBtn, 'Vela Freight track button present')
  assert.match(velaBtn.props['aria-label'], /Run #1283, Vela Freight – Needs you, 05:30 to now/)

  // 3. Custom labels override in legend, plus date range on footer
  assert.match(textOf(tree), /Human check/, 'custom labels prop applied')
  assert.match(textOf(tree), /Dec 14 – Dec 17/, 'footer date range rendered')

  // 4. Multi-day overview renders day row, now pill 02:34, vertical gridlines, and Upcoming lane
  assert.equal(find((n) => String(n.props.class || '').includes('ui-wrtc__days')).length, 1, 'day row shown for >= 24h range')
  const nowChip = find((n) => String(n.props.class || '').includes('ui-wrtc__chip--now'))[0]
  assert.ok(nowChip && textOf(nowChip).includes('02:34'), 'now pill shows 02:34')
  assert.ok(find((n) => String(n.props.class || '').includes('ui-wrtc__grid')).length >= 5, 'dashed vertical gridlines rendered')
  assert.ok(textOf(tree).includes('Upcoming') && textOf(tree).includes('12 leads'), 'Upcoming 12 leads lane rendered')

  // 5. Focus opens tooltip card with role="tooltip" and aria-describedby, and shades span band
  velaBtn.props.onFocus()
  await Vue.nextTick()
  const tip = find((n) => n.props.role === 'tooltip')[0]
  assert.ok(tip, 'tooltip card rendered on run focus')
  assert.equal(velaBtn.props['aria-describedby'], tip.props.id, 'aria-describedby links track button to tooltip')
  assert.match(textOf(tip), /Waiting on account owner sign-off/, 'tooltip lists phase notes')
  assert.ok(find((n) => String(n.props.class || '').includes('ui-wrtc__band')).length >= 1, 'span band shaded on focus')

  // 6. Escape dismisses tooltip
  velaBtn.props.onKeydown({ key: 'Escape' })
  await Vue.nextTick()
  assert.equal(find((n) => n.props.role === 'tooltip').length, 0, 'Escape dismisses tooltip')

  // 7. Click emits open with run id
  velaBtn.props.onClick()
  await Vue.nextTick()
  assert.deepEqual(events.open, ['run-1283'])

  // 8. Shift buttons appear in footer when @shift listener is attached and emit -1 / 1
  const earlierBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Shift range earlier')[0]
  const laterBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Shift range later')[0]
  assert.ok(earlierBtn && laterBtn, 'footer shift buttons rendered')
  earlierBtn.props.onClick()
  laterBtn.props.onClick()
  assert.deepEqual(events.shift, [-1, 1])

  // 9. Sub-24h range switches to Live view: no day row, data-live on axis
  fromRef.value = definition.liveRange.from
  toRef.value = definition.liveRange.to
  await Vue.nextTick()
  assert.equal(find((n) => String(n.props.class || '').includes('ui-wrtc__days')).length, 0, 'no day row in sub-24h live view')
  const liveAxis = find((n) => String(n.props.class || '').includes('ui-wrtc__axis'))[0]
  assert.equal(liveAxis.props['data-live'], '', 'axis has data-live attribute in live view')

  // 10. Shifting earlier reveals run-1280 (failed run with trigger phase)
  fromRef.value = definition.from - 24 * 3_600_000
  toRef.value = definition.to - 24 * 3_600_000
  await Vue.nextTick()
  assert.ok(trackButtons().some((b) => b.props['aria-label']?.includes('#1280')), 'shifting earlier reveals #1280')

  app.unmount()
  console.log('workflow-run-timeline contract + Vue interaction verification: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
