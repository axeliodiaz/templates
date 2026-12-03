const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const configText = fs.readFileSync(path.join(root, '.vitepress/config.mts'), 'utf8')
const requiredHeadings = [
  { doc: '<h2 id="preview-code">Preview / Code</h2>', agent: '## Preview / Code' },
  { doc: '<h2 id="when-to-use">When to use</h2>', agent: '## When to use' },
  { doc: '<h2 id="when-not-to-use">When not to use</h2>', agent: '## When not to use' },
  { doc: '<h2 id="installation">Installation</h2>', agent: '## Installation' },
  { doc: '<h2 id="usage">Usage</h2>', agent: '## Usage' },
  { doc: '<h2 id="api-reference">API reference</h2>', agent: '## API reference' },
  { doc: '<h2 id="keyboard-interactions">Keyboard interactions</h2>', agent: '## Keyboard interactions' },
  { doc: '<h2 id="accessibility">Accessibility</h2>', agent: '## Accessibility' },
  { doc: '<h2 id="motion">Motion</h2>', agent: '## Motion' },
  { doc: '<h2 id="responsive-behavior">Responsive behavior</h2>', agent: '## Responsive behavior' },
  { doc: '<h2 id="notes-for-ai">Notes for AI</h2>', agent: '## Notes for AI' },
]

module.exports = function verifyAffectUiContract({ slug, title, componentName }) {
  const jsonPath = path.join(root, `.vitepress/theme/affectui/data/${slug}.json`)
  const docPath = path.join(root, `.vitepress/theme/affectui/${componentName}Doc.vue`)
  const demoPath = path.join(root, `.vitepress/theme/affectui/${componentName}Demo.vue`)
  const sharedDocPath = path.join(root, '.vitepress/theme/affectui/MarginAffectUiDoc.vue')
  const markdownPath = path.join(root, `margin/${slug}.md`)
  const agentPath = path.join(root, `margin/agent-instructions/${slug}.md`)

  const definition = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
  const docText = fs.readFileSync(docPath, 'utf8')
  const demoText = fs.readFileSync(demoPath, 'utf8')
  const sharedDocText = fs.readFileSync(sharedDocPath, 'utf8')
  const markdownText = fs.readFileSync(markdownPath, 'utf8')
  const agentText = fs.readFileSync(agentPath, 'utf8')

  assert.equal(definition.type, 'affectui-pattern')
  assert.equal(definition.slug, slug)
  assert.match(configText, new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  assert.match(configText, new RegExp(`/margin/${slug}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  assert.match(markdownText, new RegExp(`# ${title}`))
  assert.match(markdownText, new RegExp(`${componentName}Doc`))
  assert.match(docText, /MarginAffectUiDoc/)
  assert.match(demoText, /MarginAffectUiPattern/)

  assertHeadingsInOrder(sharedDocText, requiredHeadings.map((item) => item.doc))
  assertHeadingsInOrder(agentText, requiredHeadings.map((item) => item.agent))
}

function assertHeadingsInOrder(text, headings) {
  let index = -1
  for (const heading of headings) {
    const next = text.indexOf(heading)
    assert.ok(next > index, `"${heading}" should appear after the previous section`)
    index = next
  }
}
