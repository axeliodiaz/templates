#!/usr/bin/env node
/**
 * Inject Intelligent UI pilot blocks into margin/agent-instructions/*.md
 * from .vitepress/theme/intelligent-ui-notes/*.mjs (single source of truth).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { aiAnswerIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/ai-answer.mjs'
import { agentCheckpointsIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agent-checkpoints.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const agentRoot = path.join(root, 'margin/agent-instructions')

const PILOT = {
  'ai-answer.md': aiAnswerIntelligentUiMarkdown('margin'),
  'agent-checkpoints.md': agentCheckpointsIntelligentUiMarkdown('margin'),
}

const BLOCK_START = '### Intelligent UI composition'

function patchNotesSection(relPath, blockMarkdown) {
  const file = path.join(agentRoot, relPath)
  let text = fs.readFileSync(file, 'utf8')
  const heading = '## Notes for AI'
  const hIdx = text.indexOf(heading)
  if (hIdx === -1) throw new Error(`missing ${heading} in ${relPath}`)

  const afterHeading = text.slice(hIdx + heading.length)
  const block = `\n\n${blockMarkdown}\n`
  const startIdx = afterHeading.indexOf(BLOCK_START)
  if (startIdx !== -1) {
    const rest = afterHeading.slice(startIdx + BLOCK_START.length)
    const nextSection = rest.search(/\n## /)
    const legacyStart = rest.search(/\n- /)
    const cutAt =
      legacyStart === -1
        ? nextSection === -1
          ? rest.length
          : nextSection
        : legacyStart
    text = text.slice(0, hIdx + heading.length) + block + afterHeading.slice(startIdx + BLOCK_START.length + cutAt)
  } else {
    const legacy = afterHeading.indexOf('\n- ')
    if (legacy === -1) text = text.slice(0, hIdx + heading.length) + block + afterHeading
    else text = text.slice(0, hIdx + heading.length) + block + afterHeading.slice(legacy)
  }
  fs.writeFileSync(file, text)
  console.log('sync-intelligent-ui-agent-notes:', relPath)
}

for (const [rel, block] of Object.entries(PILOT)) {
  patchNotesSection(rel, block)
}