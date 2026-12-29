const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')

const root = path.resolve(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')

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

function compileVue(file) {
  const { descriptor, errors } = parse(read(file))
  assert.deepEqual(errors, [], `${file} parse`)
  compileScript(descriptor, { id: file })
  const template = compileTemplate({ source: descriptor.template.content, filename: file, id: file })
  assert.deepEqual(template.errors, [], `${file} template compiles`)
}

function assertHeadings(doc, agent) {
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
}

const filesJson = JSON.parse(read('.vitepress/theme/file-browser/file-browser.json'))
const accountsJson = JSON.parse(read('.vitepress/theme/accounts-database/accounts-database.json'))
assert.equal(filesJson.type, 'file-browser')
assert.equal(accountsJson.type, 'accounts-database')
assert.ok(filesJson.folders.length >= 4)
assert.ok(filesJson.templates.length >= 4)
assert.ok(accountsJson.accounts.some((row) => !row.name))
assert.ok(accountsJson.accounts.some((row) => row.signal === 'unknown-signal'))
assert.ok(accountsJson.accounts.filter((row) => row.id === 'harborline').length === 2)
assert.ok(accountsJson.accounts.some((row) => /[\u0600-\u06FF]/.test(row.name)))

const pages = [
  {
    slug: 'files',
    marginMd: 'margin/examples/files.md',
    felixMd: 'felix/files.md',
    marginDoc: '.vitepress/theme/file-browser/MarginFilesDoc.vue',
    felixDoc: '.vitepress/theme/file-browser/FelixFilesDoc.vue',
    agent: 'margin/agent-instructions/examples/files.md',
    marginRoute: '/margin/examples/files',
    felixRoute: '/felix/files',
  },
  {
    slug: 'folder',
    marginMd: 'margin/examples/folder.md',
    felixMd: 'felix/folder.md',
    marginDoc: '.vitepress/theme/file-browser/MarginFolderDoc.vue',
    felixDoc: '.vitepress/theme/file-browser/FelixFolderDoc.vue',
    agent: 'margin/agent-instructions/examples/folder.md',
    marginRoute: '/margin/examples/folder',
    felixRoute: '/felix/folder',
  },
  {
    slug: 'accounts-database',
    marginMd: 'margin/examples/accounts-database.md',
    felixMd: 'felix/accounts-database.md',
    marginDoc: '.vitepress/theme/accounts-database/MarginAccountsDatabaseDoc.vue',
    felixDoc: '.vitepress/theme/accounts-database/FelixAccountsDatabaseDoc.vue',
    agent: 'margin/agent-instructions/examples/accounts-database.md',
    marginRoute: '/margin/examples/accounts-database',
    felixRoute: '/felix/accounts-database',
  },
]

const sharedDoc = read('.vitepress/theme/file-browser/ExampleScreenDoc.vue')
assert.match(sharedDoc, /IntelligentUiNotesBlock/)

for (const page of pages) {
  assertHeadings(sharedDoc, read(page.agent))
  assert.match(read(page.marginMd), new RegExp(page.marginDoc.split('/').pop().replace('.vue', '')))
  assert.match(read(page.felixMd), new RegExp(page.felixDoc.split('/').pop().replace('.vue', '')))
  assert.match(read('.vitepress/config.mts'), new RegExp(page.marginRoute.replace(/\//g, '\\/')))
  assert.match(read('.vitepress/config.mts'), new RegExp(page.felixRoute.replace(/\//g, '\\/')))
  assert.match(read(page.marginDoc), /IntelligentUiNotesBlock|ExampleScreenDoc/)
  assert.match(read(page.felixDoc), /felix/)
  compileVue(page.marginDoc)
  compileVue(page.felixDoc)
}

for (const file of [
  '.vitepress/theme/file-browser/FileBrowserScreen.vue',
  '.vitepress/theme/file-browser/MarginFilesDemo.vue',
  '.vitepress/theme/file-browser/MarginFolderDemo.vue',
  '.vitepress/theme/file-browser/FelixFilesDemo.vue',
  '.vitepress/theme/file-browser/FelixFolderDemo.vue',
  '.vitepress/theme/file-browser/ExampleScreenDoc.vue',
  '.vitepress/theme/accounts-database/AccountsDatabase.vue',
  '.vitepress/theme/accounts-database/MarginAccountsDatabaseDemo.vue',
  '.vitepress/theme/accounts-database/FelixAccountsDatabaseDemo.vue',
]) {
  compileVue(file)
}

const screen = read('.vitepress/theme/file-browser/FileBrowserScreen.vue')
assert.match(screen, /Create folder/)
assert.match(screen, /Add template/)
assert.match(screen, /Upload files/)
assert.match(screen, /onMounted/)
assert.doesNotMatch(screen, /window\.addEventListener\('keydown'[\s\S]*setup/)

const accounts = read('.vitepress/theme/accounts-database/AccountsDatabase.vue')
assert.match(accounts, /aria-sort/)
assert.match(accounts, /dir="auto"/)
assert.match(accounts, /No account open/)
assert.match(accounts, /onMounted/)

assert.match(read('.vitepress/theme/index.ts'), /margin-file-browser\.css/)
assert.match(read('.vitepress/theme/index.ts'), /margin-accounts-database\.css/)
assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-file-browser\.css/)
assert.match(read('.vitepress/theme/felix-margin-modules.css'), /felix-accounts-database\.css/)

for (const css of [
  '.vitepress/theme/margin-file-browser.css',
  '.vitepress/theme/margin-accounts-database.css',
  '.vitepress/theme/felix-file-browser.css',
  '.vitepress/theme/felix-accounts-database.css',
]) {
  const text = read(css)
  assert.match(text, /min-height: 44px/)
  assert.match(text, /font-size: 16px/)
  assert.match(text, /prefers-reduced-motion: reduce/)
  assert.match(text, /@container/)
  assert.match(text, /container-type: inline-size/)
}

assert.doesNotMatch(read('.vitepress/theme/felix-file-browser.css'), /#3a5ec4|#6389ea|#88a8f5|#e8edfc|#233c8a/)
assert.doesNotMatch(read('.vitepress/theme/felix-accounts-database.css'), /#3a5ec4|#6389ea|#88a8f5|#e8edfc|#233c8a/)
assert.match(read('.vitepress/theme/felix-file-browser.css'), /html\.felix\.felix-dark/)
assert.match(read('.vitepress/theme/felix-accounts-database.css'), /html\.felix\.felix-dark/)

assert.match(read('margin/examples/index.md'), /\/margin\/examples\/files/)
assert.match(read('margin/examples/index.md'), /\/margin\/examples\/folder/)
assert.match(read('margin/examples/index.md'), /\/margin\/examples\/accounts-database/)

console.log('files-folder-accounts: PASS')
