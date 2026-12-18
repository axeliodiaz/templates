#!/usr/bin/env node
/**
 * ROB-42: keep each template sidebar "Examples" group sorted A–Z by visible label
 * (case-insensitive, locale-aware). Margin's nested Examples (Overview first) is
 * handled by sort-margin-sidebar-groups.mjs — skipped here.
 *
 * Usage: node scripts/sort-template-examples-sidebar.mjs [--check] [file]
 * Default file: .vitepress/config.mts
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const check = args.includes('--check')
const rel = args.filter((a) => a !== '--check')[0] ?? '.vitepress/config.mts'
const file = path.isAbsolute(rel) ? rel : path.join(root, rel)

const collator = new Intl.Collator('en', { sensitivity: 'accent', numeric: true })
const HEADER = /\{ text: 'Examples', collapsed: false, items: \[\s*$/
const ENTRY_RE = /\{ text: '((?:[^'\\]|\\.)*)', link: '([^']*)' \}/

function unescapeLabel(s) {
  return s.replace(/\\'/g, "'")
}

function labelFromItem(chunk) {
  const m = chunk.match(ENTRY_RE)
  return m ? unescapeLabel(m[1]) : null
}

/** Return [start, endExclusive] indices in `lines` for the Examples `items` array body. */
function examplesBodyRange(lines, headerIdx) {
  let depth = 1
  let i = headerIdx + 1
  for (; i < lines.length; i++) {
    const line = lines[i]
    for (const ch of line) {
      if (ch === '[') depth++
      else if (ch === ']') depth--
    }
    if (depth === 0) return [headerIdx + 1, i]
  }
  throw new Error(`Examples block end not found near line ${headerIdx + 1}`)
}

/** Split top-level comma-separated object literals inside an `items: [...]` body. */
function splitTopLevelItems(bodyText) {
  const items = []
  let depth = 0
  let start = -1
  for (let i = 0; i < bodyText.length; i++) {
    const ch = bodyText[i]
    if (ch === '{') {
      if (depth === 0) start = i
      depth++
    } else if (ch === '}') {
      depth--
      if (depth === 0 && start !== -1) {
        items.push(bodyText.slice(start, i + 1).trim())
        start = -1
      }
    }
  }
  return items
}

function sortExamplesBlock(bodyText, indent) {
  const chunks = splitTopLevelItems(bodyText)
  if (chunks.length === 0) return { bodyText, changed: false }

  const seen = new Set()
  const parsed = chunks
    .map((chunk) => {
      const label = labelFromItem(chunk)
      const linkM = chunk.match(/link: '([^']*)'/)
      const link = linkM?.[1] ?? ''
      return { chunk, label: label ?? chunk, link }
    })
    .filter((p) => {
      if (p.link && seen.has(p.link)) return false
      if (p.link) seen.add(p.link)
      return true
    })

  parsed.sort(
    (a, b) =>
      collator.compare(String(a.label), String(b.label)) ||
      (a.link || '').localeCompare(b.link || ''),
  )

  const lines = parsed.map((p) => {
    const oneLine = p.chunk.replace(/\s+/g, ' ').trim()
    if (oneLine.includes('items:')) {
      const withComma = oneLine.endsWith(',') ? oneLine : `${oneLine},`
      return indent + withComma
    }
    const m = oneLine.match(ENTRY_RE)
    if (!m) return indent + (oneLine.endsWith(',') ? oneLine : `${oneLine},`)
    const esc = unescapeLabel(m[1]).replace(/'/g, "\\'")
    return `${indent}{ text: '${esc}', link: '${m[2]}' },`
  })

  const newBody = `${lines.join('\n')}\n`
  const normalizedOld = bodyText.endsWith('\n') ? bodyText : `${bodyText}\n`
  const changed = newBody !== normalizedOld
  return { bodyText: newBody, changed }
}

function sortCollapsedFalseExamples(text) {
  const lines = text.split('\n')
  let changed = false
  let groups = 0

  for (let i = 0; i < lines.length; i++) {
    if (!HEADER.test(lines[i])) continue
    const [bodyStart, bodyEnd] = examplesBodyRange(lines, i)
    const bodyLines = lines.slice(bodyStart, bodyEnd)
    const bodyText = bodyLines.join('\n')
    const indentMatch = bodyLines.find((l) => l.trim().startsWith('{'))?.match(/^(\s*)/)
    const indent = indentMatch?.[1] ?? '        '

    const { bodyText: sortedBody, changed: blockChanged } = sortExamplesBlock(bodyText, indent)
    groups++
    if (blockChanged) {
      changed = true
      const newLines = sortedBody.replace(/\n$/, '').split('\n')
      lines.splice(bodyStart, bodyEnd - bodyStart, ...newLines)
      i = bodyStart + newLines.length
    } else {
      i = bodyEnd
    }
  }

  return { text: lines.join('\n'), changed, groups }
}

let text = fs.readFileSync(file, 'utf8')
const result = sortCollapsedFalseExamples(text)
if (check) {
  if (result.changed) {
    console.error(`sort-template-examples-sidebar: ${rel} has Examples groups that are not sorted A–Z`)
    process.exit(1)
  }
  console.log(`sort-template-examples-sidebar: ${rel} OK (${result.groups} Examples groups)`)
} else if (result.changed) {
  fs.writeFileSync(file, result.text)
  console.log(`sort-template-examples-sidebar: sorted ${rel} (${result.groups} Examples groups)`)
} else {
  console.log(`sort-template-examples-sidebar: ${rel} already sorted`)
}