const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const Vue = require('vue')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/live-session/'
const definition = JSON.parse(read(base + 'live-session.json'))
const source = read(base + 'MarginLiveSession.vue')
const doc = read(base + 'MarginLiveSessionDoc.vue')
const demo = read(base + 'MarginLiveSessionDemo.vue')
const md = read('margin/live-session.md')
const agent = read('margin/agent-instructions/live-session.md')
const css = read('.vitepress/theme/margin-live-session.css')

async function main() {
  const { LIVE_SESSION_SCHEMA } = await import(
    pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs'))
  )
  assert.equal(definition.type, 'live-session')
  for (const field of ['type', 'task', 'agents', 'messages', 'steps', 'context', 'demoScript']) {
    assert.ok(LIVE_SESSION_SCHEMA.some((row) => row.field === field), `schema documents ${field}`)
  }

  const kinds = new Set(definition.messages.map((m) => m.kind))
  for (const k of ['message', 'handoff']) assert.ok(kinds.has(k), `fixture covers kind ${k}`)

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

  assert.match(md, /MarginLiveSessionDoc/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/live-session/)
  assert.match(read('.vitepress/config.mts'), /\/felix\/live-session/)
  assert.match(read('.vitepress/theme/index.ts'), /margin-live-session\.css/)
  assert.match(demo, /b2-bs6 b2-margin/)
  assert.match(demo, /marginGuidePreviewDark/)
  assert.match(demo, /IntersectionObserver/)
  assert.match(source, /aria-label="task"/)
  assert.match(source, /role="tablist"/)
  assert.match(doc, /IntelligentUiNotesBlock/)

  assert.match(css, /--ui-lss-max-height/)
  assert.match(css, /container.*860px|max-width: 860px/)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /min-height: 44px/)
  assert.match(css, /font-size: 16px/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)

  for (const file of ['MarginLiveSession.vue', 'MarginLiveSessionDemo.vue', 'MarginLiveSessionDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file))
    assert.deepEqual(errors, [])
    compileScript(descriptor, { id: file })
    const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
    assert.deepEqual(template.errors, [], `${file} template compiles`)
  }

  console.log('live-session structure: PASS')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})