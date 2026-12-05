# Diff timeline — agent instructions

## Preview / Code

Route: `/margin/diff-timeline`. Render `.vitepress/theme/diff-timeline/MarginDiffTimeline.vue` with `diff-timeline.json` in the same directory. The documentation uses MarginExampleTabs for Preview / Code / Structure, with a theme-aware demo.

## When to use

- Explain how a PR changed across review rounds.
- Give reviewers historical context before they leave more comments.

## When not to use

- Do not replace the actual diff viewer: this component displays patch excerpts.
- Do not compress meaningful review history into one vague status line.

## Installation

```vue
import MarginDiffTimeline from '../.vitepress/theme/diff-timeline/MarginDiffTimeline.vue'
import definition from '../.vitepress/theme/diff-timeline/diff-timeline.json'
import '../.vitepress/theme/margin-diff-timeline.css'

<MarginDiffTimeline :definition="definition" />
```

Mount under `html[data-tpl='margin']` with Margin tokens and Vue 3.

## Usage

```vue
<MarginDiffTimeline
  :definition="definition"
  @select="({ eventId, commit }) => inspectCheckpoint(eventId, commit)"
  @resolution-change="({ eventId, resolved }) => recordPreviewState(eventId, resolved)"
/>
```

Filter All events / Pushes / Comments / Resolutions. Select an event to see a patch or review context. Resolve and reopen comments locally; the host owns persistence. No network requests occur. Replacing definition resets filter, selection, and local resolutions.

## API reference

- `definition: Object` defaults to the bundled JSON; `theme: String = 'margin'` sets the root data attribute.
- `type`: `diff-timeline`. `meta`: eyebrow, title, subtitle, repo, pr, prTitle, base, branch, day.
- `events`: chronological records with unique id, kind (push/comment/resolution), time, datetime (ISO UTC), actor, title, detail, commit.
- `events[].files`: push excerpts, each with path and lines (kind: context/add/remove; text). Relative to the previous checkpoint; added/removed counts cover excerpt lines only.
- `events[].path`: comment source location, including line number.
- `events[].commentId`: resolution target pointing to an earlier comment; seeds local resolved state.
- `defaultEventId`: initial selection; missing or invalid IDs fall back to the first visible event. Empty event arrays are supported.
- `footerNote`: reviewer guidance.
- `select`: `{ eventId, commit }` on explicit selection; automatic filter fallback does not emit.
- `resolution-change`: `{ eventId, resolved }` after a local toggle. Definition stays immutable. Historical resolutions remain visible when a comment is reopened.
- Pushes, comments, and current open findings are derived from all events and local resolutions, independent of the filter or selected checkpoint.
- Schema: `DIFF_TIMELINE_SCHEMA` in `.vitepress/theme/margin-example-schemas.mjs`.

## Keyboard interactions

- Tab / Shift+Tab: move through filters, event buttons, and comment action.
- Enter / Space: activate the focused native button.
- ArrowUp / ArrowDown: select and focus the adjacent visible event. Home / End: first / last. Stop at boundaries; no global shortcuts.

## Accessibility

- Use an ordered chronological list, named navigation and filter group, and aria-pressed buttons.
- Announce explicit selection and resolution changes through a polite role="status" region.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.
- Keep Open finding / Resolved text and + / − prefixes; color alone conveys no state.
- Empty filters show guidance and clear stale details.

## Motion

Transitions use var(--motion-duration) and stop under prefers-reduced-motion: reduce. No autoplay; patch replacement and counts are immediate.

## Responsive behavior

Collapse the two columns below 860px; stack the header below 560px. Wrap controls and file paths. Only long code excerpts scroll horizontally.

## Notes for AI

Keep the fixture, component API, documentation, and DIFF_TIMELINE_SCHEMA aligned. Use deterministic synthetic Relay vocabulary: Maestro, ClickUp lifecycle sync, PR Auto-Pilot, worktrees, review checkpoints. Keep historical events immutable; local resolution never implies GitHub success. Use stable IDs and chronological UTC times.
