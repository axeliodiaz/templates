# Autonomy dial — agent instructions

## Preview / Code

Route: `/margin/autonomy-dial`. Canonical URL: `https://templates.axeldiaz.com/margin/autonomy-dial`.
Render `.vitepress/theme/autonomy-dial/MarginAutonomyDial.vue` with `autonomy-dial.json` from the same folder. The dedicated doc uses MarginExampleTabs with Preview, Code, and Structure, and the demo inherits the MarginGuidePreview light/dark state.

## When to use

- Let operators compare PR Auto-Pilot autonomy for a specific Relay run.
- Make read-only simulation, approved writes, and live rules visible before execution.

## When not to use

- Do not hide autonomy inside a settings drawer.
- Do not treat this synthetic preview as backend authorization or destructive-action approval.

## Installation

```vue
import MarginAutonomyDial from '../.vitepress/theme/autonomy-dial/MarginAutonomyDial.vue'
import definition from '../.vitepress/theme/autonomy-dial/autonomy-dial.json'
import '../.vitepress/theme/margin-autonomy-dial.css'
```

Use Vue 3.5+ and a Margin html[data-tpl='margin'] surface with Margin color tokens.

## Usage

```vue
<MarginAutonomyDial :definition="definition" @apply="handlePolicyIntent" />
```

Selection stages a proposed policy. Apply updates the local synthetic run; Discard restores the applied selection. This component sends no network requests or worker commands. The host revalidates permissions, safeguards, and the PR head before execution.

## API reference

- `definition`: Object prop, defaulting to autonomy-dial.json. Replacing it resets selected/applied mode to Dry run and clears acknowledgment.
- `definition.type`: `autonomy-dial`.
- `definition.run`: `id`, `repository`, `pr`, `title`, `worktree`, `rulesEnabled`, `checks`.
- `definition.modes`: Exactly `dry-run`, `assisted`, `live` in that order. Records contain `id`, `label`, `tagline`, `summary`, `actions` (`label`, `policy`), and `warning`.
- `definition.guardrails`: Non-empty array of `id`, `label`, `passed` boolean, `detail`. Every safeguard must pass to apply Live. Boolean changes are reactive.
- `apply` event: `{ runId, previousMode, mode, acknowledged }`. Only explicit Apply emits. `acknowledged` is true only for Live.
- Initial selected and applied mode is always `dry-run`. Live needs fresh acknowledgment after each selection. Failed safeguards block Live while allowing a return to Dry run.

## Keyboard interactions

- Tab / Shift+Tab: navigate the native radio group, acknowledgment, and enabled action buttons.
- Arrow keys: move and select within the native radio group. Space selects a radio or toggles the checkbox.
- Enter / Space: activate Apply or Discard. Selection alone never applies the policy.

## Accessibility

- Use fieldset/legend and visible labels with native radios. useId gives each instance an independent group name.
- Announce outcomes with role="status", aria-live="polite", and aria-atomic="true".
- Preserve the Margin focus ring: 2px #6389ea outline with 3px offset.
- Show Ready/Blocked text and selected state without relying on color. Disable Apply when unchanged or when Live is unacknowledged/blocked.

## Motion

Transitions use var(--motion-duration); prefers-reduced-motion: reduce disables transitions. No autoplay or animated text.

## Responsive behavior

Two columns collapse below 860px alongside guardrails. Below 560px the header stacks and actions fill the width. Worktree paths wrap without horizontal scroll.

## Notes for AI

- Keep AUTONOMY_DIAL_SCHEMA, the JSON fixture, docs, and API aligned.
- Preserve canonical mode IDs and the non-writing default. Never emit apply on selection or acknowledgment alone.
- Live never bypasses human approvals for destructive writes, permission changes, or risky publish actions.
- Use deterministic synthetic Relay / Agents / PR Auto-Pilot context. Keep execution in the host.
