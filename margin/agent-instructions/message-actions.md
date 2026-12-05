# Message actions — agent instructions

## Preview / Code

Route: `/margin/message-actions` · canonical URL: https://templates.axeldiaz.com/margin/message-actions

Render `.vitepress/theme/message-actions/MarginMessageActions.vue` using `.vitepress/theme/message-actions/message-actions.json`. The demo uses MarginExampleTabs and MarginGuidePreview through the documentation page, plus a local Relay composer to receive insert events.

## When to use

- Expose useful message-level actions in Relay Sessions / Chat.
- Copy full assistant output, inspect code, give feedback, and prepare follow-up drafts.

## When not to use

- Avoid noisy action bars on every short message.
- Use a reviewed host workflow for code execution, destructive operations, and sending messages.

## Installation

```vue
<script setup>
import MarginMessageActions from '../.vitepress/theme/message-actions/MarginMessageActions.vue'
import definition from '../.vitepress/theme/message-actions/message-actions.json'
import '../.vitepress/theme/margin-message-actions.css'
</script>

<template><MarginMessageActions :definition="definition" /></template>
```

Provide Margin tokens inside html[data-tpl='margin']: surface, bg, ink, muted, line, soft, and motion-duration.

## Usage

```vue
<MarginMessageActions
  :definition="definition"
  @insert="({ text }) => composer = text"
  @copy="({ messageId, target, text }) => recordCopy(messageId, target)"
  @feedback="({ messageId, value }) => saveFeedback(messageId, value)"
/>
```

The host owns persistence and sending. The demo only edits a local draft.

## API reference

- `definition`: object prop defaults to bundled JSON; replacing it resets expansion, feedback, and copied state.
- `type`: message-actions. `slug`: message-actions.
- `session`: title, context, worktree.
- `message`: id, author, model, time, status, body, code, followUp.
- `message.status`: complete or streaming. Only complete enables copy, feedback, and insert; code expansion remains available.
- `message.code`: id, filename, language, previewLines (positive integer), text (original full code).
- `footerNote`: guidance for relevant actions.
- `copy`: { messageId, target: 'message' | 'code', text }, emitted only after successful clipboard writing. Message copy contains body plus fenced full code. Copy code is byte-for-byte original text.
- `feedback`: { messageId, value: 'helpful' | 'unhelpful' | null }; mutually exclusive choices, select again to clear.
- `insert`: { messageId, text }, where text is message.followUp. No command executes and no message is sent.
- Schema export: MESSAGE_ACTIONS_SCHEMA in margin-example-schemas.mjs.

## Keyboard interactions

- Tab / Shift+Tab traverses buttons and the focusable code region in DOM order.
- Enter / Space activates focused buttons; arrow keys scroll the focused code region.
- No global keyboard shortcuts.

## Accessibility

- Keep visible action labels on touch and keyboard as well as pointer devices.
- Preserve unique per-instance code IDs, aria-expanded / aria-controls, and aria-pressed feedback.
- Preserve aria-busy while streaming, disabled actions, and polite live status for outcomes.
- Copy failures announce manual selection guidance. Clipboard requires a secure context and browser permission.
- Use a 2px #6389ea focus outline with a 3px offset.

## Motion

- Button transitions use var(--motion-duration).
- Disable transitions with prefers-reduced-motion: reduce. Expansion is immediate and preserves toggle focus.

## Responsive behavior

- Keep a single column; wrap headers and filenames, stack actions below 560px.
- Long code scrolls inside a keyboard-focusable region without widening the page.
- Inherit light and dark Margin tokens.

## Notes for AI

- Synchronize JSON, MESSAGE_ACTIONS_SCHEMA, documentation, and event payloads.
- Render code as escaped text. Never execute code or send follow-ups from this component.
- Keep realistic synthetic Relay vocabulary: Maestro, Sessions, Hoy, PR Auto-Pilot, and worktrees.
- Copy the full source even when collapsed. Preserve message identity in emitted events.
