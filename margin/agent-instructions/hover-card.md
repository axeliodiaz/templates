# Hover card — agent instructions

## Preview / Code

Route: `/margin/hover-card`. Canonical URL: `https://templates.axeldiaz.com/margin/hover-card`.
Render `.vitepress/theme/hover-card/MarginHoverCard.vue` with `hover-card/hover-card.json`.
`MarginHoverCardDoc.vue` hosts `MarginExampleTabs` and `MarginGuidePreview`; `MarginHoverCardDemo.vue` handles simulated navigation.

## When to use

- Provide quick PR context from a compact chip or link.
- Help operators disambiguate related PRs before opening one.

## When not to use

- Do not put critical actions or the only copy of important status in transient previews.
- Use a full PR page for reviewing code, merging, or long discussions.

## Installation

```vue
import MarginHoverCard from '../.vitepress/theme/hover-card/MarginHoverCard.vue'
import definition from '../.vitepress/theme/hover-card/hover-card.json'
import '../.vitepress/theme/margin-hover-card.css'

<MarginHoverCard :definition="definition" />
```

Load Margin tokens within `html[data-tpl="margin"]`.

## Usage

```vue
<MarginHoverCard
  :definition="definition"
  :open-delay="180"
  :close-delay="220"
  @open="({ repository, number }) => openInRelay(repository, number)"
/>
```

The host owns navigation. The demo only announces simulated navigation and never contacts external services.

## API reference

- `definition`: Object defaulting to the bundled fixture with `type: hover-card`, `title`, `subtitle`, `pullRequests`.
- `pullRequests[]`: Unique `id`, `number`, `repository`, `title`, `summary`, `state` (Open or Draft), `author`, `updated`, `branch`, `base`, `worktree`, `additions`, `deletions`, `approvals`, `unresolvedNotes`, `checks`.
- `checks[]`: Unique `name` and `state` (Passed, Running, Failed, Queued).
- `theme`: String, default `margin`.
- `openDelay / closeDelay`: Numbers in milliseconds, defaults 180 / 220; negative values clamp to zero. Opening delay applies only to mouse hover.
- `open`: Event payload `{ id, repository, number }`, emitted only by Open in Relay.
- Empty `pullRequests` renders an empty state. Replacing `definition` dismisses the active card.
- `HOVER_CARD_SCHEMA` in `margin-example-schemas.mjs` describes this fixture.

## Keyboard interactions

- Tab / Shift+Tab: Traverse chips and visible preview actions in DOM order. Chip focus opens immediately.
- Enter / Space: Open a chip or activate a button.
- Escape: Dismiss and restore focus to the chip, as does Close PR preview.
- Leaving the chip and preview with focus dismisses it; pointer exit does not dismiss while focus stays inside.

## Accessibility

- Native chip buttons use `aria-expanded` and `aria-controls`; each nonmodal `region` has a unique ID and `aria-labelledby` title.
- Hidden previews are absent from the tab order. No focus trap. Touch users tap the same chip.
- Keep the preview hoverable. Render check and review states as text; demo navigation feedback uses `role="status"`.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.

## Motion

- Transitions use var(--motion-duration); prefers-reduced-motion: reduce disables them.
- Clear timers on dismiss and unmount. Keyboard and tap opening are immediate.

## Responsive behavior

- Desktop cards sit below chips. Below 860px use a single column with inline previews.
- Below 560px stack the header and expand chips to full width. Wrap branch names and use 44px primary targets.

## Notes for AI

- Keep the JSON definition, HOVER_CARD_SCHEMA, docs, and emitted payload semantically aligned.
- Use realistic synthetic Relay labels: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.
- Never navigate on hover or add merge actions. Preserve keyboard, tap, Escape, empty state, and reduced motion behavior.
