#!/usr/bin/env node
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = '/opt/cursor/artifacts'
fs.mkdirSync(out, { recursive: true })

const port = 4173
const server = spawn(path.join(root, 'node_modules/.bin/vitepress'), ['preview', root, '--port', String(port), '--host', '127.0.0.1'], {
  stdio: 'ignore',
})

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

try {
  await sleep(2500)
  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })

  for (const [slug, name, action] of [
    ['usage-meter', 'margin-usage-meter-motion', async (p) => {
      await p.locator('input[type="range"]').evaluate((el) => { el.value = '5'; el.dispatchEvent(new Event('input', { bubbles: true })) })
      await sleep(400)
    }],
    ['progress-tracker', 'margin-progress-tracker-motion', async (p) => {
      await p.getByRole('button', { name: 'Recheck environment' }).click()
      await sleep(500)
    }],
    ['segmented-control', 'margin-segmented-control-motion', async (p) => {
      const seg = p.locator('.mg-sc__segment').first()
      await seg.click()
      await sleep(300)
    }],
  ]) {
    await page.goto(`http://127.0.0.1:${port}/margin/${slug}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => window.scrollTo(0, 0))
    await sleep(600)
    await page.screenshot({ path: path.join(out, `${name}-before.png`), fullPage: false })
    const preview = page.locator('.mg-guide-frame, .mg-example-tabs .l-tabpanel').first()
    await preview.screenshot({ path: path.join(out, `${name}-preview.png`) })
    await action(page)
    await sleep(500)
    await preview.screenshot({ path: path.join(out, `${name}-after.png`) })
  }

  await browser.close()
  console.log('captures written to', out)
} finally {
  server.kill()
}