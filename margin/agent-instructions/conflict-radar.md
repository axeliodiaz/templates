# Conflict radar — agent instructions

## Preview / Code

Route: `/margin/conflict-radar`. Render `.vitepress/theme/conflict-radar/MarginConflictRadar.vue` with `.vitepress/theme/conflict-radar/conflict-radar.json` using `MarginConflictRadarDemo.vue`. Documentation composes `MarginExampleTabs` and the `CONFLICT_RADAR_SCHEMA` export.

## When to use

Spot PR or worktree drift, shared files, and competing changes before submit. Use the selected pair to coordinate ownership and review a recovery path.

## When not to use

Do not use shared file counts as proof of a conflict or a clean merge. This snapshot cannot replace Git merge checks or current remote evidence.

## Installation

Import MarginConflictRadar.vue, its conflict-radar.json fixture, and margin-conflict-radar.css inside a Margin token surface. The component defaults to the included fixture.

## Usage

Search branches, worktrees, or file paths; combine pressure and stale filters. Select a competing pair to inspect evidence and request diff or recovery review. This demo performs no Git operations.

## API reference

definition is an object defaulting to conflict-radar.json. radar contains repository, baseBranch, snapshot, staleAfterHours, and pairs. Each pair requires unique id, risk (high/watch/low), branch, competingBranch, owner, worktree, behind (commits), ageHours (hours since sync), summary, files [{ path, detail }], and recovery. Empty pairs are supported. A pair is stale when ageHours ≥ staleAfterHours. select emits { pairId } on explicit selection. action emits { action: inspect|recover, pairId, branch, baseBranch, files: string[] }. Filter-driven fallback selection emits no event; definition replacement reconciles the current selection. Inputs are never mutated.

## Keyboard interactions

Tab / Shift+Tab follows search, pressure select, stale checkbox, branch buttons, then recovery actions. Enter / Space activates native buttons and checkbox; arrow keys operate the native select. No global shortcuts are installed.

## Accessibility

Visible labels name search and filters. Native buttons expose selection with aria-pressed. Text pressure labels and Stale copy supplement color. Result count and action feedback use role="status". Focus uses a 2px #6389ea outline with a 3px offset. The shared-file list remains readable without a chart.

## Motion

Transitions use var(--motion-duration). With prefers-reduced-motion: reduce, transitions are disabled. Evidence and selection update immediately; no radar sweep or autoplay obscures the data.

## Responsive behavior

Below 860px the branch rail and details stack. Below 560px controls and actions fill the available width. Long branch names and file paths wrap without horizontal scrolling.

## Notes for AI

Keep JSON, schema, component API, and agent instructions aligned. Use deterministic synthetic Relay evidence. Never infer confirmed conflicts from shared paths or make recovery buttons execute a rebase silently. A host must fetch fresh evidence and handle action requests.
