const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/ai-answer/'
const definition = JSON.parse(read(base + 'ai-answer.json'))
const source = read(base + 'MarginAiAnswer.vue')
const doc = read(base + 'MarginAiAnswerDoc.vue')
const demo = read(base + 'MarginAiAnswerDemo.vue')
const md = read('margin/ai-answer.md')
const agent = read('margin/agent-instructions/ai-answer.md')
const css = read('.vitepress/theme/margin-ai-answer.css')

async function main() {
  const { AI_ANSWER_SCHEMA } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs'))
  )
  assert.equal(definition.type, 'ai-answer')
  for (const field of ['type', 'meta', 'question', 'sources', 'answer', 'feedbackReasons', 'followUps', 'followUpAnswers']) {
    assert.ok(AI_ANSWER_SCHEMA.some((row) => row.field === field), `schema documents ${field}`)
  }

  assert.equal(definition.sources.length, 6, 'fixture provides 6 sources')
  assert.equal(new Set(definition.sources.map((s) => s.id)).size, 6, 'unique source ids')
  assert.equal(definition.followUps.length, 3, 'fixture provides 3 follow-ups')
  assert.deepEqual(definition.feedbackReasons, ['Not accurate', 'Wrong source', 'Too long', 'Out of date'])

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

  assert.match(doc, /IntelligentUiNotesBlock/)
  assert.match(doc, /aiAnswerIntelligentUiSpec/)
  assert.match(agent, /### Intelligent UI composition/)

  // Registration & Margin Bootstrap 6 scoping checks
  assert.match(md, /MarginAiAnswerDoc/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/ai-answer/)
  assert.match(read('scripts/patch-margin-sidebar.mjs'), /\/margin\/ai-answer/)
  assert.match(read('.vitepress/theme/index.ts'), /import '\.\/margin-ai-answer\.css'/)
  assert.match(demo, /lab b2-bs6 b2-margin/)
  assert.match(demo, /marginGuidePreviewDark/)

  // CSS contract checks
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /min-height: 44px/)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-aia-demo\s*\{[^}]*color-scheme:\s*light/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-aia-demo\s*\{[^}]*background:\s*transparent/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-aia-demo\s*\{[^}]*--bs-bg-body:\s*var\(--aia-bg\)/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-aia-demo\.lab-dark[^}]*color-scheme:\s*dark/s)
  assert.match(css, /html\[data-tpl='margin'\] \.mg-aia-demo :focus-visible/)

  // Compile all 3 SFCs
  for (const file of ['MarginAiAnswer.vue', 'MarginAiAnswerDemo.vue', 'MarginAiAnswerDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  // Execute real SFC via Vue custom renderer
  const { descriptor } = parse(source)
  let compiled = compileScript(descriptor, { id: 'aia-test', inlineTemplate: true }).content
  compiled = compiled
    .replace(/import\s*\{([^}]+)\}\s*from ['"]vue['"]/g, (_, names) =>
      `const {${names.replace(/\bas\b/g, ':')}} = require('vue')`,
    )
    .replace(/import defaultDefinition from ['"]\.\/ai-answer\.json['"]/, 'const defaultDefinition = definition')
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
    }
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

  const streamingRef = Vue.ref(false)
  const animateRef = Vue.ref(false)
  const events = { stop: 0, regenerate: 0, copy: [], feedback: [], followUp: [] }

  const tree = node('root')
  const app = renderer.createApp({
    render: () =>
      Vue.h(Component, {
        question: definition.question,
        sources: definition.sources,
        answer: definition.answer,
        followUps: definition.followUps,
        feedbackReasons: definition.feedbackReasons,
        streaming: streamingRef.value,
        animate: animateRef.value,
        framed: true,
        onStop: () => { events.stop += 1 },
        onRegenerate: () => { events.regenerate += 1 },
        onCopy: (text) => events.copy.push(text),
        onFeedback: (val, reason) => events.feedback.push({ val, reason }),
        onFollowUp: (q) => events.followUp.push(q),
      }),
  })
  app.mount(tree)

  const find = (pred) => all(tree, pred)
  const textOf = (n) => (n.type === '#comment' ? '' : n.text + n.children.map(textOf).join(''))

  // 1. Default desktop render shows 3 source cards + "+3" tile, question, paragraphs, list, and citations
  const sourceCards = () => find((n) => String(n.props.class || '').includes('ui-aia__source-card'))
  assert.equal(sourceCards().length, 3, 'desktop default shows 3 source cards')
  const moreBtn = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-aia__more-tile'))[0]
  assert.ok(moreBtn && textOf(moreBtn).trim() === '+3', '+3 overflow tile shown')
  assert.match(textOf(tree), /Where should we hold the team offsite in Lisbon\?/)
  assert.equal(find((n) => n.type === 'ul' && String(n.props.class || '').includes('ui-aia__list')).length, 1, 'bullet list rendered')

  // 2. Clicking +3 expands all 6 sources
  moreBtn.props.onClick()
  await Vue.nextTick()
  assert.equal(sourceCards().length, 6, 'all 6 sources shown after expanding +3')
  const collapseBtn = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-aia__collapse-sources'))[0]
  assert.ok(collapseBtn, 'collapse sources button visible')
  collapseBtn.props.onClick()
  await Vue.nextTick()
  assert.equal(sourceCards().length, 3, 'collapsed back to 3 sources')

  // 3. Citation chip focus opens accessible tooltip linked via aria-describedby & Esc closes it
  const cites = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-aia__cite'))
  assert.ok(cites.length >= 5, 'inline citation buttons rendered')
  const firstCite = cites[0]
  assert.match(firstCite.props['aria-label'], /Source 1: Wikipedia/)
  firstCite.props.onFocus({})
  await Vue.nextTick()
  const tip = find((n) => n.props.role === 'tooltip')[0]
  assert.ok(tip, 'citation preview tooltip opens on focus')
  assert.equal(firstCite.props['aria-describedby'], tip.props.id, 'aria-describedby links chip to tooltip')
  assert.equal(firstCite.props['aria-expanded'], 'true', 'aria-expanded set to true')
  assert.match(textOf(tip), /Alfama – the oldest district of Lisbon/)

  firstCite.props.onKeydown({ key: 'Escape', stopPropagation: () => {} })
  await Vue.nextTick()
  assert.equal(find((n) => n.props.role === 'tooltip').length, 0, 'Escape dismisses citation tooltip')

  // 4. Copy emits plain answer + numbered sources
  const copyBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Copy answer')[0]
  assert.ok(copyBtn, 'copy button present')
  await copyBtn.props.onClick()
  await Vue.nextTick()
  assert.equal(events.copy.length, 1, 'copy event emitted')
  assert.match(events.copy[0], /Alfama stands out/)
  assert.match(events.copy[0], /Sources:\n1\. Wikipedia/)
  assert.ok(!events.copy[0].includes('**'), 'bold markup stripped from copied text')

  // 5. Thumbs up emits feedback('up')
  const upBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Helpful')[0]
  upBtn.props.onClick()
  await Vue.nextTick()
  assert.equal(events.feedback[0].val, 'up')

  // 6. Thumbs down opens feedback form; selecting reason and submitting emits feedback('down', reason)
  const downBtn = find((n) => n.type === 'button' && n.props['aria-label'] === 'Not helpful')[0]
  downBtn.props.onClick()
  await Vue.nextTick()
  const reasonBtns = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-aia__reason-chip'))
  assert.equal(reasonBtns.length, 4, '4 feedback reasons shown')
  reasonBtns[1].props.onClick() // Wrong source
  await Vue.nextTick()
  const form = find((n) => n.type === 'form' && String(n.props.class || '').includes('ui-aia__feedback-panel'))[0]
  assert.ok(form, 'negative feedback form present')
  form.props.onSubmit({ preventDefault: () => {} })
  await Vue.nextTick()
  assert.deepEqual(events.feedback[1], { val: 'down', reason: 'Wrong source' })
  assert.match(textOf(tree), /Wrong source/, 'feedback confirmation rendered')

  // 7. Follow-up click emits follow-up event
  const followUps = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-aia__followup'))
  assert.equal(followUps.length, 3, '3 follow-up chips rendered')
  followUps[0].props.onClick()
  await Vue.nextTick()
  assert.deepEqual(events.followUp, ['Best neighborhoods for teams'])

  // 8. Streaming mode exposes aria-busy="true", "Reading 6 sources", and Stop button
  streamingRef.value = true
  await Vue.nextTick()
  const body = find((n) => String(n.props.class || '').includes('ui-aia__body'))[0]
  assert.equal(body.props['aria-busy'], 'true', 'aria-busy="true" while streaming')
  assert.match(textOf(tree), /Reading 6 sources/)
  const stopBtn = find((n) => n.type === 'button' && String(n.props.class || '').includes('ui-aia__stop-btn'))[0]
  assert.ok(stopBtn, 'Stop button visible while streaming')
  stopBtn.props.onClick()
  await Vue.nextTick()
  assert.equal(events.stop, 1, 'stop event emitted')
  assert.equal(body.props['aria-busy'], 'false', 'aria-busy="false" after Stop')
  assert.match(textOf(tree), /Stopped · 6 sources/)

  app.unmount()
  console.log('ai-answer contract + Vue interaction verification: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
