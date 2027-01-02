const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/cited-answer/'
const definition = JSON.parse(read(base + 'cited-answer.json'))
const source = read(base + 'MarginCitedAnswer.vue')
const doc = read(base + 'MarginCitedAnswerDoc.vue')
const demo = read(base + 'MarginCitedAnswerDemo.vue')
const md = read('margin/cited-answer.md')
const agent = read('margin/agent-instructions/cited-answer.md')
const css = read('.vitepress/theme/margin-cited-answer.css')

async function main() {
  const { CITED_ANSWER_SCHEMA } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs'))
  )
  assert.equal(definition.type, 'cited-answer')
  for (const field of ['type', 'meta', 'pagesRead', 'action', 'sources', 'segments']) {
    assert.ok(CITED_ANSWER_SCHEMA.some((row) => row.field === field), `schema documents ${field}`)
  }

  assert.equal(definition.sources.length, 3, 'fixture defines 3 sources')
  assert.equal(definition.segments.length, 6, 'fixture defines 6 sentences')
  assert.equal(
    definition.segments.filter((s) => Array.isArray(s.cite) && s.cite.length).length,
    5,
    '5 of 6 sentences are backed by a source',
  )
  assert.ok(definition.overflowSources.length >= 3, 'overflow sources exist for +N')

  const headings = [
    ['preview-code', 'Preview / Code'],
    ['anatomy', 'Anatomy'],
    ['variants', 'Variants'],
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

  assert.match(md, /MarginCitedAnswerDoc/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/cited-answer/)
  assert.match(read('.vitepress/config.mts'), /\/felix\/cited-answer/)
  assert.match(read('scripts/patch-margin-sidebar.mjs'), /\/margin\/cited-answer/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-cited-answer\.css'/)
  assert.match(read('felix/cited-answer.md'), /FelixCitedAnswerDoc/)
  assert.match(demo, /lab b2-bs6 b2-margin/)
  assert.match(demo, /marginGuidePreviewDark/)

  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /min-height: 44px/)
  assert.match(css, /max-width: 460px/)
  assert.match(css, /@media \(max-width: 360px\)/)
  assert.match(css, /vertical-align:\s*super/)
  assert.match(css, /@media \(width <= 640px\), \(pointer: coarse\)/)
  assert.match(css, /inset:\s*-13px -8px/)
  assert.match(css, /vertical-align:\s*middle/)
  const felixCss = read('.vitepress/theme/felix-cited-answer.css')
  assert.match(felixCss, /@media \(width <= 640px\), \(pointer: coarse\)/)
  assert.match(felixCss, /inset:\s*-13px -8px/)
  assert.match(felixCss, /vertical-align:\s*super/)
  assert.doesNotMatch(css, /\.ui-ca__marker \{\s*min-width: 44px/)
  assert.doesNotMatch(felixCss, /\.ui-ca__marker \{\s*min-width: 44px/)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-ca-demo\s*\{[^}]*color-scheme:\s*light/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-ca-demo\s*\{[^}]*background:\s*transparent/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-ca-demo\.lab-dark[^}]*color-scheme:\s*dark/s)

  for (const file of [
    'MarginCitedAnswer.vue',
    'MarginCitedAnswerDemo.vue',
    'MarginCitedAnswerDoc.vue',
    'FelixCitedAnswer.vue',
    'FelixCitedAnswerDemo.vue',
    'FelixCitedAnswerDoc.vue',
  ]) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  const { descriptor } = parse(source)
  let compiled = compileScript(descriptor, { id: 'ca-test', inlineTemplate: true }).content
  compiled = compiled
    .replace(/import\s*\{([^}]+)\}\s*from ['"]vue['"]/g, (_, names) =>
      `const {${names.replace(/\bas\b/g, ':')}} = require('vue')`,
    )
    .replace(/import defaultDefinition from ['"]\.\/cited-answer\.json['"]/, 'const defaultDefinition = definition')
    .replace('export default', 'return')

  const Component = new Function('require', 'definition', compiled)(require, definition)

  function node(type, text = '') {
    return {
      type,
      text,
      props: {},
      style: {},
      children: [],
      parent: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      focus() {
        this.focused = true
      },
      querySelectorAll: () => [],
      getBoundingClientRect: () => ({ width: 460, height: 400 }),
    }
  }
  function all(current, predicate) {
    return current.children.flatMap((child) => [
      ...(predicate(child) ? [child] : []),
      ...all(child, predicate),
    ])
  }
  function insertNode(n, parent, anchor = null) {
    if (n.parent) n.parent.children.splice(n.parent.children.indexOf(n), 1)
    n.parent = parent
    const index = anchor ? parent.children.indexOf(anchor) : -1
    if (index < 0) parent.children.push(n)
    else parent.children.splice(index, 0, n)
  }
  const renderer = Vue.createRenderer({
    createElement: (type) => node(type),
    createText: (text) => node('#text', text),
    createComment: (text) => node('#comment', text),
    setText: (n, text) => {
      n.text = text
    },
    setElementText: (n, text) => {
      n.children = []
      n.text = text
    },
    patchProp: (n, key, prev, next) => {
      n.props[key] = next
    },
    insert: insertNode,
    remove(n) {
      n.parent.children.splice(n.parent.children.indexOf(n), 1)
      n.parent = null
    },
    parentNode: (n) => n.parent,
    nextSibling: (n) => n.parent?.children[n.parent.children.indexOf(n) + 1] || null,
    insertStaticContent(content, parent, anchor = null) {
      const n = node('#static', content)
      insertNode(n, parent, anchor)
      return [n, n]
    },
  })

  const events = { preview: [], copy: [], open: [], action: 0 }
  const tree = node('root')
  const app = renderer.createApp({
    render: () =>
      Vue.h(Component, {
        definition,
        segments: definition.segments,
        sources: definition.sources,
        pagesRead: definition.pagesRead,
        action: definition.action,
        onPreviewChange: (id) => events.preview.push(id),
        onCopyQuote: (quote) => events.copy.push(quote),
        onOpenSource: (src) => events.open.push(src),
        onAction: () => {
          events.action += 1
        },
      }),
  })
  app.mount(tree)

  const find = (pred) => all(tree, pred)
  const textOf = (n) => (n.type === '#comment' ? '' : n.text + n.children.map(textOf).join(''))
  const noopEvt = { preventDefault() {}, stopPropagation() {}, currentTarget: null }

  const markers = () => find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-ca__marker'))
  const chips = () => find((n) => n.type === 'button' && n.props['data-ca-chip'] !== undefined && String(n.props.class || '').includes('ui-ca__chip'))
  const preview = () => find((n) => n.props.role === 'region')[0]
  const caption = () => find((n) => String(n.props.class || '').includes('ui-ca__caption'))[0]

  assert.equal(markers().length, 6, 'six citation markers')
  assert.equal(chips().length, 3, 'three source chips')
  assert.match(textOf(caption()), /5 of 6 sentences backed by a source/)
  assert.equal(preview().props.inert, true, 'closed preview is inert')
  assert.equal(markers()[0].props['aria-expanded'], 'false')
  assert.equal(markers()[0].props['aria-controls'], preview().props.id)
  assert.match(String(markers()[0].props['aria-label']), /Source 1: Tokenwise/)

  markers()[0].props.onClick({ ...noopEvt, currentTarget: markers()[0] })
  await Vue.nextTick()
  assert.equal(preview().props.inert, false, 'preview opens')
  assert.equal(markers()[0].props['aria-expanded'], 'true')
  assert.deepEqual(events.preview, ['caching'])
  assert.match(textOf(preview()), /read instead of recomputed/)
  assert.ok(find((n) => n.type === 'mark').length >= 1, 'matching keywords marked')

  const copyBtn = find((n) => n.type === 'button' && String(n.props['aria-label'] || '').includes('Copy quote'))[0]
  assert.ok(copyBtn, 'Copy quote button')
  await copyBtn.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(events.copy.length, 1)
  const live = find((n) => String(n.props.class || '').includes('ui-ca__live'))[0]
  assert.match(textOf(live), /Quote copied/)

  const closeBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Close source')[0]
  closeBtn.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(preview().props.inert, true, 'preview closes')
  assert.equal(events.preview.at(-1), null)

  chips()[1].props.onClick({ ...noopEvt, currentTarget: chips()[1] })
  await Vue.nextTick()
  assert.equal(events.preview.at(-1), 'prompts')
  chips()[1].props.onKeydown({ key: 'Escape', ...noopEvt })
  await Vue.nextTick()
  assert.equal(preview().props.inert, true, 'Esc closes preview')

  const actionBtn = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-ca__action'))[0]
  actionBtn.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(events.action, 1)

  const openLink = () => find((n) => n.type === 'a' && String(n.props.class || '').includes('ui-ca__btn--main'))[0]
  chips()[0].props.onClick({ ...noopEvt, currentTarget: chips()[0] })
  await Vue.nextTick()
  openLink().props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(events.open[0].id, 'caching')

  app.unmount()

  const overflowTree = node('root')
  const overflowApp = renderer.createApp({
    render: () =>
      Vue.h(Component, {
        definition,
        segments: definition.segments,
        sources: [...definition.sources, ...definition.overflowSources],
        pagesRead: 12,
        action: null,
      }),
  })
  overflowApp.mount(overflowTree)
  const overflowChips = all(overflowTree, (n) => n.type === 'button' && String(n.props.class || '').includes('ui-ca__chip'))
  assert.equal(overflowChips.length, 6, 'overflow fixture renders 6 chips before measurement')
  assert.equal(
    all(overflowTree, (n) => n.type === 'button' && String(n.props.class || '').includes('ui-ca__action')).length,
    0,
    'action omitted when null',
  )
  overflowApp.unmount()

  console.log('cited-answer contract + Vue interaction verification: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
