# Toaster stack — agent instructions

## Preview / Code

Route: `/margin/toaster-stack`. Render `.vitepress/theme/toaster-stack/MarginToasterStack.vue` through `MarginToasterStackDoc.vue` and `MarginToasterStackDemo.vue`, using `toaster-stack.json`.

## When to use

Report short-lived Relay actions such as PR Auto-Pilot sync, Sessions checks, and worktree cleanup. Keep a failed action visible with a retry path while the operator continues working.

## When not to use

Use durable task pages for approvals, long-running task history, or decisions that must survive navigation. Toasts are feedback for an action, not a record of truth.

## Installation

Import MarginToasterStack.vue, toaster-stack.json, and margin-toaster-stack.css. Mount inside a Margin surface with design tokens; the stylesheet is scoped to html[data-tpl="margin"].

```js
import MarginToasterStack from './toaster-stack/MarginToasterStack.vue'
import definition from './toaster-stack/toaster-stack.json'
import './margin-toaster-stack.css'
```

## Usage

Call track(id, operation) through a Vue template ref after mount. Supply a promise factory so Retry can invoke the same action again. The demo waits 1.2 seconds; toggle Simulate worktree lock off before retrying cleanup. Nothing is sent to GitHub or Relay.

```vue
<script setup>
import { ref } from 'vue'
import MarginToasterStack from './toaster-stack/MarginToasterStack.vue'
import definition from './toaster-stack/toaster-stack.json'

// Inject the application's Relay client; invoke only after an explicit action.
const props = defineProps({ relay: { type: Object, required: true } })
const toaster = ref(null)
const runSync = () => toaster.value.track('sync', () => props.relay.syncPullRequest())
</script>

<template>
  <button type="button" @click="runSync">Sync PR lifecycle</button>
  <MarginToasterStack ref="toaster" :definition="definition" />
</template>
```

## API reference

- `definition.stack.title / subtitle`: Header copy, supplied by the JSON fixture.
- `definition.stack.maxVisible`: Positive integer capacity; initial entries must fit. Full stacks reject new entries without evicting feedback.
- `definition.stack.actions[]`: Unique id, label, context, pending, success, failure, and detail strings. IDs identify one action at a time.
- `definition.stack.initial[]`: Unique { id, status } snapshots referencing actions; use success or failure, never an orphan pending snapshot.
- `track(id, operation)`: Exposed async method. Returns { status, value? / error? }; status is success, failure, busy, full, or invalid. Rejections become failure results rather than escaping. Busy/full/invalid never invoke the factory.
- `change`: Emits { id, status, attempt } on pending and settlement. The first tracked run starts at attempt 1, or increments a seeded snapshot.
- `retry`: Emits { id, attempt } before replaying a failed action. The host must make its factory safe to repeat.
- `dismiss`: Emits { id, status, attempt } for each explicitly dismissed or cleared settled toast. Pending actions cannot be cleared.

## Keyboard interactions

Tab / Shift+Tab moves through the sandbox controls and toast actions in DOM order. Enter / Space activates buttons and the checkbox. Escape dismisses the focused settled toast; pending work stays visible. Dismiss and Retry return focus to Clear completed when their control disappears. There are no global shortcuts.

## Accessibility

A persistent role="status", aria-live="polite", aria-atomic="true" region announces state changes without moving focus on arrival. State labels and symbols supplement color. Dismiss buttons name their action. Clear completed stays focusable with aria-disabled when empty. The focus ring is 2px #6389ea with a 3px offset.

## Motion

Stack entry, exit, and movement use var(--motion-duration). Under prefers-reduced-motion: reduce all transitions stop. No progress animation invents completion or obscures state.

## Responsive behavior

The sandbox uses two columns on desktop and collapses to one below 860px. Below 560px headers and controls stack; toast text wraps and buttons remain at least 44px tall. The stack stays in document flow without covering navigation.

## Notes for AI

Keep toaster-stack.json and TOASTER_STACK_SCHEMA aligned. Initial entries are snapshots and do not execute work. Only an attached promise factory enables Retry. Do not automatically retry destructive actions or render raw errors, credentials, or server HTML. Notifications persist until dismissed; no auto-dismiss timer exists. Definition is read once: remount with a Vue key to replace it. The host owns cancellation; unmount prevents late promise completion from emitting events.
