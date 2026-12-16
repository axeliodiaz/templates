#!/usr/bin/env node
/**
 * ROB-37: keep the Margin sidebar subgroups "Components" and "Examples"
 * (inside "Components & Examples") sorted A–Z by visible label
 * (case-insensitive, locale-aware). The Examples "Overview" link stays first.
 * Usage: node scripts/sort-margin-sidebar-groups.mjs [--check] [files...]
 * Default files: .vitepress/config.mts and scripts/patch-margin-sidebar.mjs.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const check = args.includes('--check')
const files = args.filter((a) => a !== '--check')
const targets = files.length ? files : ['.vitepress/config.mts', 'scripts/patch-margin-sidebar.mjs']

const collator = new Intl.Collator('en', { sensitivity: 'accent', numeric: true })
const ITEM = /^(\s*)\{ text: '((?:[^'\\]|\\.)*)', link: '([^']*)' \},\s*$/

function sortBlock(text, headerRe, keepFirst) {
  const lines = text.split('\n')
  const start = lines.findIndex((l) => headerRe.test(l))
  if (start === -1) throw new Error(`Sidebar block not found: ${headerRe}`)
  let end = start + 1
  while (end < lines.length && !/^\s*\]\},?\s*$/.test(lines[end])) end++
  if (end >= lines.length) throw new Error(`Sidebar block end not found: ${headerRe}`)
  const body = lines.slice(start + 1, end)
  // Template placeholders (e.g. ${exampleItems}) are left untouched.
  if (body.some((l) => l.includes('${'))) return { text, changed: false, labels: [] }
  const parsed = body.map((l) => {
    const m = l.match(ITEM)
    if (!m) throw new Error(`Unexpected sidebar line: ${l}`)
    return { line: l, label: m[2].replace(/\\'/g, "'"), link: m[3] }
  })
  const pinned = keepFirst ? parsed.filter((p) => p.link === keepFirst) : []
  const rest = parsed.filter((p) => !pinned.includes(p))
  rest.sort((a, b) => collator.compare(a.label, b.label) || a.link.localeCompare(b.link))
  const sorted = [...pinned, ...rest].map((p) => p.line)
  const changed = sorted.some((l, i) => l !== body[i])
  lines.splice(start + 1, body.length, ...sorted)
  return { text: lines.join('\n'), changed, labels: [...pinned, ...rest].map((p) => p.label) }
}

let failed = false
for (const rel of targets) {
  const file = path.isAbsolute(rel) ? rel : path.join(root, rel)
  let text = fs.readFileSync(file, 'utf8')
  const c = sortBlock(text, /^\s*\{ text: 'Components', items: \[\s*$/, null)
  text = c.text
  const e = sortBlock(text, /^\s*\{ text: 'Examples', collapsed: true, link: '\/margin\/examples\/', items: \[\s*$/, '/margin/examples/')
  text = e.text
  if (check) {
    if (c.changed || e.changed) {
      failed = true
      console.error(`sort-margin-sidebar-groups: ${rel} is not sorted A–Z (Components changed: ${c.changed}, Examples changed: ${e.changed})`)
    } else {
      console.log(`sort-margin-sidebar-groups: ${rel} OK`)
    }
  } else if (c.changed || e.changed) {
    fs.writeFileSync(file, text)
    console.log(`sort-margin-sidebar-groups: sorted ${rel}`)
  } else {
    console.log(`sort-margin-sidebar-groups: ${rel} already sorted`)
  }
}
if (failed) process.exit(1)
