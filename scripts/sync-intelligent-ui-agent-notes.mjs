#!/usr/bin/env node
/**
 * Inject Intelligent UI pilot blocks into margin/agent-instructions/*.md
 * from .vitepress/theme/intelligent-ui-notes/*.mjs (single source of truth).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { aiAnswerIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/ai-answer.mjs'
import { agentActivityLogIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agent-activity-log.mjs'
import { agentCheckpointsIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agent-checkpoints.mjs'
import { liveSessionIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/live-session.mjs'
import { revenueAnalyticsIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/revenue-analytics.mjs'
import { agentAnalyticsIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agent-analytics.mjs'
import { filesIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/files.mjs'
import { folderIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/folder.mjs'
import { accountsDatabaseIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/accounts-database.mjs'
import { agentsIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agents.mjs'
import { agentTasksIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agent-tasks.mjs'
import { agentSkillsIntelligentUiMarkdown } from '../.vitepress/theme/intelligent-ui-notes/agent-skills.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const agentRoot = path.join(root, 'margin/agent-instructions')

const PILOT = {
  'ai-answer.md': aiAnswerIntelligentUiMarkdown('margin'),
  'agent-activity-log.md': agentActivityLogIntelligentUiMarkdown('margin'),
  'agent-checkpoints.md': agentCheckpointsIntelligentUiMarkdown('margin'),
  'live-session.md': liveSessionIntelligentUiMarkdown('margin'),
  'examples/analytics.md': revenueAnalyticsIntelligentUiMarkdown('margin'),
  'examples/agent-analytics.md': agentAnalyticsIntelligentUiMarkdown('margin'),
  'examples/files.md': filesIntelligentUiMarkdown('margin'),
  'examples/folder.md': folderIntelligentUiMarkdown('margin'),
  'examples/accounts-database.md': accountsDatabaseIntelligentUiMarkdown('margin'),
  'examples/agents.md': agentsIntelligentUiMarkdown('margin'),
  'examples/agent-tasks.md': agentTasksIntelligentUiMarkdown('margin'),
  'examples/agent-skills.md': agentSkillsIntelligentUiMarkdown('margin'),
}

const BLOCK_START = '### Intelligent UI composition'

/** Next `## ` or `### ` heading (not `####`) after blockStart, or -1. */
function findIntelligentUiBlockEnd(textFromBlockHeading) {
  if (!textFromBlockHeading.startsWith(BLOCK_START)) {
    throw new Error('findIntelligentUiBlockEnd: expected block heading')
  }
  const afterTitle = textFromBlockHeading.slice(BLOCK_START.length)
  const rel = afterTitle.search(/\n(?:## |### (?!#))/)
  return rel === -1 ? textFromBlockHeading.length : BLOCK_START.length + rel
}

function patchNotesSection(relPath, blockMarkdown) {
  const file = path.join(agentRoot, relPath)
  let text = fs.readFileSync(file, 'utf8')
  const heading = '## Notes for AI'
  const hIdx = text.indexOf(heading)
  if (hIdx === -1) throw new Error(`missing ${heading} in ${relPath}`)

  const afterHeading = text.slice(hIdx + heading.length)
  const normalizedBlock = `\n\n${blockMarkdown.trim()}\n`
  const startIdx = afterHeading.indexOf(BLOCK_START)
  if (startIdx !== -1) {
    const fromBlock = afterHeading.slice(startIdx)
    const removeLen = findIntelligentUiBlockEnd(fromBlock)
    const suffix = afterHeading.slice(startIdx + removeLen).replace(/^\n+/, '')
    text =
      text.slice(0, hIdx + heading.length) +
      normalizedBlock +
      (suffix.length ? suffix.replace(/^\n*/, '') : '')
  } else {
    const legacy = afterHeading.indexOf('\n- ')
    const trailing =
      legacy === -1 ? afterHeading.replace(/^\n+/, '') : afterHeading.slice(legacy).replace(/^\n+/, '')
    text = text.slice(0, hIdx + heading.length) + normalizedBlock + trailing
  }
  fs.writeFileSync(file, text)
  console.log('sync-intelligent-ui-agent-notes:', relPath)
}

for (const [rel, block] of Object.entries(PILOT)) {
  patchNotesSection(rel, block)
}