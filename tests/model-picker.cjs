const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const base = '.vitepress/theme/model-picker/'
const definition = JSON.parse(read(base + 'model-picker.json'))
const component = read(base + 'MarginModelPicker.vue')
const doc = read(base + 'MarginModelPickerDoc.vue')
const agent = read('margin/agent-instructions/model-picker.md')
const css = read('.vitepress/theme/margin-model-picker.css')

async function main() {
  assert.equal(definition.type, 'model-picker')
  const { picker } = definition
  assert.deepEqual(picker.profiles, ['Fast', 'Balanced', 'Deep'])
  assert.equal(new Set(picker.models.map(model => model.id)).size, picker.models.length)
  assert.ok(picker.models.some(model => !model.available), 'offline fixture')
  const defaultModel = picker.models.find(model => model.id === picker.defaultModelId)
  assert.ok(defaultModel.available)
  assert.equal(defaultModel.profile, picker.defaultProfile)
  for (const model of picker.models) {
    for (const field of ['id', 'name', 'profile', 'summary', 'speed', 'quality', 'cost', 'context', 'useCase']) {
      assert.ok(typeof model[field] === 'string' && model[field].length, field)
    }
    assert.equal(typeof model.available, 'boolean')
    assert.ok(picker.profiles.includes(model.profile))
  }
  const { MODEL_PICKER_SCHEMA } = await import(pathToFileURL(path.join(root, '.vitepress/theme/margin-example-schemas.mjs')))
  for (const { field } of MODEL_PICKER_SCHEMA) {
    assert.notEqual(field.split('.').reduce((value, key) => value?.[key], definition), undefined, field)
  }
  for (const text of [doc, agent]) {
    let previous = -1
    for (const heading of ['Preview / Code', 'When to use', 'When not to use', 'Installation', 'Usage', 'API reference', 'Keyboard interactions', 'Accessibility', 'Motion', 'Responsive behavior', 'Notes for AI']) {
      const index = text.indexOf(heading)
      assert.ok(index > previous, heading)
      previous = index
    }
    for (const term of ['modelId', 'profile', 'disabled', 'apply', 'var(--motion-duration)', 'prefers-reduced-motion: reduce']) assert.ok(text.includes(term), term)
    assert.ok(!text.includes('MarginAffectUiPattern'))
  }
  assert.match(read('margin/model-picker.md'), /theme\/model-picker\/MarginModelPickerDoc.vue/)
  assert.match(read('.vitepress/config.mts'), /\/margin\/model-picker/)
  assert.match(read('.vitepress/theme/index.ts'), /import '.\/margin-model-picker.css'/)
  for (const term of ['canApply', 'selectedModel.value?.available', 'props.disabled', "defineEmits(['apply'])", 'useId()', '<fieldset', '<legend', 'type="radio"', ':disabled="!model.available"', 'role="status"', 'aria-live="polite"', 'No models match']) assert.ok(component.includes(term), term)
  assert.match(css, /outline: 2px solid #6389ea/)
  assert.match(css, /outline-offset: 3px/)
  for (const term of ['var(--surface', 'var(--ink', 'var(--line', 'var(--motion-duration)', 'prefers-reduced-motion: reduce', 'max-width: 860px', 'max-width: 560px']) assert.ok(css.includes(term), term)
  // Compile actual Vue scripts and templates, including the documentation snippets.
  const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
  for (const file of ['MarginModelPicker.vue', 'MarginModelPickerDemo.vue', 'MarginModelPickerDoc.vue']) {
    const { descriptor, errors } = parse(read(base + file), { filename: file })
    assert.deepEqual(errors, [])
    const script = compileScript(descriptor, { id: file })
    const compiled = compileTemplate({ source: descriptor.template.content, filename: file, id: file, compilerOptions: { bindingMetadata: script.bindings } })
    assert.deepEqual(compiled.errors, [], file)
  }
  console.log('model-picker contract verification: PASS')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
