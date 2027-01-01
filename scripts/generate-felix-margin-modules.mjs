#!/usr/bin/env node
/**
 * Port Margin component modules to Felix (interactive guides + felix CSS skins).
 * Skips agent-flame-graph (reference implementation from PR #558).
 *
 * Re-sync an existing Felix module after editing Margin docs:
 *   node scripts/generate-felix-margin-modules.mjs --force ai-answer agent-checkpoints
 *
 * Intelligent UI notes (`intelligent-ui-notes/*.mjs`) are shared; Doc SFCs import
 * `IntelligentUiNotesBlock.vue` and surface-specific specs (`margin` vs `felix`).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const theme = path.join(root, '.vitepress/theme')
const felixPreviewImportFrom = (fromDir) => {
  const rel = path.relative(fromDir, path.join(theme, 'agent-flame-graph/FelixGuidePreview.vue'))
  return rel.startsWith('.') ? rel : `./${rel}`
}

const SKIP = new Set(['agent-flame-graph', 'analytics'])
const SPECIAL_ROOT_DOCS = new Set(['squash-force-push'])

const FELIX_COLOR_REPLACEMENTS = [
  [/html\[data-tpl='margin'\]/g, 'html.felix'],
  [/html\[data-tpl="margin"\]/g, 'html.felix'],
  [/#6389ea/gi, '#0f8c8b'],
  [/#22252b/g, '#082422'],
  [/#676e7b/g, '#636158'],
  [/#e0e3e9/g, '#cfcabf'],
  [/#eceef5/g, '#efebe7'],
  [/#f5f5f7/g, '#fefcf9'],
  [/#1a1d24/g, '#152b2a'],
  [/#252a33/g, '#234343'],
  // Margin blue and slate leftovers (TEM-410). The exact-hex list above missed
  // these, so regenerated modules kept Margin's palette instead of Felix's
  // linen/turquoise one.
  [/rgba\(99,\s*137,\s*234,/g, 'rgba(15, 140, 139,'],
  [/#e8edfc/gi, '#d4fffe'],
  [/#3a5ec4/gi, '#065958'],
  [/#233c8a/gi, '#065958'],
  [/#2e3b61/gi, '#065958'],
  [/#88a8f5/gi, '#2bf2f1'],
  [/#c5d4ff/gi, '#a9f7f5'],
  [/#28334e/gi, '#152b2a'],
  [/#181b22/gi, '#082422'],
  [/#1d2029/gi, '#152b2a'],
  [/#262b38/gi, '#234343'],
  [/#2a3040/gi, '#1a4b47'],
  [/#242833/gi, '#234343'],
  [/#7da0f5/gi, '#2bf2f1'],
  [/#eaedf5/gi, '#fefcf9'],
  [/#b3bccd/gi, '#97cbc9'],
  [/#363d4e/gi, '#35605f'],
  [/#dce4f8/gi, '#d4fffe'],
  [/#edf2ff/gi, '#fefcf9'],
  [/#48536d/gi, '#35605f'],
  [/#0f1528/gi, '#082422'],
  [/#f4f6fb/gi, '#fefcf9'],
  [/#1b1f28/gi, '#082422'],
  [/#f7f8fc/gi, '#fefcf9'],
  [/#222735/gi, '#152b2a'],
  [/#d4dae8/gi, '#cfcabf'],
]

function toFelixCss(src, label) {
  let out = src
  for (const [re, rep] of FELIX_COLOR_REPLACEMENTS) out = out.replace(re, rep)
  return `/* Felix skin — ${label} (from Margin; edit via scripts/generate-felix-margin-modules.mjs) */\n${out}`
}

function moduleBase(importName) {
  return importName.replace(/^Margin/, '').replace(/(Doc|Demo|Page)$/, '')
}

function transformVueContent(src, base, fromDir) {
  let out = src
  const previewPath = felixPreviewImportFrom(fromDir).replace(/\\/g, '/')
  out = out.replace(/from ['"]\.\.\/MarginGuidePreview\.vue['"]/g, `from '${previewPath}'`)
  out = out.replace(/from ['"]\.\/MarginGuidePreview\.vue['"]/g, `from '${previewPath}'`)
  out = out.replace(/from ['"]\.\.\/\.\.\/MarginGuidePreview\.vue['"]/g, `from '${previewPath}'`)
  out = out.replaceAll('MarginGuidePreview', 'FelixGuidePreview')
  out = out.replace(/from ['"]\.\.\/FelixGuidePreview\.vue['"]/g, `from '${previewPath}'`)

  if (base) {
    const marginPrefix = `Margin${base}`
    const felixPrefix = `Felix${base}`
    out = out.replaceAll(marginPrefix, felixPrefix)
  }

  out = out.replaceAll('margin-agent-', 'felix-agent-')
  out = out.replace(/margin-(?!example-|emails|demos)/g, 'felix-')
  out = out.replaceAll('/margin/', '/felix/')
  out = out.replaceAll('`#6389ea`', '`#0f8c8b`')
  out = out.replaceAll('2px #6389ea', '2px #0f8c8b')
  out = out.replaceAll('Margin design tokens', 'Felix design tokens')
  out = out.replaceAll('Margin token surface', 'Felix token surface')
  out = out.replaceAll('html[data-tpl="margin"]', 'html.felix')
  out = out.replaceAll("html[data-tpl='margin']", 'html.felix')
  out = out.replaceAll('theme="margin"', 'theme="felix"')

  // Keep explicit cross-references to Margin modules
  out = out.replaceAll('/felix/reference/', '/margin/reference/')
  out = out.replace(/\[Margin reference module\]\(\/felix\//g, '[Margin reference module](/margin/')

  out = out.replaceAll("aiAnswerIntelligentUiSpec('margin')", "aiAnswerIntelligentUiSpec('felix')")
  out = out.replaceAll("agentCheckpointsIntelligentUiSpec('margin')", "agentCheckpointsIntelligentUiSpec('felix')")

  return out
}

function resolveMarginCss(slug) {
  const candidates = [
    `margin-${slug}.css`,
    `margin-agent-${slug}.css`,
  ]
  for (const f of candidates) {
    if (fs.existsSync(path.join(theme, f))) return f
  }
  if (fs.existsSync(path.join(theme, 'affectui/data', `${slug}.json`))) {
    return 'margin-affectui-patterns.css'
  }
  return null
}

function felixCssName(marginCssFile) {
  return marginCssFile.replace(/^margin-/, 'felix-')
}

function parseMarginMd(slug) {
  const mdPath = path.join(root, 'margin', `${slug}.md`)
  const md = fs.readFileSync(mdPath, 'utf8')
  const imp = md.match(/import\s+(\w+)\s+from\s+'([^']+)'/)
  if (!imp) throw new Error(`No import in margin/${slug}.md`)
  const titleM = md.match(/^# (.+)$/m)
  const title = titleM?.[1] ?? slug
  let intro = ''
  for (const line of md.split('\n')) {
    if (line.startsWith('# ') || line.startsWith('---') || line.startsWith('<script') || line.startsWith('import')) continue
    if (line.startsWith('## ') || line.startsWith('<') || line.startsWith('Canonical')) break
    if (line.trim()) intro += `${line.trim()} `
  }
  intro = intro.trim()
  return { importName: imp[1], importPath: imp[2], title, intro }
}

function themePathFromImport(importPath) {
  const rel = importPath.replace('../.vitepress/theme/', '')
  return path.join(theme, rel)
}

function collectRelatedVueFiles(docVuePath, base) {
  const dir = path.dirname(docVuePath)
  const files = []
  if (fs.existsSync(docVuePath)) files.push(docVuePath)
  for (const suffix of ['Demo.vue', '.vue']) {
    const name = `Margin${base}${suffix === 'Demo.vue' ? 'Demo' : ''}.vue`
    const p = path.join(dir, suffix === 'Demo.vue' ? `Margin${base}Demo.vue` : `Margin${base}.vue`)
    if (fs.existsSync(p) && !files.includes(p)) files.push(p)
  }
  const demoP = path.join(dir, `Margin${base}Demo.vue`)
  if (fs.existsSync(demoP) && !files.includes(demoP)) files.push(demoP)
  const compP = path.join(dir, `Margin${base}.vue`)
  if (fs.existsSync(compP) && !files.includes(compP)) files.push(compP)
  return files
}

function felixIntroForSlug(slug, intro) {
  let text = intro || `Felix-language module ported from the Margin reference.`
  if (slug === 'squash-force-push') {
    text = text.replaceAll('/margin/squash-force-push/submodules', '/felix/squash-force-push/submodules')
  }
  if (slug === 'correos') return felixCorreosIntro(text)
  return text
}

function writeFelixMarkdown(slug, title, intro, felixDocImport, felixDocName) {
  const anchor = `fx-felix-${slug}`
  const body = `---
pageClass: felix-scoped-guide
---

<script setup>
import ${felixDocName} from '${felixDocImport}'
</script>

# ${title}

${felixIntroForSlug(slug, intro)}

<${felixDocName} />

Canonical URL: \`https://templates.axeldiaz.com/felix/${slug}\`

<span id="${anchor}" hidden aria-hidden="true"></span>

[Return to Felix](/felix/) · [Margin reference module](/margin/${slug})
`
  fs.writeFileSync(path.join(root, 'felix', `${slug}.md`), body)
}

function patchConfigSidebar(slugs) {
  const configPath = path.join(root, '.vitepress/config.mts')
  let config = fs.readFileSync(configPath, 'utf8')
  const header = "{ text: 'Examples', collapsed: false, items: ["
  const idx = config.indexOf(header)
  if (idx === -1) throw new Error('Felix Examples block not found')
  const start = idx + header.length
  let depth = 1
  let end = start
  for (; end < config.length; end++) {
    const ch = config[end]
    if (ch === '[') depth++
    else if (ch === ']') {
      depth--
      if (depth === 0) break
    }
  }
  const body = config.slice(start, end)
  const existingLinks = new Set([...body.matchAll(/link: '(\/felix\/[^']+)'/g)].map((m) => m[1]))

  const entries = []
  for (const slug of slugs) {
    const link = `/felix/${slug}`
    if (existingLinks.has(link)) continue
    const { title } = parseMarginMd(slug)
    const label = title.replace(/^Margin\s+/i, '').replace(/\b\w/g, (c, i) => (i === 0 ? c.toUpperCase() : c))
    entries.push({ text: title.startsWith('Margin') ? title.replace(/^Margin\s+/, '') : title, link, title })
  }

  if (entries.length === 0) return

  const lines = entries.map((e) => {
    const text = e.text === 'Agent Flame Graph' ? 'Agent Flame Graph' : e.text
    const display =
      slugDisplayName(slugs.find((s) => `/felix/${s}` === e.link) ?? '') || text
    return `            { text: '${display.replace(/'/g, "\\'")}', link: '${e.link}' },`
  })

  const insert = `\n${lines.join('\n')}`
  config = config.slice(0, end) + insert + config.slice(end)
  fs.writeFileSync(configPath, config)
}

function slugDisplayName(slug) {
  const { title } = parseMarginMd(slug)
  if (slug === 'agent-flame-graph') return 'Agent Flame Graph'
  if (slug === 'ai-answer') return 'AI answer'
  if (slug === 'pr-lifecycle') return 'PR lifecycle'
  if (slug === 'squash-force-push') return 'Squash → force push'
  if (slug === 'correos') return 'Transactional emails'
  if (slug === 'plan-vs-actual') return 'Plan vs actual'
  if (slug === 'workflow-run-timeline') return 'Workflow run timeline'
  if (slug === 'live-session') return 'Live session'
  if (slug === 'chat-composer') return 'Chat composer'
  if (slug === 'cited-answer') return 'Cited answer'
  return title.charAt(0).toUpperCase() + title.slice(1)
}

function listMissingSlugs() {
  const marginFiles = fs.readdirSync(path.join(root, 'margin')).filter((f) => f.endsWith('.md'))
  return marginFiles
    .map((f) => f.replace(/\.md$/, ''))
    .filter((slug) => {
      if (SKIP.has(slug)) return false
      if (slug === 'analytics') return false
      const felixMd = path.join(root, 'felix', `${slug}.md`)
      if (fs.existsSync(felixMd)) {
        const content = fs.readFileSync(felixMd, 'utf8')
        if (content.includes('felix-scoped-guide') && content.includes('Felix') && content.includes('Doc')) return false
        if (slug === 'agent-flame-graph') return false
      }
      return !fs.existsSync(felixMd) || !fs.readFileSync(felixMd, 'utf8').includes('Felix') 
    })
    .filter((slug) => fs.existsSync(path.join(root, 'margin', `${slug}.md`)))
}

const generatedCss = new Set()

function portSlug(slug) {
  if (slug === 'agent-flame-graph') return
  const { importName, importPath } = parseMarginMd(slug)
  const docPath = themePathFromImport(importPath)
  const base = moduleBase(importName)
  const felixDocName = `Felix${base}Doc`
  const docDir = path.dirname(docPath)

  const marginCss = resolveMarginCss(slug)
  if (marginCss) {
    const src = fs.readFileSync(path.join(theme, marginCss), 'utf8')
    const felixFile = felixCssName(marginCss)
    const outPath = path.join(theme, felixFile)
    if (!fs.existsSync(outPath) || marginCss === 'margin-affectui-patterns.css') {
      fs.writeFileSync(outPath, toFelixCss(src, slug))
      generatedCss.add(felixFile)
    }
  }

  const vueFiles = new Set()
  if (fs.existsSync(docPath)) vueFiles.add(docPath)
  if (SPECIAL_ROOT_DOCS.has(slug) && docPath.includes('MarginSquash')) {
    vueFiles.add(docPath)
    for (const f of fs.readdirSync(path.join(theme, 'squash-force-push'))) {
      if (f.startsWith('Margin') && f.endsWith('.vue')) {
        vueFiles.add(path.join(theme, 'squash-force-push', f))
      }
    }
  } else {
    for (const f of collectRelatedVueFiles(docPath, base)) vueFiles.add(f)
  }

  for (const vueFile of vueFiles) {
    const src = fs.readFileSync(vueFile, 'utf8')
    const fromDir = path.dirname(vueFile)
    const outName = path.basename(vueFile).replace(/^Margin/, 'Felix')
  if (outName === path.basename(vueFile)) continue
    const outPath = path.join(fromDir, outName)
    fs.writeFileSync(outPath, transformVueContent(src, base, fromDir))
  }

  // Thin wrapper when main component exists
  const marginComp = path.join(docDir, `Margin${base}.vue`)
  const felixComp = path.join(docDir, `Felix${base}.vue`)
  if (fs.existsSync(marginComp) && !fs.existsSync(felixComp)) {
    fs.writeFileSync(
      felixComp,
      `<script setup lang="ts">
import Margin${base} from './Margin${base}.vue'

defineOptions({ inheritAttrs: false })
</script>

<template>
  <Margin${base} v-bind="$attrs" />
</template>
`,
    )
  }

  const relDocImport =
    '../.vitepress/theme/' + path.relative(theme, docDir).replace(/\\/g, '/') + `/${felixDocName}.vue`
  const { title, intro } = parseMarginMd(slug)
  writeFelixMarkdown(slug, title, intro, relDocImport, felixDocName)
}

function writeFelixAffectUiPatterns() {
  const src = path.join(theme, 'margin-affectui-patterns.css')
  const out = path.join(theme, 'felix-affectui-patterns.css')
  if (fs.existsSync(src)) {
    fs.writeFileSync(out, toFelixCss(fs.readFileSync(src, 'utf8'), 'affectui-patterns'))
    generatedCss.add('felix-affectui-patterns.css')
  }
}

function writeFelixMarginModulesIndex() {
  const imports = [...generatedCss].sort()
  if (generatedCss.has('felix-affectui-patterns.css')) {
    // already included
  } else {
    writeFelixAffectUiPatterns()
    imports.push('felix-affectui-patterns.css')
  }
  const unique = [...new Set(imports)].sort()
  const body = unique.map((f) => `@import './${f}';`).join('\n') + '\n'
  fs.writeFileSync(path.join(theme, 'felix-margin-modules.css'), body)
}

function writeSquashSubmodulesFelixPage() {
  const subDocSrc = path.join(theme, 'margin-examples/MarginSquashSubmodulesDoc.vue')
  const subDocOut = path.join(theme, 'margin-examples/FelixSquashSubmodulesDoc.vue')
  if (fs.existsSync(subDocSrc)) {
    const src = fs.readFileSync(subDocSrc, 'utf8')
    fs.writeFileSync(
      subDocOut,
      transformVueContent(src, 'SquashSubmodules', path.join(theme, 'margin-examples')),
    )
  }
  const dir = path.join(root, 'felix', 'squash-force-push')
  fs.mkdirSync(dir, { recursive: true })
  const body = `---
pageClass: felix-scoped-guide
---

<script setup>
import FelixSquashSubmodulesDoc from '../../.vitepress/theme/margin-examples/FelixSquashSubmodulesDoc.vue'
</script>

# Squash → force push · reference frames

Each card is a static <code>FelixSquashForcePush</code> with a <code>state</code> prop matching one frame of the squash workflow. PR frames include an expandable **Checks running** / **6 checks passed** control (frames \`5a′\` and \`5b′\` show the list open).

[Composed autoplay card](/felix/squash-force-push)

<FelixSquashSubmodulesDoc />

Canonical URL: \`https://templates.axeldiaz.com/felix/squash-force-push/submodules\`

<span id="fx-felix-squash-force-push-submodules" hidden aria-hidden="true"></span>

[Return to Felix](/felix/) · [Margin reference module](/margin/squash-force-push/submodules)
`
  fs.writeFileSync(path.join(dir, 'submodules.md'), body)
}

function felixCorreosIntro(intro) {
  return intro.replace(/Margin's job-economics/g, "Felix's job-economics")
}

function writeAnalyticsAndCorreos() {
  // analytics — Felix dashboard page (MarginDashboard; no separate CSS file)
  const analyticsMd = `---
pageClass: felix-scoped-guide
aside: false
---

<script setup>
import MarginDashboard from '../.vitepress/theme/MarginDashboard.vue'
</script>

# Profitability analytics

Field-service profitability workspace in the Felix shell: linen surfaces, slate type, and turquoise focus. Five screens with fictitious data only.

<MarginDashboard />

[Return to Felix](/felix/) · [Margin reference](/margin/analytics)
`
  if (!fs.existsSync(path.join(root, 'felix', 'analytics.md'))) {
    fs.writeFileSync(path.join(root, 'felix', 'analytics.md'), analyticsMd)
  }

  const { intro } = parseMarginMd('correos')
  writeFelixMarkdown(
    'correos',
    'Transactional emails',
    intro,
    '../.vitepress/theme/margin-examples/FelixCorreosPage.vue',
    'FelixCorreosPage',
  )
  const correosSrc = fs.readFileSync(path.join(theme, 'margin-examples/MarginCorreosPage.vue'), 'utf8')
  const out = transformVueContent(correosSrc, 'Correos', path.join(theme, 'margin-examples'))
  fs.writeFileSync(path.join(theme, 'margin-examples/FelixCorreosPage.vue'), out.replace('MarginCorreosPage', 'FelixCorreosPage').replaceAll('MarginCorreos', 'FelixCorreos'))
}

const forceFlagIdx = process.argv.indexOf('--force')
const forcedSlugs =
  forceFlagIdx === -1
    ? []
    : process.argv.slice(forceFlagIdx + 1).filter((arg) => !arg.startsWith('-'))

const slugs = [...new Set([...listMissingSlugs().filter((s) => !SKIP.has(s)), ...forcedSlugs])]
writeFelixAffectUiPatterns()

for (const slug of slugs) {
  try {
    portSlug(slug)
    console.log('ported', slug)
  } catch (e) {
    console.error('fail', slug, e.message)
  }
}

writeSquashSubmodulesFelixPage()
writeAnalyticsAndCorreos()
writeFelixMarginModulesIndex()
patchConfigSidebar([...slugs, 'analytics', 'correos'])

console.log(`generate-felix-margin-modules: ${slugs.length} modules (+ analytics/correos)`)