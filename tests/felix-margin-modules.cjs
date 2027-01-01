const { chromium } = require('playwright')
const { spawn } = require('node:child_process')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const artifactDir = '/opt/cursor/artifacts'
fs.mkdirSync(artifactDir, { recursive: true })

/** Margin component routes ported to Felix (agent-flame-graph has its own test). */
const ROUTES = [
  'agent-activity-log',
  'agent-checkpoints',
  'agent-findings',
  'agent-lanes',
  'agent-ledger',
  'agent-observability',
  'agent-queue',
  'agent-recap',
  'agent-router',
  'agent-steering',
  'ai-answer',
  'analytics',
  'approval-gates',
  'autonomy-dial',
  'conflict-radar',
  'correos',
  'diff-timeline',
  'empty-state',
  'fallback-chain',
  'filter-menu',
  'flow-builder',
  'hover-card',
  'chat-composer',
  'cited-answer',
  'kpi-board',
  'live-session',
  'memory-panel',
  'message-actions',
  'model-picker',
  'number-ticker',
  'plan-vs-actual',
  'pr-lifecycle',
  'progress-tracker',
  'prompt-library',
  'running-now',
  'segmented-control',
  'squash-force-push',
  'thinking-state',
  'toaster-stack',
  'tool-call-cards',
  'usage-meter',
  'workflow-run-timeline',
]

/** Nested Felix routes verified outside the flat slug list. */
const NESTED_ROUTES = [
  {
    path: 'squash-force-push/submodules',
    anchor: 'fx-felix-squash-force-push-submodules',
  },
]

const chromeCandidates = [
  process.env.CHROME_PATH,
  '/usr/local/bin/google-chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean)
const executablePath = chromeCandidates.find((p) => fs.existsSync(p))

;(async () => {
  let browser
  const port = 4395
  const server = spawn(
    path.join(root, 'node_modules/.bin/vitepress'),
    ['preview', root, '--host', '127.0.0.1', '--port', String(port)],
    { stdio: 'ignore' },
  )
  const errors = []

  try {
    for (let i = 0; i < 120; i++) {
      try {
        if ((await fetch(`http://127.0.0.1:${port}/felix/`)).ok) break
      } catch {}
      await new Promise((r) => setTimeout(r, 250))
      if (i === 119) throw new Error('VitePress preview failed to start')
    }

    browser = await chromium.launch({
      ...(executablePath ? { executablePath } : {}),
      args: ['--no-sandbox'],
    })

    const visitFelixRoute = async (routePath, anchorId, labelPrefix) => {
      for (const colorScheme of ['light', 'dark']) {
        const label = `${labelPrefix}-${colorScheme}`
        const ctx = await browser.newContext({
          viewport: { width: 1280, height: 900 },
          colorScheme,
          reducedMotion: 'reduce',
        })
        const page = await ctx.newPage()
        page.on('pageerror', (e) => errors.push(`${label}: ${e.message}`))
        page.on('console', (msg) => {
          if (msg.type() === 'error') errors.push(`${label}: ${msg.text()}`)
        })

        await page.goto(`http://127.0.0.1:${port}/felix/${routePath}`, { waitUntil: 'networkidle' })
        await page.evaluate((scheme) => {
          if (scheme === 'dark') {
            localStorage.setItem('felix-theme', 'dark')
            document.documentElement.classList.add('felix-dark')
          }
          return document.fonts.ready
        }, colorScheme)

        assert.ok(
          await page.evaluate(() => document.documentElement.classList.contains('felix')),
          `${label}: html.felix missing`,
        )
        assert.equal(await page.locator(`#${anchorId}`).count(), 1, `${label}: anchor`)

        const previewBtn = page.getByRole('button', { name: /(Light|Dark) preview/i }).first()
        if ((await previewBtn.count()) > 0) {
          await previewBtn.click()
          await page.waitForTimeout(80)
        }

        const previewFrame = page.locator('.mg-guide-preview, .mg-fg, .mg-margin-demo, .mg-dashboard').first()
        if ((await previewFrame.count()) > 0) {
          await previewFrame.waitFor({ state: 'visible', timeout: 15000 })
        }

        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2),
          `${label}: horizontal overflow`,
        )

        await ctx.close()
      }
    }

    for (const slug of ROUTES) {
      await visitFelixRoute(slug, `fx-felix-${slug}`, slug)
    }
    for (const nested of NESTED_ROUTES) {
      await visitFelixRoute(nested.path, nested.anchor, nested.path.replace(/\//g, '-'))
    }

    const nonNoise = errors.filter(
      (e) => !/favicon|404 \(Not Found\)|fonts\/|CORS policy|net::ERR_FAILED/i.test(e),
    )
    assert.equal(nonNoise.length, 0, `Errors: ${nonNoise.slice(0, 8).join('; ')}`)
    const routeCount = ROUTES.length + NESTED_ROUTES.length
    console.log(`felix-margin-modules playwright verification: PASS (${routeCount} routes × light/dark)`)
  } finally {
    if (browser) await browser.close()
    server.kill('SIGTERM')
  }
})().catch((err) => {
  console.error(err)
  process.exit(1)
})