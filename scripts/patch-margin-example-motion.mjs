#!/usr/bin/env node
/**
 * Adds useMarginExampleMotion to Margin example roots and updates Motion doc copy.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const theme = path.join(root, '.vitepress/theme')

const motionDocSnippet = `Rows and panels entrance-stagger on preview mount (<code>320ms</code>, <code>8px</code> rise, <code>cubic-bezier(0.16, 1, 0.3, 1)</code>, <code>30ms</code> stagger). Meters and <code>progress</code> fill from zero over <code>380–420ms</code>. Buttons use <code>var(--motion-duration)</code> color transitions and a <code>1px</code> press scale via <code>margin-example-motion.css</code>. Status badges pulse briefly when <code>data-state</code> changes. Under <code>prefers-reduced-motion: reduce</code>, entrances, tweens, and transitions are instant. No autoplay loops unless noted below.`

const componentRoots = [
  'autonomy-dial/MarginAutonomyDial.vue',
  'conflict-radar/MarginConflictRadar.vue',
  'diff-timeline/MarginDiffTimeline.vue',
  'empty-state/MarginEmptyState.vue',
  'fallback-chain/MarginFallbackChain.vue',
  'filter-menu/MarginFilterMenu.vue',
  'flow-builder/MarginFlowBuilder.vue',
  'hover-card/MarginHoverCard.vue',
  'message-actions/MarginMessageActions.vue',
  'model-picker/MarginModelPicker.vue',
  'number-ticker/MarginNumberTicker.vue',
  'plan-vs-actual/MarginPlanVsActual.vue',
  'progress-tracker/MarginProgressTracker.vue',
  'prompt-library/MarginPromptLibrary.vue',
  'running-now/MarginRunningNow.vue',
  'segmented-control/MarginSegmentedControl.vue',
  'thinking-state/MarginThinkingState.vue',
  'toaster-stack/MarginToasterStack.vue',
  'tool-call-cards/MarginToolCallCards.vue',
  'usage-meter/MarginUsageMeter.vue',
  'agent-checkpoints/MarginAgentCheckpoints.vue',
  'agent-findings/MarginAgentFindings.vue',
  'agent-lanes/MarginAgentLanes.vue',
  'agent-ledger/MarginAgentLedger.vue',
  'agent-observability/MarginAgentObservability.vue',
  'agent-queue/MarginAgentQueue.vue',
  'agent-steering/MarginAgentSteering.vue',
  'approval-gates/MarginApprovalGates.vue',
  'memory-panel/MarginMemoryPanel.vue',
  'pr-lifecycle/MarginPrLifecycle.vue',
  'agent-router/MarginAgentRouter.vue',
]

for (const rel of componentRoots) {
  const file = path.join(theme, rel)
  if (!fs.existsSync(file)) continue
  let src = fs.readFileSync(file, 'utf8')
  if (src.includes('useMarginExampleMotion')) continue
  if (!src.includes('<script setup')) continue

  if (!src.includes("from '../margin-example-motion'") && !src.includes("from './margin-example-motion'")) {
    const depth = rel.split('/').length - 1
    const prefix = depth > 1 ? '../'.repeat(depth) : '../'
    src = src.replace(
      /<script setup>\n/,
      `<script setup>\nimport { ref } from 'vue'\nimport { useMarginExampleMotion } from '${prefix}margin-example-motion'\n`,
    )
    // avoid duplicate vue import
    src = src.replace(/import \{ ref \} from 'vue'\nimport \{([^}]+)\} from 'vue'\n/, "import {$1, ref } from 'vue'\n")
    src = src.replace(/import \{ ref \} from 'vue'\nimport \{ ref,/, "import { ref,")
  }

  if (!src.includes('const root = ref(null)')) {
    src = src.replace(
      /(const props = defineProps[\s\S]*?\))\n/,
      (m) => `${m}const root = ref(null)\nuseMarginExampleMotion(root)\n`,
    )
    if (!src.includes('useMarginExampleMotion(root)')) {
      src = src.replace(/<script setup>\n/, '<script setup>\nconst root = ref(null)\nuseMarginExampleMotion(root)\n')
    }
  }

  src = src.replace(
    /<section class="(mg-[^"]+)"/,
    '<section ref="root" class="$1"',
  )
  fs.writeFileSync(file, src)
}

const docMotionRe = /<h2 id="motion">Motion<\/h2>\s*\n\s*<p>[\s\S]*?<\/p>/
const extraMotion = {
  'number-ticker/MarginNumberTickerDoc.vue':
    'Digit rolls use <code>var(--motion-duration)</code> on changed columns only; snapshot entrances still stagger via the shared preview motion layer.',
  'toaster-stack/MarginToasterStackDoc.vue':
    'Toasts stack with enter/exit transitions in the component CSS; preview entrances use the shared layer.',
}

for (const entry of fs.readdirSync(theme, { recursive: true })) {
  if (!String(entry).endsWith('Doc.vue')) continue
  const file = path.join(theme, String(entry))
  let src = fs.readFileSync(file, 'utf8')
  if (!docMotionRe.test(src)) continue
  if (src.includes('entrance-stagger on preview mount')) continue
  const extra = extraMotion[String(entry)] ?? ''
  const body = `${motionDocSnippet}${extra ? ` ${extra}` : ''}`
  src = src.replace(docMotionRe, `<h2 id="motion">Motion</h2>\n    <p>${body}</p>`)
  fs.writeFileSync(file, src)
}

// Agent orchestration root
const orch = path.join(theme, 'agent-orchestration/AgentOrchestration.vue')
let orchSrc = fs.readFileSync(orch, 'utf8')
if (!orchSrc.includes('useMarginExampleMotion')) {
  orchSrc = orchSrc.replace(
    "import './orchestration.css'",
    "import './orchestration.css'\nimport { useMarginExampleMotion } from '../margin-example-motion'",
  )
  orchSrc = orchSrc.replace(
    'const root=ref<HTMLElement|null>(null)',
    'const root=ref<HTMLElement|null>(null)\nuseMarginExampleMotion(root)',
  )
  fs.writeFileSync(orch, orchSrc)
}

console.log('margin example motion patch applied')