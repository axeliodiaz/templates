const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/chat-composer/'
const definition = JSON.parse(read(base + 'chat-composer.json'))
const source = read(base + 'MarginChatComposer.vue')
const doc = read(base + 'MarginChatComposerDoc.vue')
const demo = read(base + 'MarginChatComposerDemo.vue')
const md = read('margin/chat-composer.md')
const agent = read('margin/agent-instructions/chat-composer.md')
const css = read('.vitepress/theme/margin-chat-composer.css')

async function main() {
  const { CHAT_COMPOSER_SCHEMA } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs'))
  )
  assert.equal(definition.type, 'chat-composer')
  for (const field of [
    'type',
    'meta',
    'placeholder',
    'approval',
    'approvalModes',
    'models',
    'attachItems',
    'dictation',
    'folders',
    'apps',
    'connectedApps',
    'tray',
  ]) {
    assert.ok(CHAT_COMPOSER_SCHEMA.some((row) => row.field === field), `schema documents ${field}`)
  }

  assert.equal(definition.approvalModes.length, 3, 'fixture defines 3 approval modes')
  assert.deepEqual(
    definition.approvalModes.map((m) => m.id),
    ['ask', 'auto', 'full'],
    'approval mode ids match affectUI spec',
  )
  assert.ok(definition.models.length >= 3, 'fixture provides models')
  assert.ok(definition.folders.length >= 3, 'fixture provides folders')
  assert.ok(definition.apps.length >= 3, 'fixture provides at least 3 apps')

  // Verify doc & agent sections in order
  const headings = [
    ['preview-code', 'Preview / Code'],
    ['when-to-use', 'When to use'],
    ['when-not-to-use', 'When not to use'],
    ['anatomy', 'Anatomy'],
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

  // Registration & Margin Bootstrap 6 scoping checks
  assert.match(md, /MarginChatComposerDoc/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/chat-composer/)
  assert.match(read('scripts/patch-margin-sidebar.mjs'), /\/margin\/chat-composer/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-chat-composer\.css'/)
  assert.match(demo, /lab b2-bs6 b2-margin/)
  assert.match(demo, /marginGuidePreviewDark/)

  // CSS contract checks
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /min-height: 44px/)
  assert.match(css, /font-size: 16px/)
  assert.match(css, /max-width: 560px/)
  assert.match(css, /@media \(max-width: 400px\)/)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-cc-demo\s*\{[^}]*color-scheme:\s*light/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-cc-demo\s*\{[^}]*background:\s*transparent/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-cc-demo\s*\{[^}]*--bs-bg-body:\s*var\(--cc-bg\)/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-cc-demo\.lab-dark[^}]*color-scheme:\s*dark/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-cc-demo :focus-visible/)

  // Compile all 3 SFCs
  for (const file of ['MarginChatComposer.vue', 'MarginChatComposerDemo.vue', 'MarginChatComposerDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  // Execute real SFC via Vue custom renderer
  const { descriptor } = parse(source)
  let compiled = compileScript(descriptor, { id: 'cc-test', inlineTemplate: true }).content
  compiled = compiled
    .replace(/import\s*\{([^}]+)\}\s*from ['"]vue['"]/g, (_, names) =>
      `const {${names.replace(/\bas\b/g, ':')}} = require('vue')`,
    )
    .replace(/import defaultDefinition from ['"]\.\/chat-composer\.json['"]/, 'const defaultDefinition = definition')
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
      focus: () => {},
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
    setText: (n, text) => { n.text = text },
    setElementText: (n, text) => { n.children = []; n.text = text },
    patchProp: (n, key, prev, next) => { n.props[key] = next },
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

  const trayRef = Vue.ref(true)
  const events = {
    send: [],
    model: [],
    attach: [],
    approval: [],
    learnMore: 0,
    folder: [],
    apps: [],
  }

  const tree = node('root')
  const app = renderer.createApp({
    render: () =>
      Vue.h(Component, {
        definition,
        tray: trayRef.value,
        onSend: (msg, details) => events.send.push({ msg, details }),
        onModelChange: (m) => events.model.push(m),
        onAttach: (item) => events.attach.push(item),
        onApprovalChange: (mode) => events.approval.push(mode),
        onLearnMore: () => { events.learnMore += 1 },
        onFolderChange: (f) => events.folder.push(f),
        onAppsChange: (ids) => events.apps.push(ids),
      }),
  })
  app.mount(tree)

  const find = (pred) => all(tree, pred)
  const textOf = (n) => (n.type === '#comment' ? '' : n.text + n.children.map(textOf).join(''))
  const noopEvt = { preventDefault: () => {}, stopPropagation: () => {} }

  const hasClass = (n, cls) => String(n.props.class || '').split(/\s+/).includes(cls)

  // 1. Default render: textarea with placeholder, toolbar, recessed tray
  const textarea = () => find((n) => n.type === 'textarea')[0]
  assert.ok(textarea(), 'textarea rendered')
  assert.equal(textarea().props.placeholder, 'Start by typing...')
  assert.equal(find((n) => hasClass(n, 'ui-cc__tray')).length, 1, 'tray rendered by default')

  // 2. Typing + Shift+Enter does not send; Enter sends and clears
  textarea().props.onInput({ target: { value: 'Ship release notes' } })
  await Vue.nextTick()
  textarea().props.onKeydown({ key: 'Enter', shiftKey: true, ...noopEvt })
  await Vue.nextTick()
  assert.equal(events.send.length, 0, 'Shift+Enter does not send')

  textarea().props.onKeydown({ key: 'Enter', shiftKey: false, ...noopEvt })
  await Vue.nextTick()
  assert.equal(events.send.length, 1, 'Enter sends non-empty prompt')
  assert.equal(events.send[0].msg, 'Ship release notes')
  assert.equal(events.send[0].details.model, 'auto')
  assert.equal(textarea().props.value, '', 'textarea cleared after send')

  // 3. Approval listbox: open via keyboard, navigate with ArrowDown/End/Home, pick Full access, verify danger state
  const approvalBtn = () => find((n) => n.props['data-cc-trigger'] === 'approval')[0]
  approvalBtn().props.onKeydown({ key: 'ArrowDown', ...noopEvt })
  await Vue.nextTick()
  const approvalMenu = () => find((n) => n.props.role === 'listbox' && n.props['aria-label'] === 'How should actions be approved?')[0]
  assert.ok(approvalMenu(), 'approval listbox opens on ArrowDown')
  assert.equal(approvalBtn().props['aria-expanded'], 'true')
  assert.ok(approvalMenu().props['aria-activedescendant'], 'aria-activedescendant set on open listbox')

  // Move to Full access (index 2: ask=0 -> auto=1 -> full=2)
  approvalMenu().props.onKeydown({ key: 'ArrowDown', ...noopEvt })
  approvalMenu().props.onKeydown({ key: 'ArrowDown', ...noopEvt })
  await Vue.nextTick()
  approvalMenu().props.onKeydown({ key: 'Enter', ...noopEvt })
  await Vue.nextTick()
  assert.deepEqual(events.approval, ['full'])
  assert.match(String(approvalBtn().props.class || ''), /is-danger/, 'Full access adds danger class')

  // Learn more lives in the approval menu header and emits learn-more
  approvalBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  const learnMore = find((n) => n.type === 'button' && textOf(n) === 'Learn more')[0]
  assert.ok(learnMore, 'Learn more header button present')
  learnMore.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(events.learnMore, 1, 'Learn more emits learn-more event')
  approvalMenu().props.onKeydown({ key: 'Escape', ...noopEvt })
  await Vue.nextTick()

  // Open again -> Escape closes menu
  approvalBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  approvalMenu().props.onKeydown({ key: 'Escape', ...noopEvt })
  await Vue.nextTick()
  assert.equal(approvalMenu(), undefined, 'Escape closes approval menu')

  // 4. Model listbox picks Claude Fable 5.1
  const modelBtn = () => find((n) => n.props['data-cc-trigger'] === 'model')[0]
  modelBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  const modelMenu = find((n) => n.props.role === 'listbox' && n.props['aria-label'] === 'Model')[0]
  assert.ok(modelMenu, 'model listbox opens')
  modelMenu.props.onKeydown({ key: 'ArrowDown', ...noopEvt })
  await Vue.nextTick()
  modelMenu.props.onKeydown({ key: 'Enter', ...noopEvt })
  await Vue.nextTick()
  assert.equal(events.model[0].id, 'claude-fable-5-1')
  assert.match(textOf(modelBtn()), /Claude Fable 5.1/)

  // 5. Folder listbox selects and toggles back to null
  const folderBtn = () => find((n) => n.props['data-cc-trigger'] === 'folder')[0]
  folderBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  const folderMenu = () => find((n) => n.props.role === 'listbox' && n.props['aria-label'] === 'Work in a folder')[0]
  assert.ok(folderMenu(), 'folder listbox opens')
  folderMenu().props.onKeydown({ key: 'Enter', ...noopEvt })
  await Vue.nextTick()
  assert.equal(events.folder[0], definition.folders[0])
  assert.match(textOf(folderBtn()), new RegExp(definition.folders[0]))

  // Picking same folder again clears it to null
  folderBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  folderMenu().props.onKeydown({ key: 'Enter', ...noopEvt })
  await Vue.nextTick()
  assert.equal(events.folder[1], null, 're-picking selected folder emits null')
  assert.match(textOf(folderBtn()), /Work in a folder/)

  // 6. Connect apps checkbox menu toggles apps
  const appsBtn = () => find((n) => n.props['data-cc-trigger'] === 'apps')[0]
  appsBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  const appsMenu = () => find((n) => n.props.role === 'menu' && n.props['aria-label'] === 'Apps')[0]
  assert.ok(appsMenu(), 'Connect apps menu opens')
  const appCheckboxes = find((n) => n.props.role === 'menuitemcheckbox')
  assert.equal(appCheckboxes.length, definition.apps.length, 'menuitemcheckbox for each app')
  appCheckboxes[1].props.onClick(noopEvt) // connect Slack
  await Vue.nextTick()
  assert.deepEqual(events.apps[0], ['gmail', 'slack'])
  appsMenu().props.onKeydown({ key: 'Escape', ...noopEvt })
  await Vue.nextTick()

  // 7. Plus menu with tray=false moves Connect apps into the + menu
  trayRef.value = false
  await Vue.nextTick()
  assert.equal(find((n) => hasClass(n, 'ui-cc__tray')).length, 0, 'tray hidden when tray=false')
  const plusBtn = () => find((n) => n.props['data-cc-trigger'] === 'plus')[0]
  plusBtn().props.onClick(noopEvt)
  await Vue.nextTick()
  const plusMenu = find((n) => n.props.role === 'menu' && n.props['aria-label'] === 'Add to the chat')[0]
  assert.ok(plusMenu, '+ menu opens')
  assert.match(textOf(plusMenu), /Files and folders/, 'plus menu lists Files and folders')
  assert.match(textOf(plusMenu), /Attach Claude/, 'plus menu lists Attach Claude')
  assert.match(textOf(plusMenu), /PDF/, 'plus menu lists PDF')
  assert.match(textOf(plusMenu), /Connect apps/, 'apps move into + menu when tray=false')
  const planCheckbox = find((n) => n.props.role === 'menuitemcheckbox' && /Plan mode/.test(textOf(n)))[0]
  assert.ok(planCheckbox, 'Plan mode menuitemcheckbox present')
  planCheckbox.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.ok(events.attach.includes('plan'), 'Plan mode emits attach("plan")')
  plusMenu.props.onKeydown({ key: 'Escape', ...noopEvt })
  await Vue.nextTick()

  // 8. Voice dictation: start -> Use recording inserts transcript into textarea
  const micBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Voice input')[0]
  assert.ok(micBtn, 'microphone button present')
  micBtn.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(find((n) => String(n.props.class || '').includes('ui-cc__recording')).length, 1, 'recording UI active')
  const useBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Use recording')[0]
  assert.ok(useBtn, 'Use recording button visible while recording')
  useBtn.props.onClick(noopEvt)
  await Vue.nextTick()
  assert.equal(find((n) => String(n.props.class || '').includes('ui-cc__recording')).length, 0, 'recording stopped')
  assert.match(textarea().props.value, /Draft/, 'dictation transcript inserted into prompt')

  app.unmount()
  console.log('chat-composer contract + Vue interaction verification: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
