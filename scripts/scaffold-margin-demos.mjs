#!/usr/bin/env node
/**
 * @deprecated ROB-37 — use scaffold-margin-studio-pages.mjs
 */
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const r = spawnSync(process.execPath, ['scripts/scaffold-margin-studio-pages.mjs'], {
  cwd: root,
  stdio: 'inherit',
})
process.exit(r.status ?? 1)