#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  MARGIN_STUDIO_COMPONENTS,
  MARGIN_STUDIO_EXAMPLES,
} from './margin-demos-manifest.mjs'
import { MARGIN_STUDIO_EXAMPLE_COPY } from '../.vitepress/theme/margin-studio/margin-studio-component-docs.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function vueImport(demo, depth = 2) {
  const base = `${'../'.repeat(depth)}.vitepress/theme`
  if (demo.component.startsWith('Margin')) {
    return `import ${demo.component} from '${base}/margin-demos/${demo.component}.vue'`
  }
  return `import ${demo.component} from '${base}/${demo.component}.vue'`
}

function propAttrs(demo) {
  const lines = []
  for (const [k, v] of Object.entries(demo.props || {})) {
    lines.push(typeof v === 'string' ? `${k}="${v}"` : `:${k}="${v}"`)
  }
  return lines.join(' ')
}

function componentPage(demo) {
  if (demo.slug === 'gauges') {
    return `---
pageClass: margin-scoped-guide
---
<script setup>
import MarginGaugesDoc from '../.vitepress/theme/margin-studio/MarginGaugesDoc.vue'
</script>

# Gauges

Adaptable gauge lab for Margin-themed analytics surfaces.

<MarginGaugesDoc />

[Margin overview](/margin)

<span id="mg-margin-gauges" hidden aria-hidden="true"></span>
`
  }

  let extraImports = ''
  let attrs = propAttrs(demo)
  let usage = demo.usage
  if (demo.slug === 'decision-tree') {
    extraImports = `import { sampleDecisions } from '../.vitepress/theme/decision-tree.sample.ts'\n`
    usage = '<DecisionTree :decisions="sampleDecisions" />'
    attrs = ':decisions="sampleDecisions"'
  }
  const tag = attrs.startsWith(':') ? `<${demo.component} ${attrs} />` : attrs ? `<${demo.component} ${attrs} />` : `<${demo.component} />`
  const usageEsc = usage.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

  return `---
pageClass: margin-scoped-guide
---
<script setup>
${vueImport(demo, 1)}
${extraImports}import MarginStudioComponentDoc from '../.vitepress/theme/margin-studio/MarginStudioComponentDoc.vue'
const usage = '${usageEsc}'
</script>

# ${demo.title}

Margin component · \`/margin/${demo.slug}\`

<MarginStudioComponentDoc slug="${demo.slug}" :usage="usage">
  ${tag}
</MarginStudioComponentDoc>

[Components & Examples](/margin/examples/)
`
}

function examplePage(demo) {
  const attrs = propAttrs(demo)
  const tag = attrs ? `<${demo.component} ${attrs} />` : `<${demo.component} />`
  const usage = demo.usage.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
  const copy = MARGIN_STUDIO_EXAMPLE_COPY
  const intro = copy.intro(demo.title).replace(/\*\*/g, '')
  const used = (copy.componentsUsed[demo.slug] || []).map((line) => `- ${line}`).join('\n')

  return `---
pageClass: margin-scoped-guide
---
<script setup>
${vueImport(demo, 2)}
import MarginDemoShell from '../../.vitepress/theme/margin-demos/MarginDemoShell.vue'
const usage = '${usage}'
</script>

# ${demo.title}

${intro}

<MarginDemoShell :copy="usage">
  ${tag}
</MarginDemoShell>

## Components used

${used || '- See related Margin components in the sidebar.'}

[Examples index](/margin/examples/)
`
}

function agentComponentStub(demo) {
  return `# ${demo.title}

Margin component · /margin/${demo.slug}

\`${demo.usage}\`

Fictitious sample data. Pair with \`MarginGuidePreview\` for light/dark at 390px.
`
}

function agentExampleStub(demo) {
  return `# ${demo.title}

Margin example · /margin/examples/${demo.slug}

\`${demo.usage}\`

Composition page — links sibling components in the doc body.
`
}

const examplesDir = path.join(root, 'margin/examples')
const agentExamplesDir = path.join(root, 'margin/agent-instructions/examples')
fs.mkdirSync(examplesDir, { recursive: true })
fs.mkdirSync(agentExamplesDir, { recursive: true })

const exampleIndex = [
  '---',
  'pageClass: margin-scoped-guide',
  '---',
  '',
  '# Examples',
  '',
  'Full screens and flows composed from Margin components. Each page includes a live preview and copyable markup.',
  '',
  '<span id="mg-margin-examples-index" hidden aria-hidden="true"></span>',
  '',
  '## Catalog',
  '',
  ...MARGIN_STUDIO_EXAMPLES.map(
    (d) => `- [${d.title}](/margin/examples/${d.slug}) — \`${d.usage}\``,
  ),
  '',
]
fs.writeFileSync(path.join(examplesDir, 'index.md'), exampleIndex.join('\n'))

for (const demo of MARGIN_STUDIO_COMPONENTS) {
  if (demo.slug === 'gauges') continue // keep hand-tuned or overwrite
  fs.writeFileSync(path.join(root, 'margin', `${demo.slug}.md`), componentPage(demo))
  fs.writeFileSync(path.join(root, 'margin/agent-instructions', `${demo.slug}.md`), agentComponentStub(demo))
}

fs.writeFileSync(path.join(root, 'margin/gauges.md'), componentPage({ slug: 'gauges', title: 'Gauges' }))
fs.writeFileSync(path.join(root, 'margin/agent-instructions/gauges.md'), agentComponentStub(MARGIN_STUDIO_COMPONENTS[0]))

const HAND_AUTHORED_EXAMPLES = new Set(['accounts-database', 'agents', 'agent-tasks', 'agent-skills', 'files', 'folder'])
for (const demo of MARGIN_STUDIO_EXAMPLES) {
  if (HAND_AUTHORED_EXAMPLES.has(demo.slug)) continue
  fs.writeFileSync(path.join(examplesDir, `${demo.slug}.md`), examplePage(demo))
  fs.writeFileSync(path.join(agentExamplesDir, `${demo.slug}.md`), agentExampleStub(demo))
}

fs.writeFileSync(
  path.join(agentExamplesDir, 'index.md'),
  `# Examples index\n\n${MARGIN_STUDIO_EXAMPLES.map((d) => `- [${d.title}](https://templates.axeldiaz.com/margin/examples/${d.slug}): \`${d.usage}\``).join('\n')}\n`,
)

console.log(
  `scaffold-margin-studio-pages: ${MARGIN_STUDIO_COMPONENTS.length} components, ${MARGIN_STUDIO_EXAMPLES.length} examples`,
)