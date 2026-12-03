const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const configText = fs.readFileSync(path.join(root, '.vitepress/config.mts'), 'utf8')
const jsonPath = path.join(root, '.vitepress/theme/prompt-library/prompt-library.json')
const docPath = path.join(root, '.vitepress/theme/prompt-library/MarginPromptLibraryDoc.vue')
const componentPath = path.join(root, '.vitepress/theme/prompt-library/MarginPromptLibrary.vue')
const markdownPath = path.join(root, 'margin/prompt-library.md')
const agentPath = path.join(root, 'margin/agent-instructions/prompt-library.md')

const promptDef = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
const docText = fs.readFileSync(docPath, 'utf8')
const componentText = fs.readFileSync(componentPath, 'utf8')
const markdownText = fs.readFileSync(markdownPath, 'utf8')
const agentText = fs.readFileSync(agentPath, 'utf8')

assert.equal(promptDef.type, 'prompt-library')
assert.deepEqual(promptDef.library.filters, ['All', 'PR Auto-Pilot', 'ClickUp', 'Worktrees'])
assert.equal(promptDef.library.playbooks.length, 4)
assert.equal(promptDef.library.playbooks[0].title, 'PR merge sync')
assert.equal(promptDef.library.playbooks[0].variables[0].key, 'repo')
assert.match(promptDef.library.playbooks[0].template, /\{\{repo\}\}/)

assert.match(configText, /Prompt library/)
assert.match(configText, /\/margin\/prompt-library/)
assert.match(markdownText, /# Prompt library/)
assert.match(markdownText, /MarginPromptLibraryDoc/)

const requiredHeadings = [
  'Preview / Code',
  'When to use',
  'When not to use',
  'Installation',
  'Usage',
  'API reference',
  'Keyboard interactions',
  'Accessibility',
  'Motion',
  'Responsive behavior',
  'Notes for AI',
]

assertHeadingsInOrder(docText, requiredHeadings)
assertHeadingsInOrder(agentText, requiredHeadings)

assert.match(componentText, /metaKey \|\| event\.ctrlKey/)
assert.match(componentText, /Shortcut:/)
assert.match(componentText, /window\.addEventListener\('keydown', onKeydown\)/)
assert.match(componentText, /missingRequired/)
assert.match(componentText, /Insert into Maestro/)
assert.match(componentText, /assembledPrompt/)
assert.match(componentText, /copyPrompt/)

console.log('prompt-library contract verification: PASS')

function assertHeadingsInOrder(text, headings) {
  let index = -1
  for (const heading of headings) {
    const next = text.indexOf(heading)
    assert.ok(next > index, `"${heading}" should appear after the previous section`)
    index = next
  }
}
